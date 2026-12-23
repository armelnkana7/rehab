import { Head } from "@inertiajs/react";
import {
    Download,
    FileText,
    HeartPulse,
    Pill,
    Stethoscope,
    User,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { PatientLayout } from "@/layouts/PatientLayout";
import { useTranslation } from "@/lib/i18n";

interface MedicalProfileProps {
    personal: {
        name: string;
        email: string;
        phone: string | null;
        date_of_birth: string | null;
        height_cm: number | null;
        baseline_weight_kg: string | null;
        emergency_contact_name: string | null;
        emergency_contact_phone: string | null;
        enrollment_date: string | null;
    };
    cardiologist: {
        name: string;
        specialty: string;
        phone: string | null;
        email: string | null;
        establishment: string | null;
    } | null;
    medicalRecord: {
        heart_failure_label: string;
        lvef_percentage: string | null;
        nyha_label: string;
        resting_hr_target_min: number | null;
        resting_hr_target_max: number | null;
        exercise_hr_max: number | null;
        medical_history: string | null;
        allergies: string | null;
        diagnoses: Array<{
            id: number;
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
        }>;
    } | null;
    documents: Array<{
        id: number;
        title: string;
        category_label: string;
        document_date: string | null;
        download_url: string | null;
    }>;
    unreadNotificationsCount: number;
}

export default function MedicalProfile({
    personal,
    cardiologist,
    medicalRecord,
    documents,
    unreadNotificationsCount,
}: MedicalProfileProps) {
    const { t } = useTranslation();

    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title={t("Mon profil médical")} />

            <PageHeader
                title="Mon profil médical"
                description="Synthèse de votre dossier cardiologique renseigné par votre équipe médicale."
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <User className="h-5 w-5 text-[#2563EB]" />
                            <CardTitle>
                                {t("Informations personnelles")}
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-2.5 text-sm">
                        <p>
                            <span className="text-[#64748B]">
                                {t("Nom complet :")}
                            </span>{" "}
                            <span className="font-medium text-[#172554]">
                                {personal.name}
                            </span>
                        </p>
                        <p>
                            <span className="text-[#64748B]">
                                {t("Date de naissance :")}
                            </span>{" "}
                            <span className="font-medium text-[#172554]">
                                {personal.date_of_birth ?? "—"}
                            </span>
                        </p>
                        <p>
                            <span className="text-[#64748B]">
                                {t("Taille / Poids de référence :")}
                            </span>{" "}
                            <span className="font-medium text-[#172554]">
                                {personal.height_cm
                                    ? `${personal.height_cm} cm`
                                    : "—"}{" "}
                                •{" "}
                                {personal.baseline_weight_kg
                                    ? `${personal.baseline_weight_kg} kg`
                                    : "—"}
                            </span>
                        </p>
                        <p>
                            <span className="text-[#64748B]">
                                {t("Contact d’urgence :")}
                            </span>{" "}
                            <span className="font-medium text-[#172554]">
                                {personal.emergency_contact_name ?? "—"}{" "}
                                {personal.emergency_contact_phone
                                    ? `(${personal.emergency_contact_phone})`
                                    : ""}
                            </span>
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Stethoscope className="h-5 w-5 text-[#2563EB]" />
                            <CardTitle>{t("Cardiologue référent")}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-2.5 text-sm">
                        {cardiologist ? (
                            <>
                                <p className="text-base font-semibold text-[#123D73]">
                                    {cardiologist.name}
                                </p>
                                <p className="text-[#64748B]">
                                    {cardiologist.specialty}
                                </p>
                                {cardiologist.establishment && (
                                    <p className="text-[#172554]">
                                        {cardiologist.establishment}
                                    </p>
                                )}
                                {cardiologist.phone && (
                                    <p className="text-[#64748B]">
                                        {t("Tél : {{phone}}", {
                                            phone: cardiologist.phone,
                                        })}
                                    </p>
                                )}
                            </>
                        ) : (
                            <p className="text-[#64748B]">
                                {t(
                                    "Aucun cardiologue référent attribué pour le moment.",
                                )}
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {medicalRecord && (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <HeartPulse className="h-5 w-5 text-[#2563EB]" />
                                <CardTitle>
                                    {t("Diagnostic & Profil cardiaque")}
                                </CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary">
                                    {medicalRecord.heart_failure_label}
                                </Badge>
                                <Badge variant="outline">
                                    {medicalRecord.nyha_label}
                                </Badge>
                                {medicalRecord.lvef_percentage && (
                                    <Badge variant="default">
                                        {t("FEVG : {{value}}%", {
                                            value: medicalRecord.lvef_percentage,
                                        })}
                                    </Badge>
                                )}
                            </div>
                            {medicalRecord.exercise_hr_max && (
                                <p className="text-[#172554]">
                                    <span className="text-[#64748B]">
                                        {t(
                                            "Fréquence cardiaque max à l’effort :",
                                        )}
                                    </span>{" "}
                                    <strong>
                                        {medicalRecord.exercise_hr_max} bpm
                                    </strong>
                                </p>
                            )}
                            {medicalRecord.medical_history && (
                                <div>
                                    <p className="font-medium text-[#172554]">
                                        {t("Antécédents médicaux")}
                                    </p>
                                    <p className="mt-1 text-[#64748B]">
                                        {medicalRecord.medical_history}
                                    </p>
                                </div>
                            )}
                            {medicalRecord.allergies && (
                                <div>
                                    <p className="font-medium text-[#172554]">
                                        {t("Allergies")}
                                    </p>
                                    <p className="mt-1 text-[#64748B]">
                                        {medicalRecord.allergies}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Pill className="h-5 w-5 text-[#2563EB]" />
                                <CardTitle>
                                    {t("Mes traitements en cours")}
                                </CardTitle>
                            </div>
                            <CardDescription>
                                {t(
                                    "Renseignés et mis à jour par votre cardiologue.",
                                )}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="divide-y divide-slate-100">
                            {medicalRecord.treatments.length === 0 ? (
                                <p className="text-sm text-[#64748B]">
                                    {t("Aucun traitement renseigné.")}
                                </p>
                            ) : (
                                medicalRecord.treatments.map((t) => (
                                    <div key={t.id} className="py-3">
                                        <p className="font-semibold text-base text-[#172554]">
                                            {t.medication_name} — {t.dosage}
                                        </p>
                                        <p className="text-sm text-[#2563EB]">
                                            {t.frequency}
                                        </p>
                                        {t.instructions && (
                                            <p className="mt-0.5 text-xs text-[#64748B]">
                                                {t.instructions}
                                            </p>
                                        )}
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            {documents.length > 0 && (
                <Card className="mt-6">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-[#2563EB]" />
                            <CardTitle>
                                {t("Documents médicaux partagés")}
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="divide-y divide-slate-100">
                        {documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                            >
                                <div>
                                    <p className="font-medium text-[#172554]">
                                        {doc.title}
                                    </p>
                                    <p className="text-xs text-[#64748B]">
                                        {doc.category_label} •{" "}
                                        {doc.document_date}
                                    </p>
                                </div>
                                {doc.download_url && (
                                    <Button asChild variant="outline" size="sm">
                                        <a href={doc.download_url}>
                                            <Download className="h-4 w-4" />
                                            {t("Télécharger")}
                                        </a>
                                    </Button>
                                )}
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
        </PatientLayout>
    );
}
