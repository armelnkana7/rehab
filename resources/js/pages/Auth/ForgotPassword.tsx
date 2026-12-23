import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/layouts/AuthLayout";
import { useTranslation } from "@/lib/i18n";

export default function ForgotPassword({ status }: { status?: string | null }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm({
        email: "",
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post("/forgot-password");
    };

    return (
        <AuthLayout
            title="Mot de passe oublié"
            subtitle="Indiquez votre adresse e-mail pour recevoir un lien de réinitialisation sécurisé."
        >
            <Head title={t("Mot de passe oublié")} />

            {status && (
                <Alert variant="success" className="mb-5">
                    <AlertDescription>{status}</AlertDescription>
                </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                    <Label htmlFor="email">{t("Adresse e-mail")}</Label>
                    <Input
                        id="email"
                        type="email"
                        required
                        value={data.email}
                        onChange={(e) => setData("email", e.target.value)}
                        placeholder={t("nom@exemple.fr")}
                    />
                    {errors.email && (
                        <p className="text-xs text-[#DC2626]">{errors.email}</p>
                    )}
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing
                        ? t("Envoi en cours...")
                        : t("Envoyer le lien de réinitialisation")}
                </Button>

                <p className="text-center text-sm text-[#64748B]">
                    <Link
                        href="/login"
                        className="font-medium text-[#2563EB] hover:underline"
                    >
                        {t("Retour à la connexion")}
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
