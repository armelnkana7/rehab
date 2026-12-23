import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "../css/app.css";

import { createInertiaApp } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { translateText } from "@/lib/i18n";

const appName = import.meta.env.VITE_APP_NAME || "Cardio Rehab";

createInertiaApp({
    title: (title) =>
        title ? `${translateText(title)} — ${appName}` : appName,
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob<{ default: ComponentType }>("./pages/**/*.tsx"),
        ).then((module) => module.default),
    setup({ el, App, props }) {
        if (!el) {
            return;
        }

        const root = createRoot(el);

        root.render(
            <ThemeProvider>
                <App {...props} />
                <Toaster
                    position="top-right"
                    richColors
                    closeButton
                    toastOptions={{
                        className: "font-sans",
                    }}
                />
            </ThemeProvider>,
        );
    },
    progress: {
        color: "#E11D48",
        showSpinner: false,
    },
});
