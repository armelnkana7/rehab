import { Head, Link, useForm } from "@inertiajs/react";
import { Lock, Mail } from "lucide-react";
import type { FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/layouts/AuthLayout";
import { useTranslation } from "@/lib/i18n";

interface LoginProps {
    canResetPassword: boolean;
    canRegister: boolean;
    status?: string | null;
}

export default function Login({
    canResetPassword,
    canRegister,
    status,
}: LoginProps) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post("/login", {
            onFinish: () => reset("password"),
        });
    };

    return (
        <AuthLayout
            title="Connexion à votre espace"
            subtitle="Accédez en toute sécurité à votre suivi de réadaptation cardiaque."
        >
            <Head title={t("Connexion")} />

            {status && (
                <Alert variant="success" className="mb-5">
                    <AlertDescription>{status}</AlertDescription>
                </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                    <Label htmlFor="email">
                        {t("E-mail, nom d’utilisateur ou téléphone")}
                    </Label>
                    <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <Input
                            id="email"
                            type="text"
                            autoComplete="username"
                            required
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            placeholder={t(
                                "s.kamga, patient@cardiorehab.cm ou +237 690 34 56 78",
                            )}
                            className="pl-10"
                        />
                    </div>
                    {errors.email && (
                        <p className="text-xs text-[#DC2626]">{errors.email}</p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password">{t("Mot de passe")}</Label>
                        {canResetPassword && (
                            <Link
                                href="/forgot-password"
                                className="text-xs font-medium text-[#2563EB] hover:underline"
                            >
                                {t("Mot de passe oublié ?")}
                            </Link>
                        )}
                    </div>
                    <div className="relative">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                        <Input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={data.password}
                            onChange={(e) =>
                                setData("password", e.target.value)
                            }
                            placeholder="••••••••"
                            className="pl-10"
                        />
                    </div>
                    {errors.password && (
                        <p className="text-xs text-[#DC2626]">
                            {errors.password}
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-2.5">
                    <Checkbox
                        id="remember"
                        checked={data.remember}
                        onCheckedChange={(checked) =>
                            setData("remember", checked === true)
                        }
                    />
                    <Label
                        htmlFor="remember"
                        className="cursor-pointer font-normal text-[#64748B]"
                    >
                        {t("Rester connecté sur cet appareil")}
                    </Label>
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing
                        ? t("Connexion en cours...")
                        : t("Se connecter")}
                </Button>
            </form>

            {canRegister && (
                <p className="mt-6 text-center text-sm text-[#64748B]">
                    {t("Nouveau patient ?")}{" "}
                    <Link
                        href="/register"
                        className="font-medium text-[#2563EB] hover:underline"
                    >
                        {t("Créer un compte")}
                    </Link>
                </p>
            )}
        </AuthLayout>
    );
}
