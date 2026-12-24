import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, LogIn } from "lucide-react";
import { AuthLayout } from "@/layouts/AuthLayout";
import { useTranslation } from "@/lib/i18n";

interface HttpStatusProps {
    status: number;
    authenticated: boolean;
}

const errorMessages: Record<number, { title: string; message: string }> = {
    403: {
        title: "Accès refusé",
        message:
            "Votre compte ne dispose pas des droits nécessaires pour consulter cette page.",
    },
    404: {
        title: "Page introuvable",
        message: "Cette page n’existe pas ou n’est plus disponible.",
    },
    419: {
        title: "Session expirée",
        message: "Votre session a expiré. Revenez à l’accueil puis réessayez.",
    },
    429: {
        title: "Trop de tentatives",
        message: "Veuillez patienter quelques instants avant de réessayer.",
    },
    500: {
        title: "Une erreur est survenue",
        message: "Le service a rencontré un problème. Réessayez plus tard.",
    },
    503: {
        title: "Service momentanément indisponible",
        message:
            "Le service est temporairement indisponible. Réessayez dans quelques instants.",
    },
};

export default function HttpStatus({ status, authenticated }: HttpStatusProps) {
    const { t } = useTranslation();
    const error = errorMessages[status] ?? errorMessages[500];

    return (
        <AuthLayout title={error.title} subtitle={error.message}>
            <Head title={`${status} — ${t(error.title)}`} />

            <p className="text-center text-5xl font-semibold text-[#123D73]">
                {status}
            </p>

            <div className="mt-6 flex flex-col gap-3">
                <Link
                    href="/"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#123D73] px-4 py-2 text-sm font-medium text-white hover:bg-[#0D315D]"
                >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    {t("Retour à l’accueil")}
                </Link>
                {!authenticated && (
                    <Link
                        href="/login"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-input px-4 py-2 text-sm font-medium text-[#123D73] hover:bg-[#F8FAFC]"
                    >
                        <LogIn aria-hidden="true" className="h-4 w-4" />
                        {t("Se connecter")}
                    </Link>
                )}
            </div>
        </AuthLayout>
    );
}
