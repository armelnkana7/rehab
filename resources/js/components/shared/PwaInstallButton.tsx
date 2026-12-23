import { useEffect, useState } from "react";
import { Download, Plus, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useTranslation } from "@/lib/i18n";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface InstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{
        outcome: "accepted" | "dismissed";
        platform: string;
    }>;
}

export function PwaInstallButton({ className }: { className?: string }) {
    const { t } = useTranslation();
    const [installPrompt, setInstallPrompt] =
        useState<InstallPromptEvent | null>(null);
    const [isIOS, setIsIOS] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);
    const [instructionsOpen, setInstructionsOpen] = useState(false);

    useEffect(() => {
        const navigatorWithStandalone = window.navigator as Navigator & {
            standalone?: boolean;
        };
        const standaloneQuery = window.matchMedia("(display-mode: standalone)");
        const updateInstalled = () =>
            setIsInstalled(
                standaloneQuery.matches ||
                    navigatorWithStandalone.standalone === true,
            );
        const handleBeforeInstall = (event: Event) => {
            event.preventDefault();
            setInstallPrompt(event as InstallPromptEvent);
        };
        const handleInstalled = () => {
            setIsInstalled(true);
            setInstallPrompt(null);
        };

        setIsIOS(
            /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
                (window.navigator.platform === "MacIntel" &&
                    window.navigator.maxTouchPoints > 1),
        );
        updateInstalled();
        standaloneQuery.addEventListener("change", updateInstalled);
        window.addEventListener("beforeinstallprompt", handleBeforeInstall);
        window.addEventListener("appinstalled", handleInstalled);

        return () => {
            standaloneQuery.removeEventListener("change", updateInstalled);
            window.removeEventListener(
                "beforeinstallprompt",
                handleBeforeInstall,
            );
            window.removeEventListener("appinstalled", handleInstalled);
        };
    }, []);

    const handleInstall = async () => {
        if (isIOS) {
            setInstructionsOpen(true);
            return;
        }

        if (!installPrompt) {
            return;
        }

        try {
            await installPrompt.prompt();
            const choice = await installPrompt.userChoice;
            if (choice.outcome === "accepted") {
                setIsInstalled(true);
            }
        } catch {
            toast.error(
                t(
                    "L’installation n’a pas pu démarrer. Utilisez le menu de votre navigateur.",
                ),
            );
        } finally {
            setInstallPrompt(null);
        }
    };

    if (isInstalled || (!isIOS && !installPrompt)) {
        return null;
    }

    return (
        <>
            <Button
                type="button"
                size="sm"
                variant="outline"
                className={cn("shrink-0", className)}
                aria-label={t("Installer l’application")}
                title={t("Installer l’application")}
                onClick={handleInstall}
            >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">{t("Installer")}</span>
            </Button>

            <Dialog open={instructionsOpen} onOpenChange={setInstructionsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t("Installer l’application")}
                        </DialogTitle>
                        <DialogDescription>
                            {t(
                                "Pour installer l’application sur votre iPhone ou iPad :",
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <ol className="space-y-3 text-sm text-[#334155]">
                        <li className="flex items-center gap-3">
                            <Share2 className="h-4 w-4 shrink-0 text-[#0284C7]" />
                            {t("Touchez Partager dans Safari.")}
                        </li>
                        <li className="flex items-center gap-3">
                            <Plus className="h-4 w-4 shrink-0 text-[#0284C7]" />
                            {t(
                                "Sélectionnez « Sur l’écran d’accueil », puis Ajouter.",
                            )}
                        </li>
                    </ol>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setInstructionsOpen(false)}
                        >
                            {t("Fermer")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
