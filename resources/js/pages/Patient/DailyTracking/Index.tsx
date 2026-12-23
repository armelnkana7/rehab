import { Head, router, useForm } from "@inertiajs/react";
import {
    Activity,
    AlertTriangle,
    CheckCircle2,
    Pill,
    Save,
} from "lucide-react";
import type { FormEvent } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PatientLayout } from "@/layouts/PatientLayout";
import { useTranslation } from "@/lib/i18n";

interface DailyTrackingProps {
    todayDate: string;
    medications: Array<{
        id: number;
        medication_name: string;
        dosage: string;
        frequency: string;
        taken_today: boolean;
    }>;
    symptoms: Array<{
        id: number;
        name: string;
        is_critical_by_default: boolean;
    }>;
    recentMetrics: Array<{
        id: number;
        recorded_date: string;
        weight_kg: string | null;
        fatigue_level: number | null;
        dyspnea_level: number | null;
        edema_present: boolean;
        medication_taken: boolean;
        observations: string | null;
        heart_rate_bpm: number | null;
        systolic_bp: number | null;
        diastolic_bp: number | null;
        symptoms: string[];
    }>;
    unreadNotificationsCount: number;
}

export default function DailyTrackingIndex({
    todayDate,
    medications,
    symptoms,
    recentMetrics,
    unreadNotificationsCount,
}: DailyTrackingProps) {
    const { t } = useTranslation();
    const form = useForm({
        recorded_date: todayDate,
        weight_kg: "",
        heart_rate_bpm: "",
        systolic_bp: "",
        diastolic_bp: "",
        oxygen_saturation: "",
        fatigue_level: 3,
        dyspnea_level: 2,
        edema_present: false,
        medication_taken: true,
        observations: "",
        symptom_ids: [] as number[],
        symptom_severity: "moderate",
    });

    const toggleSymptom = (id: number, checked: boolean) => {
        const next = checked
            ? Array.from(new Set([...form.data.symptom_ids, id]))
            : form.data.symptom_ids.filter((item) => item !== id);
        form.setData("symptom_ids", next);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        form.post("/patient/daily-tracking", {
            preserveScroll: true,
            onSuccess: () => form.reset("observations", "symptom_ids"),
        });
    };

    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title={t("Mon suivi quotidien")} />

            <PageHeader
                title="Mon suivi quotidien"
                description="Renseignez chaque jour votre poids, vos constantes, vos traitements et votre ressenti."
            />

            {medications.length > 0 && (
                <Card className="mb-6">
                    <CardHeader className="pb-3">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#2563EB]">
                                <Pill className="h-4 w-4" />
                            </div>
                            <div>
                                <CardTitle>
                                    {t("Mon pilulier du jour")}
                                </CardTitle>
                                <CardDescription>
                                    {t(
                                        "Cochez chaque médicament pris aujourd’hui.",
                                    )}
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {medications.map((med) => (
                                <button
                                    key={med.id}
                                    type="button"
                                    onClick={() =>
                                        router.post(
                                            `/patient/medications/${med.id}/toggle`,
                                            { date: todayDate },
                                            { preserveScroll: true },
                                        )
                                    }
                                    className={`flex min-h-[72px] cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                                        med.taken_today
                                            ? "border-green-300 bg-green-50/70 text-green-950"
                                            : "border-slate-200 bg-white hover:border-[#60A5FA]"
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold">
                                            {med.medication_name} {med.dosage}
                                        </p>
                                        <p className="truncate text-xs text-[#64748B]">
                                            {med.frequency}
                                        </p>
                                    </div>
                                    <CheckCircle2
                                        className={`h-5 w-5 shrink-0 ${
                                            med.taken_today
                                                ? "text-[#16A34A]"
                                                : "text-slate-300"
                                        }`}
                                    />
                                </button>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-[#2563EB]" />
                            <CardTitle>{t("Mesures du jour")}</CardTitle>
                        </div>
                        <CardDescription>
                            {t(
                                "En cas de variation importante, votre cardiologue est automatiquement alerté.",
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-date">{t("Date")}</Label>
                                    <Input
                                        id="m-date"
                                        type="date"
                                        required
                                        value={form.data.recorded_date}
                                        onChange={(e) =>
                                            form.setData(
                                                "recorded_date",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-weight">
                                        {t("Poids du matin (kg)")}
                                    </Label>
                                    <Input
                                        id="m-weight"
                                        type="number"
                                        step="0.1"
                                        placeholder={t("Ex : 78.4")}
                                        value={form.data.weight_kg}
                                        onChange={(e) =>
                                            form.setData(
                                                "weight_kg",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-hr">
                                        {t("Pouls au repos (bpm)")}
                                    </Label>
                                    <Input
                                        id="m-hr"
                                        type="number"
                                        placeholder={t("Ex : 68")}
                                        value={form.data.heart_rate_bpm}
                                        onChange={(e) =>
                                            form.setData(
                                                "heart_rate_bpm",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-sys">
                                        {t("Tension systolique (mmHg)")}
                                    </Label>
                                    <Input
                                        id="m-sys"
                                        type="number"
                                        placeholder={t("Ex : 122")}
                                        value={form.data.systolic_bp}
                                        onChange={(e) =>
                                            form.setData(
                                                "systolic_bp",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-dia">
                                        {t("Tension diastolique (mmHg)")}
                                    </Label>
                                    <Input
                                        id="m-dia"
                                        type="number"
                                        placeholder={t("Ex : 75")}
                                        value={form.data.diastolic_bp}
                                        onChange={(e) =>
                                            form.setData(
                                                "diastolic_bp",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="rounded-xl border border-slate-200 p-4">
                                    <div className="flex justify-between text-sm font-medium text-[#172554]">
                                        <Label htmlFor="m-fatigue">
                                            {t("Niveau de fatigue")}
                                        </Label>
                                        <span className="text-[#2563EB]">
                                            {form.data.fatigue_level} / 10
                                        </span>
                                    </div>
                                    <input
                                        id="m-fatigue"
                                        type="range"
                                        min={0}
                                        max={10}
                                        value={form.data.fatigue_level}
                                        onChange={(e) =>
                                            form.setData(
                                                "fatigue_level",
                                                Number(e.target.value),
                                            )
                                        }
                                        className="mt-3 w-full accent-[#2563EB]"
                                    />
                                </div>
                                <div className="rounded-xl border border-slate-200 p-4">
                                    <div className="flex justify-between text-sm font-medium text-[#172554]">
                                        <Label htmlFor="m-dyspnea">
                                            {t("Essoufflement")}
                                        </Label>
                                        <span className="text-[#2563EB]">
                                            {form.data.dyspnea_level} / 10
                                        </span>
                                    </div>
                                    <input
                                        id="m-dyspnea"
                                        type="range"
                                        min={0}
                                        max={10}
                                        value={form.data.dyspnea_level}
                                        onChange={(e) =>
                                            form.setData(
                                                "dyspnea_level",
                                                Number(e.target.value),
                                            )
                                        }
                                        className="mt-3 w-full accent-[#2563EB]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm">
                                    <span className="font-medium text-[#172554]">
                                        {t("Traitement pris aujourd’hui")}
                                    </span>
                                    <Switch
                                        checked={form.data.medication_taken}
                                        onCheckedChange={(v) =>
                                            form.setData("medication_taken", v)
                                        }
                                    />
                                </label>
                                <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-sm">
                                    <span className="font-medium text-[#172554]">
                                        {t("Gonflement des chevilles")}
                                    </span>
                                    <Switch
                                        checked={form.data.edema_present}
                                        onCheckedChange={(v) =>
                                            form.setData("edema_present", v)
                                        }
                                    />
                                </label>
                            </div>

                            <div className="space-y-2.5">
                                <Label>
                                    {t(
                                        "Symptômes éventuels ressentis aujourd’hui",
                                    )}
                                </Label>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {symptoms.map((symptom) => (
                                        <label
                                            key={symptom.id}
                                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm transition ${
                                                form.data.symptom_ids.includes(
                                                    symptom.id,
                                                )
                                                    ? symptom.is_critical_by_default
                                                        ? "border-[#DC2626] bg-red-50 text-red-900"
                                                        : "border-[#2563EB] bg-[#EFF6FF] text-[#123D73]"
                                                    : "border-slate-200 bg-white hover:bg-slate-50"
                                            }`}
                                        >
                                            <Checkbox
                                                checked={form.data.symptom_ids.includes(
                                                    symptom.id,
                                                )}
                                                onCheckedChange={(c) =>
                                                    toggleSymptom(
                                                        symptom.id,
                                                        c === true,
                                                    )
                                                }
                                            />
                                            <span className="flex-1">
                                                {symptom.name}
                                            </span>
                                            {symptom.is_critical_by_default && (
                                                <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                                            )}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="m-obs">
                                    {t("Observations personnelles (optionnel)")}
                                </Label>
                                <Textarea
                                    id="m-obs"
                                    value={form.data.observations}
                                    onChange={(e) =>
                                        form.setData(
                                            "observations",
                                            e.target.value,
                                        )
                                    }
                                    placeholder={t(
                                        "Sommeil, appétit, ressenti général...",
                                    )}
                                />
                            </div>

                            <Button
                                type="submit"
                                size="lg"
                                className="w-full sm:w-auto"
                                disabled={form.processing}
                            >
                                <Save className="h-5 w-5" />
                                {form.processing
                                    ? t("Enregistrement...")
                                    : t("Enregistrer mes mesures")}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t("Historique récent")}</CardTitle>
                        <CardDescription>
                            {t("Vos 14 derniers relevés")}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="divide-y divide-slate-100">
                        {recentMetrics.length === 0 ? (
                            <p className="py-6 text-center text-sm text-[#64748B]">
                                {t("Aucun relevé enregistré.")}
                            </p>
                        ) : (
                            recentMetrics.map((m) => (
                                <div
                                    key={m.id}
                                    className="space-y-1 py-3 text-sm"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-[#172554]">
                                            {m.recorded_date}
                                        </span>
                                        <span className="font-semibold text-[#2563EB]">
                                            {m.weight_kg
                                                ? `${m.weight_kg} kg`
                                                : "—"}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#64748B]">
                                        {m.systolic_bp
                                            ? `${t("TA")} ${m.systolic_bp}/${m.diastolic_bp} • `
                                            : ""}
                                        {m.heart_rate_bpm
                                            ? `${t("FC")} ${m.heart_rate_bpm} bpm • `
                                            : ""}
                                        {t("Fatigue {{value}}/10", {
                                            value: m.fatigue_level ?? "—",
                                        })}
                                    </p>
                                    {m.symptoms.length > 0 && (
                                        <div className="flex flex-wrap gap-1 pt-1">
                                            {m.symptoms.map((sym, i) => (
                                                <Badge
                                                    key={i}
                                                    variant="warning"
                                                >
                                                    {sym}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>
        </PatientLayout>
    );
}
