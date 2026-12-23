import { Head, useForm } from "@inertiajs/react";
import { Lock, MessageSquare, Send } from "lucide-react";
import type { FormEvent } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { PatientLayout } from "@/layouts/PatientLayout";
import { useTranslation } from "@/lib/i18n";

interface MessageRow {
    id: number;
    body: string;
    sender_name: string;
    is_mine: boolean;
    read_at: string | null;
    created_at: string | null;
}

interface PatientMessagesProps {
    cardiologistName: string;
    messages: MessageRow[];
    unreadNotificationsCount: number;
}

export default function PatientMessagesIndex({
    cardiologistName,
    messages,
    unreadNotificationsCount,
}: PatientMessagesProps) {
    const { t } = useTranslation();
    const form = useForm({
        body: "",
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        form.post("/patient/messages", {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <PatientLayout unreadNotificationsCount={unreadNotificationsCount}>
            <Head title={t("Messagerie médicale")} />

            <PageHeader
                title="Messagerie sécurisée"
                description={t(
                    "Échangez directement avec {{name}} (hors urgence médicale).",
                    { name: cardiologistName },
                )}
                actions={
                    <Badge variant="secondary" className="gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-[#2563EB]" />
                        {t("Messages chiffrés")}
                    </Badge>
                }
            />

            <Card className="overflow-hidden">
                <CardContent className="flex flex-col gap-4 p-5 sm:p-6">
                    <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center py-12 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
                                    <MessageSquare className="h-6 w-6" />
                                </div>
                                <p className="mt-3 text-base font-semibold text-[#172554]">
                                    {t("Aucun message pour le moment")}
                                </p>
                                <p className="mt-1 max-w-md text-sm text-[#64748B]">
                                    {t(
                                        "Posez une question non urgente à votre cardiologue sur votre programme ou vos exercices.",
                                    )}
                                </p>
                            </div>
                        ) : (
                            messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex flex-col ${msg.is_mine ? "items-end" : "items-start"}`}
                                >
                                    <div
                                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
                                            msg.is_mine
                                                ? "cr-gradient-hero text-white"
                                                : "border border-slate-200 bg-[#F8FAFC] text-[#172554]"
                                        }`}
                                    >
                                        <p className="whitespace-pre-line">
                                            {msg.body}
                                        </p>
                                    </div>
                                    <p className="mt-1 px-1 text-[11px] text-[#64748B]">
                                        {msg.sender_name} • {msg.created_at}
                                        {msg.is_mine && msg.read_at
                                            ? " • Lu"
                                            : ""}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-3 border-t border-slate-100 pt-4"
                    >
                        <Textarea
                            required
                            value={form.data.body}
                            onChange={(e) =>
                                form.setData("body", e.target.value)
                            }
                            placeholder={t(
                                "Écrivez votre message à votre cardiologue...",
                            )}
                            className="min-h-[88px]"
                        />
                        {form.errors.body && (
                            <p className="text-xs text-[#DC2626]">
                                {form.errors.body}
                            </p>
                        )}
                        <div className="flex justify-end">
                            <Button
                                type="submit"
                                size="lg"
                                disabled={form.processing}
                            >
                                <Send className="h-4 w-4" />
                                {form.processing
                                    ? t("Envoi...")
                                    : t("Envoyer le message")}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </PatientLayout>
    );
}
