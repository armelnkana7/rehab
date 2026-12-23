import { Head, router, useForm } from "@inertiajs/react";
import { MailCheck } from "lucide-react";
import type { FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/layouts/AuthLayout";
import { useTranslation } from "@/lib/i18n";

export default function VerifyEmail({ status }: { status?: string | null }) {
    const { t } = useTranslation();
    const { post, processing } = useForm({});

    const handleResend = (event: FormEvent) => {
        event.preventDefault();
        post("/email/verification-notification");
    };

    return (
        <AuthLayout
            title="Vérifiez votre adresse e-mail"
            subtitle="Cliquez sur le lien que nous venons de vous envoyer pour activer votre accès sécurisé."
        >
            <Head title={t("Vérification e-mail")} />

            <div className="space-y-5">
                {status === "verification-link-sent" && (
                    <Alert variant="success">
                        <MailCheck className="h-4 w-4" />
                        <AlertDescription>
                            {t(
                                "Un nouveau lien de vérification vient d’être envoyé à votre adresse e-mail.",
                            )}
                        </AlertDescription>
                    </Alert>
                )}

                <form onSubmit={handleResend}>
                    <Button
                        type="submit"
                        size="lg"
                        className="w-full"
                        disabled={processing}
                    >
                        {processing
                            ? t("Envoi en cours...")
                            : t("Renvoyer l’e-mail de vérification")}
                    </Button>
                </form>

                <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => router.post("/logout")}
                >
                    {t("Se déconnecter")}
                </Button>
            </div>
        </AuthLayout>
    );
}
