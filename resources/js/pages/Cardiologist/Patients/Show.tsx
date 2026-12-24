import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    Activity,
    AlertTriangle,
    Download,
    FileText,
    HeartPulse,
    Plus,
    Printer,
    Save,
    Send,
    Trash2,
    Upload,
} from "lucide-react";
import type { FormEvent } from "react";
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { ChartCard } from "@/components/charts/ChartCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { CardiologistLayout } from "@/layouts/CardiologistLayout";

interface PatientShowProps {
    patient: {
        id: number;
        name: string;
        first_name: string;
        last_name: string;
        email: string;
        phone: string;
        date_of_birth: string | null;
        age: number | null;
        height_cm: number | null;
        baseline_weight_kg: string | null;
        emergency_contact_name: string | null;
        emergency_contact_phone: string | null;
        address: string | null;
        enrollment_date: string | null;
        status: string;
        status_label: string;
        establishment_name: string;
        adherence: number;
    };
    medicalRecord: {
        id: number;
        heart_failure_type: string;
        heart_failure_label: string;
        lvef_percentage: string | null;
        nyha_class: string;
        nyha_label: string;
        resting_hr_target_min: number | null;
        resting_hr_target_max: number | null;
        exercise_hr_max: number | null;
        medical_history: string;
        surgical_history: string;
        allergies: string;
        risk_factors: string;
        diagnoses: Array<{
            id: number;
            icd10_code: string | null;
            title: string;
            description: string | null;
            diagnosed_at: string | null;
        }>;
        treatments: Array<{
            id: number;
            medication_name: string;
            dosage: string;
            frequency: string;
            instructions: string | null;
            is_active: boolean;
        }>;
    };
    programs: Array<{
        id: number;
        title: string;
        objectives: string | null;
        duration_weeks: number;
        sessions_per_week: number;
        starts_at: string | null;
        ends_at: string | null;
        status_label: string | null;
        sessions_total: number;
        sessions_completed: number;
    }>;
    metrics: Array<{
        id: number;
        recorded_date: string;
        weight_kg: string | null;
        fatigue_level: number | null;
        dyspnea_level: number | null;
        edema_present: boolean;
        medication_taken: boolean;
        observations: string | null;
    }>;
    vitalSigns: Array<{
        id: number;
        recorded_at: string;
        heart_rate_bpm: number | null;
        systolic_bp: number | null;
        diastolic_bp: number | null;
        oxygen_saturation: number | null;
        context_label: string;
    }>;
    sessions: Array<{
        id: number;
        title: string;
        started_at: string | null;
        duration_minutes: number;
        borg_score: number | null;
        pre_session_hr: number | null;
        post_session_hr: number | null;
        post_session_systolic_bp: number | null;
        post_session_diastolic_bp: number | null;
        exercises_done?: string[];
        difficulties_notes: string | null;
        patient_notes: string | null;
        status_label: string;
    }>;
    symptomLogs: Array<{
        id: number;
        symptom_name: string;
        is_critical: boolean;
        severity_label: string;
        occurred_at: string | null;
        notes: string | null;
    }>;
    alerts: Array<{
        id: number;
        title: string;
        message: string;
        priority: string;
        priority_label: string;
        status: string;
        status_label: string;
        cardiologist_comment: string;
        action_taken: string;
        created_at: string | null;
    }>;
    notes: Array<{
        id: number;
        title: string;
        content: string;
        category_label: string;
        is_visible_to_patient: boolean;
        author_name: string;
        created_at: string | null;
    }>;
    documents: Array<{
        id: number;
        title: string;
        category_label: string;
        document_date: string | null;
        is_visible_to_patient: boolean;
        uploaded_by: string;
        has_file: boolean;
        download_url: string | null;
    }>;
    messages: Array<{
        id: number;
        body: string;
        sender_name: string;
        is_mine: boolean;
        created_at: string | null;
    }>;
    evaluations: Array<{
        id: number;
        timepoint: string;
        evaluated_at: string;
        nyha_class: string | null;
        six_mwt_distance_m: number | null;
        kccq_score: string | null;
        borg_score: number | null;
        phase_decision: string | null;
        notes: string | null;
    }>;
    weeklyReviews: Array<{
        id: number;
        week_number: number;
        reviewed_at: string;
        adherence_percentage: number | null;
        tolerance_level: string;
        decision: string;
        clinical_rationale: string;
    }>;
    charts: {
        metrics: Array<{
            date: string;
            weight: number | null;
            fatigue: number | null;
            dyspnea: number | null;
        }>;
        vitals: Array<{
            date: string;
            hr: number | null;
            systolic: number | null;
            diastolic: number | null;
        }>;
        borg: Array<{ date: string; borg: number | null; duration: number }>;
    };
    catalog: {
        heartFailureTypes: Array<{ value: string; label: string }>;
        nyhaClasses: Array<{ value: string; label: string }>;
        noteCategories: Array<{ value: string; label: string }>;
        documentCategories: Array<{ value: string; label: string }>;
        patientStatuses: Array<{ value: string; label: string }>;
    };
}

