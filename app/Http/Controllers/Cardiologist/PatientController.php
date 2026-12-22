<?php

namespace App\Http\Controllers\Cardiologist;

use App\Enums\AlertStatus;
use App\Enums\ExerciseIntensity;
use App\Enums\Gender;
use App\Enums\HeartFailureType;
use App\Enums\MedicalDocumentCategory;
use App\Enums\MedicalNoteCategory;
use App\Enums\NyhaClass;
use App\Enums\PatientStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Exercise;
use App\Models\MedicalDocument;
use App\Models\MedicalNote;
use App\Models\MedicalRecord;
use App\Models\PatientAlert;
use App\Models\PatientProfile;
use App\Models\User;
use App\Services\AdherenceCalculatorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    public function __construct(public AdherenceCalculatorService $adherenceService) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $cardiologist = $user->cardiologistProfile;

        if (! $cardiologist) {
            abort(403, 'Profil cardiologue introuvable.');
        }

        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', '');
        $nyha = (string) $request->query('nyha', '');

        $patients = PatientProfile::query()
            ->where('cardiologist_profile_id', $cardiologist->id)
            ->with([
                'user:id,name,first_name,last_name,email,phone',
                'medicalRecord:id,patient_profile_id,heart_failure_type,lvef_percentage,nyha_class',
            ])
            ->withCount([
                'alerts as open_alerts_count' => fn ($q) => $q->where('status', '!=', AlertStatus::Resolved),
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->whereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
            })
            ->when($status !== '' && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($nyha !== '' && $nyha !== 'all', function ($query) use ($nyha): void {
                $query->whereHas('medicalRecord', fn ($r) => $r->where('nyha_class', $nyha));
            })
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (PatientProfile $patient): array => [
                'id' => $patient->id,
                'name' => $patient->user?->name ?? '—',
                'email' => $patient->user?->email ?? '',
                'phone' => $patient->user?->phone ?? '',
                'age' => $patient->date_of_birth?->age,
                'status' => $patient->status?->value ?? 'active',
                'status_label' => $patient->status?->label() ?? 'Actif',
                'heart_failure_type' => $patient->medicalRecord?->heart_failure_type?->value,
                'lvef_percentage' => $patient->medicalRecord?->lvef_percentage,
                'nyha_class' => $patient->medicalRecord?->nyha_class?->value,
                'open_alerts_count' => $patient->open_alerts_count,
                'adherence' => $this->adherenceService->forPatient($patient),
                'enrollment_date' => $patient->enrollment_date?->format('d/m/Y'),
            ]);

        return Inertia::render('Cardiologist/Patients/Index', [
            'patients' => $patients,
            'filters' => [
                'search' => $search,
                'status' => $status ?: 'all',
                'nyha' => $nyha ?: 'all',
            ],
            'options' => [
                'statuses' => collect(PatientStatus::cases())->map(fn (PatientStatus $s): array => ['value' => $s->value, 'label' => $s->label()])->all(),
                'nyhaClasses' => collect(NyhaClass::cases())->map(fn (NyhaClass $n): array => ['value' => $n->value, 'label' => $n->label()])->all(),
                'heartFailureTypes' => collect(HeartFailureType::cases())->map(fn (HeartFailureType $t): array => ['value' => $t->value, 'label' => $t->label()])->all(),
                'genders' => collect(Gender::cases())->map(fn (Gender $g): array => ['value' => $g->value, 'label' => $g->label()])->all(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $cardiologist = $request->user()->cardiologistProfile;

        if (! $cardiologist) {
            abort(403);
        }

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'username' => ['nullable', 'string', 'max:80', Rule::unique('users', 'username')],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('users', 'email'), 'required_without_all:username,phone'],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', Password::min(8)],
            'date_of_birth' => ['nullable', 'date'],
            'gender' => ['nullable', Rule::in(array_column(Gender::cases(), 'value'))],
            'height_cm' => ['nullable', 'integer', 'min:100', 'max:230'],
            'baseline_weight_kg' => ['nullable', 'numeric', 'min:30', 'max:250'],
            'heart_failure_type' => ['nullable', Rule::in(array_column(HeartFailureType::cases(), 'value'))],
            'lvef_percentage' => ['nullable', 'numeric', 'min:5', 'max:85'],
            'nyha_class' => ['nullable', Rule::in(array_column(NyhaClass::cases(), 'value'))],
        ]);

        $patient = DB::transaction(function () use ($validated, $cardiologist, $request): PatientProfile {
            $user = User::create([
                'name' => trim($validated['first_name'].' '.$validated['last_name']),
                'username' => $validated['username'] ?? null,
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => ! empty($validated['email']) ? strtolower($validated['email']) : null,
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'email_verified_at' => now(),
                'is_active' => true,
            ]);

            $user->assignRole(UserRole::Patient->value);

            $profile = PatientProfile::create([
                'user_id' => $user->id,
                'cardiologist_profile_id' => $cardiologist->id,
                'establishment_id' => $cardiologist->establishment_id,
                'date_of_birth' => $validated['date_of_birth'] ?? null,
                'gender' => $validated['gender'] ?? null,
                'height_cm' => $validated['height_cm'] ?? null,
                'baseline_weight_kg' => $validated['baseline_weight_kg'] ?? null,
                'enrollment_date' => now()->toDateString(),
                'status' => PatientStatus::Active,
            ]);

            MedicalRecord::create([
                'patient_profile_id' => $profile->id,
                'heart_failure_type' => $validated['heart_failure_type'] ?? null,
                'lvef_percentage' => $validated['lvef_percentage'] ?? null,
                'nyha_class' => $validated['nyha_class'] ?? null,
                'updated_by' => $request->user()->id,
            ]);

            return $profile;
        });

        return redirect("/cardiologist/patients/{$patient->id}")
            ->with('success', 'Le dossier patient a été créé avec succès.');
    }

    public function show(Request $request, PatientProfile $patient): Response
    {
        Gate::authorize('view', $patient);

        $patient->load([
            'user:id,name,first_name,last_name,email,phone,is_active',
            'establishment:id,name',
            'medicalRecord.diagnoses',
            'medicalRecord.treatmentRecords',
            'rehabilitationPrograms.phases',
            'rehabilitationPrograms.scheduledSessions',
            'dailyHealthMetrics' => fn ($q) => $q->latest('recorded_date')->limit(30),
            'vitalSigns' => fn ($q) => $q->latest('recorded_at')->limit(30),
            'exerciseSessions' => fn ($q) => $q->with(['scheduledSession:id,title', 'items.exercise:id,name'])->latest('started_at')->limit(20),
            'alerts' => fn ($q) => $q->latest()->limit(30),
            'medicalNotes' => fn ($q) => $q->with('author:id,name')->latest(),
            'medicalDocuments' => fn ($q) => $q->with(['uploadedBy:id,name', 'media'])->latest(),
            'messages' => fn ($q) => $q->with('sender:id,name')->orderBy('created_at')->limit(60),
            'clinicalEvaluations' => fn ($q) => $q->orderBy('evaluated_at'),
            'weeklyReviews' => fn ($q) => $q->orderByDesc('week_number'),
            'symptomLogs' => fn ($q) => $q->with('symptom:id,name,is_critical_by_default')->latest('occurred_at')->limit(20),
        ]);

        $medicalRecord = $patient->medicalRecord ?? MedicalRecord::create(['patient_profile_id' => $patient->id]);

        $metricsChart = $patient->dailyHealthMetrics
            ->sortBy('recorded_date')
            ->values()
            ->map(fn ($m): array => [
                'date' => $m->recorded_date->format('d/m'),
                'weight' => $m->weight_kg ? (float) $m->weight_kg : null,
                'fatigue' => $m->fatigue_level,
                'dyspnea' => $m->dyspnea_level,
            ])
            ->all();

        $vitalsChart = $patient->vitalSigns
            ->sortBy('recorded_at')
            ->values()
            ->map(fn ($v): array => [
                'date' => $v->recorded_at->format('d/m'),
                'hr' => $v->heart_rate_bpm,
                'systolic' => $v->systolic_bp,
                'diastolic' => $v->diastolic_bp,
            ])
            ->all();

        $borgChart = $patient->exerciseSessions
            ->whereNotNull('borg_score')
            ->sortBy('started_at')
            ->values()
            ->map(fn ($s): array => [
                'date' => $s->started_at->format('d/m'),
                'borg' => $s->borg_score,
                'duration' => (int) round($s->actual_duration_seconds / 60),
            ])
            ->all();

        return Inertia::render('Cardiologist/Patients/Show', [
            'patient' => [
                'id' => $patient->id,
                'name' => $patient->user?->name ?? '—',
                'first_name' => $patient->user?->first_name ?? '',
                'last_name' => $patient->user?->last_name ?? '',
                'email' => $patient->user?->email ?? '',
                'phone' => $patient->user?->phone ?? '',
                'date_of_birth' => $patient->date_of_birth?->toDateString(),
                'age' => $patient->date_of_birth?->age,
                'gender' => $patient->gender?->value,
                'gender_label' => $patient->gender?->label(),
                'height_cm' => $patient->height_cm,
                'baseline_weight_kg' => $patient->baseline_weight_kg,
                'emergency_contact_name' => $patient->emergency_contact_name,
                'emergency_contact_phone' => $patient->emergency_contact_phone,
                'address' => $patient->address,
                'enrollment_date' => $patient->enrollment_date?->format('d/m/Y'),
                'status' => $patient->status?->value ?? 'active',
                'status_label' => $patient->status?->label() ?? 'Actif',
                'establishment_name' => $patient->establishment?->name ?? '—',
                'adherence' => $this->adherenceService->forPatient($patient),
            ],
            'medicalRecord' => [
                'id' => $medicalRecord->id,
                'heart_failure_type' => $medicalRecord->heart_failure_type?->value ?? '',
                'heart_failure_label' => $medicalRecord->heart_failure_type?->label() ?? 'Non renseigné',
                'lvef_percentage' => $medicalRecord->lvef_percentage,
                'nyha_class' => $medicalRecord->nyha_class?->value ?? '',
                'nyha_label' => $medicalRecord->nyha_class?->label() ?? 'Non renseigné',
                'resting_hr_target_min' => $medicalRecord->resting_hr_target_min,
                'resting_hr_target_max' => $medicalRecord->resting_hr_target_max,
                'exercise_hr_max' => $medicalRecord->exercise_hr_max,
                'medical_history' => $medicalRecord->medical_history ?? '',
                'surgical_history' => $medicalRecord->surgical_history ?? '',
                'allergies' => $medicalRecord->allergies ?? '',
                'risk_factors' => $medicalRecord->risk_factors ?? '',
                'diagnoses' => $medicalRecord->diagnoses->map(fn ($d): array => [
                    'id' => $d->id,
                    'icd10_code' => $d->icd10_code,
                    'title' => $d->title,
                    'description' => $d->description,
                    'diagnosed_at' => $d->diagnosed_at?->format('d/m/Y'),
                    'status' => $d->status,
                    'is_primary' => $d->is_primary,
                ])->all(),
                'treatments' => $medicalRecord->treatmentRecords->map(fn ($t): array => [
                    'id' => $t->id,
                    'medication_name' => $t->medication_name,
                    'dosage' => $t->dosage,
                    'frequency' => $t->frequency,
                    'route' => $t->route,
                    'instructions' => $t->instructions,
                    'is_active' => $t->is_active,
                    'started_at' => $t->started_at?->format('d/m/Y'),
                ])->all(),
            ],
            'programs' => $patient->rehabilitationPrograms->map(fn ($p): array => [
                'id' => $p->id,
                'title' => $p->title,
                'description' => $p->description,
                'objectives' => $p->objectives,
                'duration_weeks' => $p->duration_weeks,
                'sessions_per_week' => $p->sessions_per_week,
                'starts_at' => $p->starts_at?->format('d/m/Y'),
                'ends_at' => $p->ends_at?->format('d/m/Y'),
                'status' => $p->status?->value,
                'status_label' => $p->status?->label(),
                'sessions_total' => $p->scheduledSessions->count(),
                'sessions_completed' => $p->scheduledSessions->where('status.value', 'completed')->count(),
            ])->all(),
            'metrics' => $patient->dailyHealthMetrics->map(fn ($m): array => [
                'id' => $m->id,
                'recorded_date' => $m->recorded_date->format('d/m/Y'),
                'weight_kg' => $m->weight_kg,
                'fatigue_level' => $m->fatigue_level,
                'dyspnea_level' => $m->dyspnea_level,
                'edema_present' => $m->edema_present,
                'medication_taken' => $m->medication_taken,
                'observations' => $m->observations,
            ])->all(),
            'vitalSigns' => $patient->vitalSigns->map(fn ($v): array => [
                'id' => $v->id,
                'recorded_at' => $v->recorded_at->format('d/m/Y H:i'),
                'heart_rate_bpm' => $v->heart_rate_bpm,
                'systolic_bp' => $v->systolic_bp,
                'diastolic_bp' => $v->diastolic_bp,
                'oxygen_saturation' => $v->oxygen_saturation,
                'context_label' => $v->context?->label() ?? 'Repos',
            ])->all(),
            'sessions' => $patient->exerciseSessions->map(fn ($s): array => [
                'id' => $s->id,
                'title' => $s->scheduledSession?->title ?? 'Séance',
                'started_at' => $s->started_at?->format('d/m/Y H:i'),
                'duration_minutes' => (int) round($s->actual_duration_seconds / 60),
                'borg_score' => $s->borg_score,
                'pre_session_hr' => $s->pre_session_hr,
                'post_session_hr' => $s->post_session_hr,
                'post_session_systolic_bp' => $s->post_session_systolic_bp,
                'post_session_diastolic_bp' => $s->post_session_diastolic_bp,
                'exercises_done' => $s->items->where('is_completed', true)->map(fn ($i): string => $i->exercise?->name ?? 'Exercice')->values()->all(),
                'difficulties_notes' => $s->difficulties_notes,
                'patient_notes' => $s->patient_notes,
                'status_label' => $s->status?->label() ?? 'Terminée',
            ])->all(),
            'symptomLogs' => $patient->symptomLogs->map(fn ($l): array => [
                'id' => $l->id,
                'symptom_name' => $l->symptom?->name ?? 'Symptôme',
                'is_critical' => (bool) $l->symptom?->is_critical_by_default,
                'severity_label' => $l->severity?->label() ?? 'Légère',
                'occurred_at' => $l->occurred_at?->format('d/m/Y H:i'),
                'notes' => $l->notes,
            ])->all(),
            'alerts' => $patient->alerts->map(fn (PatientAlert $a): array => [
                'id' => $a->id,
                'title' => $a->title,
                'message' => $a->message,
                'priority' => $a->priority?->value ?? 'medium',
                'priority_label' => $a->priority?->label() ?? 'Modérée',
                'status' => $a->status?->value ?? 'open',
                'status_label' => $a->status?->label() ?? 'Ouverte',
                'cardiologist_comment' => $a->cardiologist_comment ?? '',
                'action_taken' => $a->action_taken ?? '',
                'created_at' => $a->created_at?->format('d/m/Y H:i'),
            ])->all(),
            'notes' => $patient->medicalNotes->map(fn (MedicalNote $n): array => [
                'id' => $n->id,
                'title' => $n->title,
                'content' => $n->content,
                'category_label' => $n->category?->label() ?? 'Clinique',
                'is_visible_to_patient' => $n->is_visible_to_patient,
                'author_name' => $n->author?->name ?? '—',
                'created_at' => $n->created_at?->format('d/m/Y H:i'),
            ])->all(),
            'documents' => $patient->medicalDocuments->map(fn (MedicalDocument $d): array => [
                'id' => $d->id,
                'title' => $d->title,
                'category_label' => $d->category?->label() ?? 'Document',
                'document_date' => $d->document_date?->format('d/m/Y') ?? $d->created_at?->format('d/m/Y'),
                'is_visible_to_patient' => $d->is_visible_to_patient,
                'uploaded_by' => $d->uploadedBy?->name ?? '—',
                'has_file' => $d->getFirstMedia('document') !== null,
                'download_url' => $d->getFirstMedia('document')
                    ? URL::temporarySignedRoute('documents.download', now()->addMinutes(15), ['medicalDocument' => $d->id])
                    : null,
            ])->all(),
            'messages' => $patient->messages->map(fn ($m): array => [
                'id' => $m->id,
                'body' => $m->body,
                'sender_name' => $m->sender?->name ?? '—',
                'is_mine' => $m->sender_id === $request->user()->id,
                'created_at' => $m->created_at?->format('d/m/Y H:i'),
            ])->all(),
            'evaluations' => $patient->clinicalEvaluations->map(fn ($e): array => [
                'id' => $e->id,
                'timepoint' => $e->timepoint,
                'evaluated_at' => $e->evaluated_at->format('d/m/Y'),
                'nyha_class' => $e->nyha_class,
                'six_mwt_distance_m' => $e->six_mwt_distance_m,
                'kccq_score' => $e->kccq_score,
                'borg_score' => $e->borg_score,
                'phase_decision' => $e->phase_decision,
                'notes' => $e->notes,
            ])->all(),
            'weeklyReviews' => $patient->weeklyReviews->map(fn ($r): array => [
                'id' => $r->id,
                'week_number' => $r->week_number,
                'reviewed_at' => $r->reviewed_at->format('d/m/Y'),
                'adherence_percentage' => $r->adherence_percentage,
                'tolerance_level' => $r->tolerance_level,
                'decision' => $r->decision,
                'clinical_rationale' => $r->clinical_rationale,
            ])->all(),
            'charts' => [
                'metrics' => $metricsChart,
                'vitals' => $vitalsChart,
                'borg' => $borgChart,
            ],
            'catalog' => [
                'exercises' => Exercise::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'default_duration_minutes']),
                'intensities' => collect(ExerciseIntensity::cases())->map(fn (ExerciseIntensity $i): array => ['value' => $i->value, 'label' => $i->label()])->all(),
                'heartFailureTypes' => collect(HeartFailureType::cases())->map(fn (HeartFailureType $t): array => ['value' => $t->value, 'label' => $t->label()])->all(),
                'nyhaClasses' => collect(NyhaClass::cases())->map(fn (NyhaClass $n): array => ['value' => $n->value, 'label' => $n->label()])->all(),
                'noteCategories' => collect(MedicalNoteCategory::cases())->map(fn (MedicalNoteCategory $c): array => ['value' => $c->value, 'label' => $c->label()])->all(),
                'documentCategories' => collect(MedicalDocumentCategory::cases())->map(fn (MedicalDocumentCategory $c): array => ['value' => $c->value, 'label' => $c->label()])->all(),
                'alertStatuses' => collect(AlertStatus::cases())->map(fn (AlertStatus $s): array => ['value' => $s->value, 'label' => $s->label()])->all(),
                'patientStatuses' => collect(PatientStatus::cases())->map(fn (PatientStatus $s): array => ['value' => $s->value, 'label' => $s->label()])->all(),
            ],
        ]);
    }

    public function update(Request $request, PatientProfile $patient): RedirectResponse
    {
        Gate::authorize('update', $patient);

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:30'],
            'date_of_birth' => ['nullable', 'date'],
            'height_cm' => ['nullable', 'integer', 'min:100', 'max:230'],
            'baseline_weight_kg' => ['nullable', 'numeric', 'min:30', 'max:250'],
            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(array_column(PatientStatus::cases(), 'value'))],
        ]);

        $patient->user->update([
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'name' => trim($validated['first_name'].' '.$validated['last_name']),
            'phone' => $validated['phone'] ?? null,
        ]);

        $patient->update([
            'date_of_birth' => $validated['date_of_birth'] ?? null,
            'height_cm' => $validated['height_cm'] ?? null,
            'baseline_weight_kg' => $validated['baseline_weight_kg'] ?? null,
            'emergency_contact_name' => $validated['emergency_contact_name'] ?? null,
            'emergency_contact_phone' => $validated['emergency_contact_phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'status' => $validated['status'],
        ]);

        return back()->with('success', 'Les informations personnelles du patient ont été mises à jour.');
    }
}
