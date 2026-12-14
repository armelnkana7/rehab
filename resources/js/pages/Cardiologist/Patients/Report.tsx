import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, HeartPulse, Printer } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ReportProps {
    generatedAt: string;
    periodLabel: string;
    patient: {
        id: number;
        name: string;
        age: number | null;
        date_of_birth: string | null;
        phone: string | null;
        baseline_weight_kg: string | null;
        establishment_name: string;
        cardiologist_name: string;
    };
    clinical: {
        heart_failure_label: string;
        lvef_percentage: string | null;
        nyha_label: string;
        medical_history: string | null;
        allergies: string | null;
        treatments: Array<{ name: string; dosage: string; frequency: string }>;
    };
    summary: {
        adherence: number;
        sessions_count: number;
        total_minutes: number;
        avg_borg: number | null;
        latest_weight: string | null;
        avg_hr: number | null;
        avg_systolic: number | null;
        avg_diastolic: number | null;
    };
    alerts: Array<{
        id: number;
        title: string;
        priority_label: string;
        status_label: string;
        action_taken: string | null;
        created_at: string | null;
    }>;
}

export default function PatientClinicalReport({
    generatedAt,
    periodLabel,
    patient,
    clinical,
    summary,
    alerts,
}: ReportProps) {
    return (
        <div className="min-h-screen bg-[#F5F8FD] p-4 sm:p-8 print:bg-white print:p-0">
            <Head title={`Bilan clinique — ${patient.name}`} />

            <div className="mx-auto mb-5 flex max-w-4xl flex-wrap items-center justify-between gap-3 print:hidden">
                <Button asChild variant="outline">
                    <Link href={`/cardiologist/patients/${patient.id}`}>
                        <ArrowLeft className="h-4 w-4" />
                        Retour au dossier
                    </Link>
                </Button>
                <Button type="button" onClick={() => window.print()}>
                    <Printer className="h-4 w-4" />
                    Imprimer / Enregistrer en PDF
                </Button>
            </div>

            <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 print:rounded-none print:border-0 print:shadow-none">
                {/* En-tête médical */}
                <header className="flex flex-col justify-between gap-4 border-b-2 border-[#123D73] pb-5 sm:flex-row sm:items-end">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123D73] text-white">
                            <HeartPulse className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-[#123D73]">
                                Bilan de Télé-Réadaptation Cardiovasculaire
                            </h1>
                            <p className="text-xs text-[#64748B]">{patient.establishment_name}</p>
                        </div>
                    </div>
                    <div className="text-left text-xs text-[#64748B] sm:text-right">
                        <p className="font-semibold text-[#172554]">Période : {periodLabel}</p>
                        <p>Généré le {generatedAt}</p>
                        <p>Médecin : {patient.cardiologist_name}</p>
                    </div>
                </header>

                {/* Identité & profil */}
                <section className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-[#F8FAFC] p-4 sm:grid-cols-2">
                    <div className="space-y-1 text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Patient</p>
                        <p className="text-base font-bold text-[#172554]">{patient.name}</p>
                        <p className="text-xs text-[#64748B]">
                            Né(e) le {patient.date_of_birth ?? '—'} {patient.age ? `(${patient.age} ans)` : ''}
                        </p>
                        {patient.phone && <p className="text-xs text-[#64748B]">Tél : {patient.phone}</p>}
                    </div>
                    <div className="space-y-1 text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Profil IC</p>
                        <p className="font-semibold text-[#123D73]">{clinical.heart_failure_label}</p>
                        <p className="text-xs text-[#172554]">
                            {clinical.nyha_label} • FEVG : {clinical.lvef_percentage ?? '—'}%
                        </p>
                    </div>
                </section>

                {/* Synthèse 30 jours */}
                <section className="mt-6">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#123D73]">
                        Synthèse des 30 derniers jours
                    </h2>
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-xl border border-slate-200 p-3.5">
                            <p className="text-xs text-[#64748B]">Observance</p>
                            <p className="mt-1 text-xl font-bold text-[#123D73]">{summary.adherence}%</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-3.5">
                            <p className="text-xs text-[#64748B]">Séances réalisées</p>
                            <p className="mt-1 text-xl font-bold text-[#123D73]">
                                {summary.sessions_count}{' '}
                                <span className="text-xs font-normal text-[#64748B]">({summary.total_minutes}m)</span>
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-3.5">
                            <p className="text-xs text-[#64748B]">Borg moyen</p>
                            <p className="mt-1 text-xl font-bold text-[#123D73]">
                                {summary.avg_borg !== null ? `${summary.avg_borg}/20` : '—'}
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-3.5">
                            <p className="text-xs text-[#64748B]">TA / FC moy.</p>
                            <p className="mt-1 text-lg font-bold text-[#123D73]">
                                {summary.avg_systolic ? `${summary.avg_systolic}/${summary.avg_diastolic}` : '—'}
                            </p>
                            <p className="text-xs text-[#64748B]">FC : {summary.avg_hr ?? '—'} bpm</p>
                        </div>
                    </div>
                </section>

                {/* Traitements actifs */}
                <section className="mt-6">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#123D73]">
                        Traitements en cours ({clinical.treatments.length})
                    </h2>
                    {clinical.treatments.length === 0 ? (
                        <p className="mt-2 text-sm text-[#64748B]">Aucun traitement renseigné.</p>
                    ) : (
                        <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
                            {clinical.treatments.map((t, i) => (
                                <li key={i} className="flex justify-between py-2.5 text-sm">
                                    <span className="font-medium text-[#172554]">
                                        {t.name} — {t.dosage}
                                    </span>
                                    <span className="text-[#64748B]">{t.frequency}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Alertes sur la période */}
                <section className="mt-6">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#123D73]">
                        Alertes cliniques sur la période ({alerts.length})
                    </h2>
                    {alerts.length === 0 ? (
                        <p className="mt-2 text-sm text-[#64748B]">Aucune alerte signalée sur les 30 derniers jours.</p>
                    ) : (
                        <div className="mt-2 space-y-2">
                            {alerts.map((a) => (
                                <div key={a.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-[#172554]">{a.title}</span>
                                        <div className="flex gap-1.5">
                                            <Badge variant="outline">{a.priority_label}</Badge>
                                            <Badge variant="secondary">{a.status_label}</Badge>
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-[#64748B]">
                                        Le {a.created_at}
                                        {a.action_taken ? ` • Action : ${a.action_taken}` : ''}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <footer className="mt-8 border-t border-slate-200 pt-4 text-center text-[11px] text-[#64748B]">
                    Document médical confidentiel — Plateforme Cardio Rehab. Ne pas diffuser sans autorisation.
                </footer>
            </article>
        </div>
    );
}