export default function PatientShow({
    patient,
    medicalRecord,
    programs,
    metrics,
    vitalSigns,
    sessions,
    symptomLogs,
    alerts,
    notes,
    documents,
    messages,
    evaluations,
    weeklyReviews,
    charts,
    catalog,
}: PatientShowProps) {
    const infoForm = useForm({
        first_name: patient.first_name,
        last_name: patient.last_name,
        phone: patient.phone,
        date_of_birth: patient.date_of_birth ?? "",
        height_cm: patient.height_cm ?? "",
        baseline_weight_kg: patient.baseline_weight_kg ?? "",
        emergency_contact_name: patient.emergency_contact_name ?? "",
        emergency_contact_phone: patient.emergency_contact_phone ?? "",
        address: patient.address ?? "",
        status: patient.status,
    });

    const recordForm = useForm({
        heart_failure_type: medicalRecord.heart_failure_type,
        lvef_percentage: medicalRecord.lvef_percentage ?? "",
        nyha_class: medicalRecord.nyha_class,
        resting_hr_target_min: medicalRecord.resting_hr_target_min ?? "",
        resting_hr_target_max: medicalRecord.resting_hr_target_max ?? "",
        exercise_hr_max: medicalRecord.exercise_hr_max ?? "",
        medical_history: medicalRecord.medical_history,
        surgical_history: medicalRecord.surgical_history,
        allergies: medicalRecord.allergies,
        risk_factors: medicalRecord.risk_factors,
    });

    const treatmentForm = useForm({
        medication_name: "",
        dosage: "",
        frequency: "",
        instructions: "",
    });

    const noteForm = useForm({
        title: "",
        content: "",
        category: "clinical",
        is_visible_to_patient: false,
    });

    const messageForm = useForm({
        body: "",
    });

    const evalForm = useForm({
        timepoint: "S0",
        evaluated_at: new Date().toISOString().slice(0, 10),
        nyha_class: medicalRecord.nyha_class || "II",
        six_mwt_distance_m: "",
        kccq_score: "",
        borg_score: "",
        phase_decision: "maintain",
        notes: "",
    });

    const reviewForm = useForm({
        week_number: 1,
        reviewed_at: new Date().toISOString().slice(0, 10),
        adherence_percentage: patient.adherence,
        tolerance_level: "green",
        decision: "maintain",
        clinical_rationale: "",
    });

    const docForm = useForm<{
        title: string;
        category: string;
        document_date: string;
        is_visible_to_patient: boolean;
        file: File | null;
    }>({
        title: "",
        category: "ecg",
        document_date: new Date().toISOString().slice(0, 10),
        is_visible_to_patient: true,
        file: null,
    });

    const latestMetric = metrics[0];
    const latestVital = vitalSigns[0];
    const openAlertsCount = alerts.filter(
        (a) => a.status !== "resolved",
    ).length;

    const handleDocUpload = (event: FormEvent) => {
        event.preventDefault();
        docForm.post(`/cardiologist/patients/${patient.id}/documents`, {
            forceFormData: true,
            onSuccess: () => docForm.reset("title", "file"),
        });
    };

    return (
        <CardiologistLayout openAlertsCount={openAlertsCount}>
            <Head title={`Dossier — ${patient.name}`} />

            <PageHeader
                title={patient.name}
                description={`${patient.age ? `${patient.age} ans • ` : ""}${medicalRecord.heart_failure_label} • ${
                    medicalRecord.nyha_class
                        ? `NYHA ${medicalRecord.nyha_class}`
                        : "NYHA non renseignée"
                }`}
                breadcrumbs={[
                    { label: "Cardiologue", href: "/cardiologist/dashboard" },
                    { label: "Mes patients", href: "/cardiologist/patients" },
                    { label: patient.name },
                ]}
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button asChild variant="outline" size="sm">
                            <a
                                href={`/cardiologist/patients/${patient.id}/report/pdf`}
                            >
                                <Download className="h-4 w-4" />
                                Télécharger PDF (30j)
                            </a>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                            <Link
                                href={`/cardiologist/patients/${patient.id}/report`}
                            >
                                <Printer className="h-4 w-4" />
                                Aperçu
                            </Link>
                        </Button>
                        <Badge
                            variant={
                                patient.status === "active"
                                    ? "success"
                                    : "secondary"
                            }
                        >
                            {patient.status_label}
                        </Badge>
                        {openAlertsCount > 0 && (
                            <Badge variant="danger">
                                {openAlertsCount} alerte(s) ouverte(s)
                            </Badge>
                        )}
                    </div>
                }
            />

            <Tabs defaultValue="profile" className="w-full">
                <TabsList className="mb-6 grid grid-cols-2 sm:grid-cols-4">
                    <TabsTrigger value="profile" className="w-full">
                        Profil
                    </TabsTrigger>
                    <TabsTrigger value="rehabilitation" className="w-full">
                        Réadaptation
                    </TabsTrigger>
                    <TabsTrigger value="followup" className="w-full">
                        Suivi ({openAlertsCount})
                    </TabsTrigger>
                    <TabsTrigger value="protocol" className="w-full">
                        Protocole
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="space-y-10">
                    <section aria-label="Vue générale" className="space-y-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                title="Observance"
                                value={`${patient.adherence}%`}
                                subtitle={`${sessions.length} séance(s) enregistrée(s)`}
                                icon={<Activity className="h-5 w-5" />}
                                tone={
                                    patient.adherence >= 75
                                        ? "success"
                                        : "warning"
                                }
                            />
                            <StatCard
                                title="Dernier poids"
                                value={
                                    latestMetric?.weight_kg
                                        ? `${latestMetric.weight_kg} kg`
                                        : "—"
                                }
                                subtitle={
                                    patient.baseline_weight_kg
                                        ? `Réf. : ${patient.baseline_weight_kg} kg`
                                        : "Non renseigné"
                                }
                                icon={<HeartPulse className="h-5 w-5" />}
                            />
                            <StatCard
                                title="Dernière TA / FC"
                                value={
                                    latestVital?.systolic_bp
                                        ? `${latestVital.systolic_bp}/${latestVital.diastolic_bp}`
                                        : "—"
                                }
                                subtitle={
                                    latestVital?.heart_rate_bpm
                                        ? `FC : ${latestVital.heart_rate_bpm} bpm`
                                        : "Aucune mesure"
                                }
                                icon={<HeartPulse className="h-5 w-5" />}
                            />
                            <StatCard
                                title="FEVG / NYHA"
                                value={
                                    medicalRecord.lvef_percentage
                                        ? `${medicalRecord.lvef_percentage}%`
                                        : "—"
                                }
                                subtitle={
                                    medicalRecord.nyha_class
                                        ? `Classe NYHA ${medicalRecord.nyha_class}`
                                        : "—"
                                }
                                icon={<AlertTriangle className="h-5 w-5" />}
                            />
                        </div>

                        {symptomLogs.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Symptômes récents déclarés
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="divide-y divide-slate-100">
                                    {symptomLogs.slice(0, 5).map((log) => (
                                        <div
                                            key={log.id}
                                            className="flex items-center justify-between gap-2 py-2.5"
                                        >
                                            <div>
                                                <p className="text-sm font-medium text-[#172554]">
                                                    {log.symptom_name}
                                                </p>
                                                <p className="text-xs text-[#64748B]">
                                                    {log.occurred_at}{" "}
                                                    {log.notes
                                                        ? `• ${log.notes}`
                                                        : ""}
                                                </p>
                                            </div>
                                            <Badge
                                                variant={
                                                    log.is_critical
                                                        ? "danger"
                                                        : "warning"
                                                }
                                            >
                                                {log.severity_label}
                                            </Badge>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </section>

                    <section aria-label="Informations personnelles">
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Informations personnelles &amp; contact
                                    d’urgence
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        infoForm.put(
                                            `/cardiologist/patients/${patient.id}`,
                                            { preserveScroll: true },
                                        );
                                    }}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label>Prénom</Label>
                                            <Input
                                                value={infoForm.data.first_name}
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "first_name",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Nom</Label>
                                            <Input
                                                value={infoForm.data.last_name}
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "last_name",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Téléphone</Label>
                                            <Input
                                                value={infoForm.data.phone}
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "phone",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Date de naissance</Label>
                                            <Input
                                                type="date"
                                                value={
                                                    infoForm.data.date_of_birth
                                                }
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "date_of_birth",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Taille (cm)</Label>
                                            <Input
                                                type="number"
                                                value={infoForm.data.height_cm}
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "height_cm",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>
                                                Poids de référence (kg)
                                            </Label>
                                            <Input
                                                type="number"
                                                step="0.1"
                                                value={
                                                    infoForm.data
                                                        .baseline_weight_kg
                                                }
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "baseline_weight_kg",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Contact d’urgence</Label>
                                            <Input
                                                value={
                                                    infoForm.data
                                                        .emergency_contact_name
                                                }
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "emergency_contact_name",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Téléphone urgence</Label>
                                            <Input
                                                value={
                                                    infoForm.data
                                                        .emergency_contact_phone
                                                }
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "emergency_contact_phone",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label>Adresse</Label>
                                            <Input
                                                value={infoForm.data.address}
                                                onChange={(e) =>
                                                    infoForm.setData(
                                                        "address",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Statut du patient</Label>
                                            <Select
                                                value={infoForm.data.status}
                                                onValueChange={(v) =>
                                                    infoForm.setData(
                                                        "status",
                                                        v,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {catalog.patientStatuses.map(
                                                        (s) => (
                                                            <SelectItem
                                                                key={s.value}
                                                                value={s.value}
                                                            >
                                                                {s.label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={infoForm.processing}
                                    >
                                        <Save className="h-4 w-4" />
                                        Enregistrer
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </section>

                    <section aria-label="Dossier médical" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Paramètres cardiologiques &amp; antécédents
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        recordForm.put(
                                            `/cardiologist/patients/${patient.id}/medical-record`,
                                            {
                                                preserveScroll: true,
                                            },
                                        );
                                    }}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <div className="space-y-1.5">
                                            <Label>
                                                Type d’insuffisance cardiaque
                                            </Label>
                                            <Select
                                                value={
                                                    recordForm.data
                                                        .heart_failure_type
                                                }
                                                onValueChange={(v) =>
                                                    recordForm.setData(
                                                        "heart_failure_type",
                                                        v,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Sélectionner" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {catalog.heartFailureTypes.map(
                                                        (t) => (
                                                            <SelectItem
                                                                key={t.value}
                                                                value={t.value}
                                                            >
                                                                {t.label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>FEVG (%)</Label>
                                            <Input
                                                type="number"
                                                step="0.5"
                                                value={
                                                    recordForm.data
                                                        .lvef_percentage
                                                }
                                                onChange={(e) =>
                                                    recordForm.setData(
                                                        "lvef_percentage",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Classification NYHA</Label>
                                            <Select
                                                value={
                                                    recordForm.data.nyha_class
                                                }
                                                onValueChange={(v) =>
                                                    recordForm.setData(
                                                        "nyha_class",
                                                        v,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Classe" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {catalog.nyhaClasses.map(
                                                        (n) => (
                                                            <SelectItem
                                                                key={n.value}
                                                                value={n.value}
                                                            >
                                                                {n.label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <div className="space-y-1.5">
                                            <Label>FC repos min (bpm)</Label>
                                            <Input
                                                type="number"
                                                value={
                                                    recordForm.data
                                                        .resting_hr_target_min
                                                }
                                                onChange={(e) =>
                                                    recordForm.setData(
                                                        "resting_hr_target_min",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>FC repos max (bpm)</Label>
                                            <Input
                                                type="number"
                                                value={
                                                    recordForm.data
                                                        .resting_hr_target_max
                                                }
                                                onChange={(e) =>
                                                    recordForm.setData(
                                                        "resting_hr_target_max",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>
                                                FC max à l’effort (bpm)
                                            </Label>
                                            <Input
                                                type="number"
                                                value={
                                                    recordForm.data
                                                        .exercise_hr_max
                                                }
                                                onChange={(e) =>
                                                    recordForm.setData(
                                                        "exercise_hr_max",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label>Antécédents médicaux</Label>
                                            <Textarea
                                                value={
                                                    recordForm.data
                                                        .medical_history
                                                }
                                                onChange={(e) =>
                                                    recordForm.setData(
                                                        "medical_history",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>
                                                Antécédents chirurgicaux
                                            </Label>
                                            <Textarea
                                                value={
                                                    recordForm.data
                                                        .surgical_history
                                                }
                                                onChange={(e) =>
                                                    recordForm.setData(
                                                        "surgical_history",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Allergies</Label>
                                            <Textarea
                                                value={
                                                    recordForm.data.allergies
                                                }
                                                onChange={(e) =>
                                                    recordForm.setData(
                                                        "allergies",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Facteurs de risque</Label>
                                            <Textarea
                                                value={
                                                    recordForm.data.risk_factors
                                                }
                                                onChange={(e) =>
                                                    recordForm.setData(
                                                        "risk_factors",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={recordForm.processing}
                                    >
                                        <Save className="h-4 w-4" />
                                        Mettre à jour le dossier médical
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Traitements en cours (
                                    {medicalRecord.treatments.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="divide-y divide-slate-100">
                                    {medicalRecord.treatments.map((t) => (
                                        <div
                                            key={t.id}
                                            className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row"
                                        >
                                            <div>
                                                <p className="font-semibold text-sm text-[#172554]">
                                                    {t.medication_name} —{" "}
                                                    {t.dosage}
                                                </p>
                                                <p className="text-xs text-[#64748B]">
                                                    {t.frequency}{" "}
                                                    {t.instructions
                                                        ? `• ${t.instructions}`
                                                        : ""}
                                                </p>
                                            </div>
                                            <Badge
                                                variant={
                                                    t.is_active
                                                        ? "success"
                                                        : "muted"
                                                }
                                            >
                                                {t.is_active
                                                    ? "Actif"
                                                    : "Arrêté"}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>

                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        treatmentForm.post(
                                            `/cardiologist/patients/${patient.id}/treatments`,
                                            {
                                                preserveScroll: true,
                                                onSuccess: () =>
                                                    treatmentForm.reset(),
                                            },
                                        );
                                    }}
                                    className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:grid-cols-4"
                                >
                                    <Input
                                        placeholder="Molécule (ex: Bisoprolol)"
                                        required
                                        value={
                                            treatmentForm.data.medication_name
                                        }
                                        onChange={(e) =>
                                            treatmentForm.setData(
                                                "medication_name",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <Input
                                        placeholder="Dosage (ex: 5 mg)"
                                        required
                                        value={treatmentForm.data.dosage}
                                        onChange={(e) =>
                                            treatmentForm.setData(
                                                "dosage",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <Input
                                        placeholder="Posologie (ex: 1x/j matin)"
                                        required
                                        value={treatmentForm.data.frequency}
                                        onChange={(e) =>
                                            treatmentForm.setData(
                                                "frequency",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <Button
                                        type="submit"
                                        disabled={treatmentForm.processing}
                                    >
                                        <Plus className="h-4 w-4" />
                                        Ajouter
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </section>
                </TabsContent>

                <TabsContent value="rehabilitation" className="space-y-10">
                    <section
                        aria-label="Programme de réadaptation"
                        className="space-y-4"
                    >
                        {programs.length === 0 ? (
                            <Card className="p-8 text-center text-sm text-[#64748B]">
                                Aucun programme prescrit pour ce patient.
                                Rendez-vous dans l’onglet Programmes pour en
                                créer un.
                            </Card>
                        ) : (
                            programs.map((program) => {
                                const pct =
                                    program.sessions_total > 0
                                        ? Math.round(
                                              (program.sessions_completed /
                                                  program.sessions_total) *
                                                  100,
                                          )
                                        : 0;
                                return (
                                    <Card key={program.id}>
                                        <CardHeader className="flex flex-row items-start justify-between gap-2">
                                            <div>
                                                <CardTitle>
                                                    {program.title}
                                                </CardTitle>
                                                <CardDescription>
                                                    Du {program.starts_at} au{" "}
                                                    {program.ends_at} •{" "}
                                                    {program.duration_weeks}{" "}
                                                    semaines (
                                                    {program.sessions_per_week}{" "}
                                                    séances/sem.)
                                                </CardDescription>
                                            </div>
                                            <Badge variant="secondary">
                                                {program.status_label}
                                            </Badge>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {program.objectives && (
                                                <p className="text-sm text-[#64748B]">
                                                    {program.objectives}
                                                </p>
                                            )}
                                            <div className="space-y-1">
                                                <div className="flex justify-between text-xs">
                                                    <span>
                                                        Progression :{" "}
                                                        {
                                                            program.sessions_completed
                                                        }
                                                        /
                                                        {program.sessions_total}{" "}
                                                        séances
                                                    </span>
                                                    <span className="font-semibold">
                                                        {pct}%
                                                    </span>
                                                </div>
                                                <Progress value={pct} />
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })
                        )}
                    </section>

                    <section
                        aria-label="Mesures et constantes"
                        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
                    >
                        <Card>
                            <CardHeader>
                                <CardTitle>Suivi quotidien</CardTitle>
                            </CardHeader>
                            <CardContent className="divide-y divide-slate-100">
                                {metrics.length === 0 ? (
                                    <p className="text-sm text-[#64748B]">
                                        Aucune mesure quotidienne enregistrée.
                                    </p>
                                ) : (
                                    metrics.map((m) => (
                                        <div
                                            key={m.id}
                                            className="flex items-center justify-between gap-2 py-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-medium text-[#172554]">
                                                    {m.recorded_date}
                                                </p>
                                                <p className="text-xs text-[#64748B]">
                                                    Fatigue{" "}
                                                    {m.fatigue_level ?? "—"}/10
                                                    • Essoufflement{" "}
                                                    {m.dyspnea_level ?? "—"}/10
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-[#123D73]">
                                                    {m.weight_kg
                                                        ? `${m.weight_kg} kg`
                                                        : "—"}
                                                </p>
                                                {m.edema_present && (
                                                    <Badge variant="warning">
                                                        Œdèmes
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Constantes vitales</CardTitle>
                            </CardHeader>
                            <CardContent className="divide-y divide-slate-100">
                                {vitalSigns.length === 0 ? (
                                    <p className="text-sm text-[#64748B]">
                                        Aucune constante enregistrée.
                                    </p>
                                ) : (
                                    vitalSigns.map((v) => (
                                        <div
                                            key={v.id}
                                            className="flex items-center justify-between gap-2 py-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-medium text-[#172554]">
                                                    {v.recorded_at}
                                                </p>
                                                <p className="text-xs text-[#64748B]">
                                                    {v.context_label}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-[#172554]">
                                                    {v.systolic_bp
                                                        ? `${v.systolic_bp}/${v.diastolic_bp} mmHg`
                                                        : "—"}
                                                </p>
                                                <p className="text-xs text-[#64748B]">
                                                    FC {v.heart_rate_bpm ?? "—"}{" "}
                                                    bpm
                                                    {v.oxygen_saturation
                                                        ? ` • SpO2 ${v.oxygen_saturation}%`
                                                        : ""}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    </section>

                    <section aria-label="Historique des séances">
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Historique des séances réalisées
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="divide-y divide-slate-100">
                                {sessions.length === 0 ? (
                                    <p className="text-sm text-[#64748B]">
                                        Aucune séance réalisée pour le moment.
                                    </p>
                                ) : (
                                    sessions.map((s) => (
                                        <div
                                            key={s.id}
                                            className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                                        >
                                            <div>
                                                <p className="font-semibold text-sm text-[#172554]">
                                                    {s.title}
                                                </p>
                                                <p className="text-xs text-[#64748B]">
                                                    {s.started_at} •{" "}
                                                    {s.duration_minutes} min
                                                    {s.pre_session_hr &&
                                                    s.post_session_hr
                                                        ? ` • FC ${s.pre_session_hr} → ${s.post_session_hr} bpm`
                                                        : ""}
                                                    {s.post_session_systolic_bp
                                                        ? ` • PA après : ${s.post_session_systolic_bp}/${s.post_session_diastolic_bp} mmHg`
                                                        : ""}
                                                </p>
                                                {s.exercises_done &&
                                                    s.exercises_done.length >
                                                        0 && (
                                                        <p className="mt-1 text-xs text-[#0C4A6E]">
                                                            Exercices :{" "}
                                                            {s.exercises_done.join(
                                                                ", ",
                                                            )}
                                                        </p>
                                                    )}
                                                {s.difficulties_notes && (
                                                    <p className="mt-1 text-xs text-[#DC2626]">
                                                        Difficultés :{" "}
                                                        {s.difficulties_notes}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {s.borg_score !== null && (
                                                    <Badge
                                                        variant={
                                                            s.borg_score >= 16
                                                                ? "danger"
                                                                : "secondary"
                                                        }
                                                    >
                                                        Borg {s.borg_score}/20
                                                    </Badge>
                                                )}
                                                <Badge variant="success">
                                                    {s.status_label}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    </section>

                    <section
                        aria-label="Progression et graphiques"
                        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
                    >
                        <ChartCard
                            title="Évolution du poids (kg)"
                            isEmpty={charts.metrics.length === 0}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={charts.metrics}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#E2E8F0"
                                    />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        domain={["auto", "auto"]}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <Tooltip />
                                    <Line
                                        type="monotone"
                                        dataKey="weight"
                                        name="Poids (kg)"
                                        stroke="#2563EB"
                                        strokeWidth={2.5}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard
                            title="Tension artérielle & Fréquence cardiaque"
                            isEmpty={charts.vitals.length === 0}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={charts.vitals}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#E2E8F0"
                                    />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis tick={{ fontSize: 12 }} />
                                    <Tooltip />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="systolic"
                                        name="Systolique"
                                        stroke="#2563EB"
                                        strokeWidth={2}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="diastolic"
                                        name="Diastolique"
                                        stroke="#60A5FA"
                                        strokeWidth={2}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="hr"
                                        name="FC (bpm)"
                                        stroke="#16A34A"
                                        strokeWidth={2}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard
                            title="Effort perçu (Échelle de Borg 6–20)"
                            isEmpty={charts.borg.length === 0}
                            className="lg:col-span-2"
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={charts.borg}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#E2E8F0"
                                    />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        domain={[6, 20]}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <Tooltip />
                                    <Line
                                        type="monotone"
                                        dataKey="borg"
                                        name="Score de Borg"
                                        stroke="#123D73"
                                        strokeWidth={2.5}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </section>
                </TabsContent>

                <TabsContent value="followup" className="space-y-10">
                    <section aria-label="Alertes" className="space-y-3">
                        {alerts.length === 0 ? (
                            <Card className="p-8 text-center text-sm text-[#64748B]">
                                Aucune alerte clinique pour ce patient.
                            </Card>
                        ) : (
                            alerts.map((alert) => (
                                <Card key={alert.id} className="p-5">
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge
                                                    variant={
                                                        alert.priority ===
                                                        "critical"
                                                            ? "danger"
                                                            : "warning"
                                                    }
                                                >
                                                    {alert.priority_label}
                                                </Badge>
                                                <Badge
                                                    variant={
                                                        alert.status ===
                                                        "resolved"
                                                            ? "success"
                                                            : "outline"
                                                    }
                                                >
                                                    {alert.status_label}
                                                </Badge>
                                                <span className="text-xs text-[#64748B]">
                                                    {alert.created_at}
                                                </span>
                                            </div>
                                            <p className="mt-2 font-semibold text-[#172554]">
                                                {alert.title}
                                            </p>
                                            <p className="text-sm text-[#64748B]">
                                                {alert.message}
                                            </p>
                                        </div>
                                        {alert.status !== "resolved" && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    router.put(
                                                        `/cardiologist/alerts/${alert.id}`,
                                                        {
                                                            status: "resolved",
                                                            action_taken:
                                                                "Résolu depuis le dossier patient",
                                                        },
                                                    )
                                                }
                                            >
                                                Marquer résolue
                                            </Button>
                                        )}
                                    </div>
                                </Card>
                            ))
                        )}
                    </section>

                    <section
                        aria-label="Documents médicaux"
                        className="space-y-6"
                    >
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Téléverser un document médical privé
                                </CardTitle>
                                <CardDescription>
                                    Stocké hors dossier public (disque privé) et
                                    accessible uniquement via lien signé.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={handleDocUpload}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <div className="space-y-1.5">
                                            <Label>Titre du document</Label>
                                            <Input
                                                required
                                                value={docForm.data.title}
                                                onChange={(e) =>
                                                    docForm.setData(
                                                        "title",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Ex : Échocardiographie TTE"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Catégorie</Label>
                                            <Select
                                                value={docForm.data.category}
                                                onValueChange={(v) =>
                                                    docForm.setData(
                                                        "category",
                                                        v,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {catalog.documentCategories.map(
                                                        (c) => (
                                                            <SelectItem
                                                                key={c.value}
                                                                value={c.value}
                                                            >
                                                                {c.label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>
                                                Fichier (PDF, JPG, PNG — 10 Mo
                                                max)
                                            </Label>
                                            <Input
                                                type="file"
                                                required
                                                accept=".pdf,.jpg,.jpeg,.png,.webp"
                                                onChange={(e) =>
                                                    docForm.setData(
                                                        "file",
                                                        e.target.files?.[0] ??
                                                            null,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <label className="flex items-center gap-2.5 text-sm">
                                            <Switch
                                                checked={
                                                    docForm.data
                                                        .is_visible_to_patient
                                                }
                                                onCheckedChange={(v) =>
                                                    docForm.setData(
                                                        "is_visible_to_patient",
                                                        v,
                                                    )
                                                }
                                            />
                                            <span>
                                                Partager ce document avec le
                                                patient
                                            </span>
                                        </label>
                                        <Button
                                            type="submit"
                                            disabled={docForm.processing}
                                        >
                                            <Upload className="h-4 w-4" />
                                            Téléverser
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="divide-y divide-slate-100 p-5">
                                {documents.length === 0 ? (
                                    <p className="text-center text-sm text-[#64748B]">
                                        Aucun document médical.
                                    </p>
                                ) : (
                                    documents.map((doc) => (
                                        <div
                                            key={doc.id}
                                            className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                                        >
                                            <div className="flex items-center gap-3">
                                                <FileText className="h-5 w-5 text-[#2563EB]" />
                                                <div>
                                                    <p className="font-medium text-sm text-[#172554]">
                                                        {doc.title}
                                                    </p>
                                                    <p className="text-xs text-[#64748B]">
                                                        {doc.category_label} •{" "}
                                                        {doc.document_date}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge
                                                    variant={
                                                        doc.is_visible_to_patient
                                                            ? "success"
                                                            : "muted"
                                                    }
                                                >
                                                    {doc.is_visible_to_patient
                                                        ? "Partagé"
                                                        : "Privé"}
                                                </Badge>
                                                {doc.download_url && (
                                                    <Button
                                                        asChild
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        <a
                                                            href={
                                                                doc.download_url
                                                            }
                                                        >
                                                            <Download className="h-4 w-4" />
                                                            Télécharger
                                                        </a>
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    className="text-[#DC2626]"
                                                    onClick={() =>
                                                        router.delete(
                                                            `/cardiologist/documents/${doc.id}`,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    </section>

                    <section aria-label="Notes médicales" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Ajouter une note médicale ou une
                                    recommandation
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        noteForm.post(
                                            `/cardiologist/patients/${patient.id}/notes`,
                                            {
                                                preserveScroll: true,
                                                onSuccess: () =>
                                                    noteForm.reset(
                                                        "title",
                                                        "content",
                                                    ),
                                            },
                                        );
                                    }}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label>Titre</Label>
                                            <Input
                                                required
                                                value={noteForm.data.title}
                                                onChange={(e) =>
                                                    noteForm.setData(
                                                        "title",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Catégorie</Label>
                                            <Select
                                                value={noteForm.data.category}
                                                onValueChange={(v) =>
                                                    noteForm.setData(
                                                        "category",
                                                        v,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {catalog.noteCategories.map(
                                                        (c) => (
                                                            <SelectItem
                                                                key={c.value}
                                                                value={c.value}
                                                            >
                                                                {c.label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Contenu</Label>
                                        <Textarea
                                            required
                                            value={noteForm.data.content}
                                            onChange={(e) =>
                                                noteForm.setData(
                                                    "content",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <label className="flex items-center gap-2.5 text-sm">
                                            <Switch
                                                checked={
                                                    noteForm.data
                                                        .is_visible_to_patient
                                                }
                                                onCheckedChange={(v) =>
                                                    noteForm.setData(
                                                        "is_visible_to_patient",
                                                        v,
                                                    )
                                                }
                                            />
                                            <span>
                                                Rendre visible sur le tableau de
                                                bord du patient
                                            </span>
                                        </label>
                                        <Button
                                            type="submit"
                                            disabled={noteForm.processing}
                                        >
                                            <Plus className="h-4 w-4" />
                                            Enregistrer la note
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        <div className="space-y-3">
                            {notes.map((note) => (
                                <Card key={note.id} className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="font-semibold text-[#172554]">
                                                    {note.title}
                                                </p>
                                                <Badge variant="secondary">
                                                    {note.category_label}
                                                </Badge>
                                                <Badge
                                                    variant={
                                                        note.is_visible_to_patient
                                                            ? "success"
                                                            : "muted"
                                                    }
                                                >
                                                    {note.is_visible_to_patient
                                                        ? "Visible patient"
                                                        : "Note interne"}
                                                </Badge>
                                            </div>
                                            <p className="mt-2 whitespace-pre-line text-sm text-[#64748B]">
                                                {note.content}
                                            </p>
                                            <p className="mt-2 text-xs text-slate-400">
                                                Par {note.author_name} •{" "}
                                                {note.created_at}
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="text-[#DC2626]"
                                            onClick={() =>
                                                router.delete(
                                                    `/cardiologist/notes/${note.id}`,
                                                )
                                            }
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </section>

                    <section aria-label="Messagerie sécurisée">
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Messagerie sécurisée avec {patient.name}
                                </CardTitle>
                                <CardDescription>
                                    Échanges chiffrés de bout en base entre
                                    médecin et patient.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
                                    {messages.length === 0 ? (
                                        <p className="py-6 text-center text-sm text-[#64748B]">
                                            Aucun message échangé pour le
                                            moment.
                                        </p>
                                    ) : (
                                        messages.map((msg) => (
                                            <div
                                                key={msg.id}
                                                className={`flex flex-col ${msg.is_mine ? "items-end" : "items-start"}`}
                                            >
                                                <div
                                                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                                                        msg.is_mine
                                                            ? "cr-gradient-hero text-white"
                                                            : "border border-slate-200 bg-[#F8FAFC] text-[#172554]"
                                                    }`}
                                                >
                                                    <p className="whitespace-pre-line">
                                                        {msg.body}
                                                    </p>
                                                </div>
                                                <span className="mt-1 text-[11px] text-[#64748B]">
                                                    {msg.sender_name} •{" "}
                                                    {msg.created_at}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        messageForm.post(
                                            `/cardiologist/patients/${patient.id}/messages`,
                                            {
                                                preserveScroll: true,
                                                onSuccess: () =>
                                                    messageForm.reset(),
                                            },
                                        );
                                    }}
                                    className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row"
                                >
                                    <Textarea
                                        required
                                        value={messageForm.data.body}
                                        onChange={(e) =>
                                            messageForm.setData(
                                                "body",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Répondre au patient..."
                                        className="min-h-[60px] flex-1"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={messageForm.processing}
                                        className="self-end"
                                    >
                                        <Send className="h-4 w-4" />
                                        Envoyer
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </section>
                </TabsContent>

                {/* Protocole S0-S12 & contrôle hebdomadaire */}
                <TabsContent
                    value="protocol"
                    className="grid grid-cols-1 gap-6 lg:grid-cols-2"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Visite hospitalière (S0, S2, S6, S12)
                            </CardTitle>
                            <CardDescription>
                                TM6, KCCQ, Borg et décision de passage de phase.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    evalForm.post(
                                        `/cardiologist/patients/${patient.id}/evaluations`,
                                        {
                                            preserveScroll: true,
                                        },
                                    );
                                }}
                                className="space-y-3"
                            >
                                <div className="grid grid-cols-2 gap-3">
                                    <Select
                                        value={evalForm.data.timepoint}
                                        onValueChange={(v) =>
                                            evalForm.setData("timepoint", v)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {["S0", "S2", "S6", "S12"].map(
                                                (tp) => (
                                                    <SelectItem
                                                        key={tp}
                                                        value={tp}
                                                    >
                                                        {tp}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <Input
                                        type="date"
                                        value={evalForm.data.evaluated_at}
                                        onChange={(e) =>
                                            evalForm.setData(
                                                "evaluated_at",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="grid grid-cols-3 gap-3">
                                    <Input
                                        type="number"
                                        placeholder="TM6 (m)"
                                        value={evalForm.data.six_mwt_distance_m}
                                        onChange={(e) =>
                                            evalForm.setData(
                                                "six_mwt_distance_m",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <Input
                                        type="number"
                                        step="0.1"
                                        placeholder="KCCQ (0-100)"
                                        value={evalForm.data.kccq_score}
                                        onChange={(e) =>
                                            evalForm.setData(
                                                "kccq_score",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <Select
                                        value={evalForm.data.phase_decision}
                                        onValueChange={(v) =>
                                            evalForm.setData(
                                                "phase_decision",
                                                v,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="advance">
                                                Passer phase suiv.
                                            </SelectItem>
                                            <SelectItem value="maintain">
                                                Maintenir phase
                                            </SelectItem>
                                            <SelectItem value="regress">
                                                Régresser phase
                                            </SelectItem>
                                            <SelectItem value="suspend">
                                                Interrompre
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Textarea
                                    placeholder="Notes cliniques de la visite..."
                                    value={evalForm.data.notes}
                                    onChange={(e) =>
                                        evalForm.setData(
                                            "notes",
                                            e.target.value,
                                        )
                                    }
                                />
                                <Button
                                    type="submit"
                                    disabled={evalForm.processing}
                                >
                                    Enregistrer visite
                                </Button>
                            </form>

                            <div className="divide-y divide-slate-100 pt-2">
                                {evaluations.map((ev) => (
                                    <div
                                        key={ev.id}
                                        className="flex items-center justify-between py-2 text-sm"
                                    >
                                        <div>
                                            <span className="font-bold text-[#0C4A6E]">
                                                {ev.timepoint}
                                            </span>{" "}
                                            ({ev.evaluated_at})
                                            <p className="text-xs text-[#64748B]">
                                                TM6 :{" "}
                                                {ev.six_mwt_distance_m ?? "—"} m
                                                • KCCQ : {ev.kccq_score ?? "—"}
                                            </p>
                                        </div>
                                        <Badge variant="secondary">
                                            {ev.phase_decision ?? "—"}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Contrôle hebdomadaire (S1–S12)
                            </CardTitle>
                            <CardDescription>
                                Suivi de tolérance (Vert/Orange/Rouge) et
                                décision.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    reviewForm.post(
                                        `/cardiologist/patients/${patient.id}/weekly-reviews`,
                                        {
                                            preserveScroll: true,
                                            onSuccess: () =>
                                                reviewForm.reset(
                                                    "clinical_rationale",
                                                ),
                                        },
                                    );
                                }}
                                className="space-y-3"
                            >
                                <div className="grid grid-cols-3 gap-3">
                                    <Input
                                        type="number"
                                        min={1}
                                        max={12}
                                        value={reviewForm.data.week_number}
                                        onChange={(e) =>
                                            reviewForm.setData(
                                                "week_number",
                                                Number(e.target.value),
                                            )
                                        }
                                    />
                                    <Select
                                        value={reviewForm.data.tolerance_level}
                                        onValueChange={(v) =>
                                            reviewForm.setData(
                                                "tolerance_level",
                                                v,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="green">
                                                Vert
                                            </SelectItem>
                                            <SelectItem value="orange">
                                                Orange
                                            </SelectItem>
                                            <SelectItem value="red">
                                                Rouge
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Select
                                        value={reviewForm.data.decision}
                                        onValueChange={(v) =>
                                            reviewForm.setData("decision", v)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="maintain">
                                                Maintenir
                                            </SelectItem>
                                            <SelectItem value="modify">
                                                Modifier
                                            </SelectItem>
                                            <SelectItem value="in_person_visit">
                                                Visite présentielle
                                            </SelectItem>
                                            <SelectItem value="suspend">
                                                Suspendre
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Textarea
                                    required
                                    placeholder="Éléments cliniques motivant la décision..."
                                    value={reviewForm.data.clinical_rationale}
                                    onChange={(e) =>
                                        reviewForm.setData(
                                            "clinical_rationale",
                                            e.target.value,
                                        )
                                    }
                                />
                                <Button
                                    type="submit"
                                    disabled={reviewForm.processing}
                                >
                                    Documenter semaine
                                </Button>
                            </form>

                            <div className="divide-y divide-slate-100 pt-2">
                                {weeklyReviews.map((rev) => (
                                    <div key={rev.id} className="py-2 text-sm">
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold">
                                                Semaine S{rev.week_number} (
                                                {rev.reviewed_at})
                                            </span>
                                            <Badge
                                                variant={
                                                    rev.tolerance_level ===
                                                    "red"
                                                        ? "danger"
                                                        : rev.tolerance_level ===
                                                            "orange"
                                                          ? "warning"
                                                          : "success"
                                                }
                                            >
                                                {rev.tolerance_level}
                                            </Badge>
                                        </div>
                                        <p className="mt-1 text-xs text-[#64748B]">
                                            {rev.clinical_rationale}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </CardiologistLayout>
    );
}
