import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("switches the welcome page to English", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "en", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en", {
        timeout: 15_000,
    });

    await expect(
        page.getByRole("heading", {
            name: "Guided and secure cardiovascular rehabilitation at home.",
        }),
    ).toBeVisible();
    await expect(page).toHaveTitle(
        "Home-based cardiovascular rehabilitation — Cardio Rehab",
    );
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("persists dark mode after a reload", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Activer le mode sombre" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.reload();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(
        page.getByRole("button", { name: "Activer le mode clair" }),
    ).toHaveAttribute("aria-pressed", "true");
});

test("has no detectable accessibility violations on the welcome page", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

    expect(results.violations).toEqual([]);
});

test("has no detectable accessibility violations in dark mode", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Activer le mode sombre" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

    expect(results.violations).toEqual([]);
});

test("serves the PWA manifest and all declared icons", async ({ request }) => {
    const response = await request.get("/manifest.webmanifest");
    expect(response.ok()).toBeTruthy();

    const manifest = await response.json();
    expect(manifest.display).toBe("standalone");
    expect(
        manifest.icons.some(
            (icon: { sizes: string }) => icon.sizes === "192x192",
        ),
    ).toBe(true);
    expect(
        manifest.icons.some(
            (icon: { sizes: string }) => icon.sizes === "512x512",
        ),
    ).toBe(true);
    expect(
        manifest.icons.some(
            (icon: { purpose: string }) => icon.purpose === "maskable",
        ),
    ).toBe(true);

    for (const icon of manifest.icons) {
        const iconResponse = await request.get(icon.src);
        expect(iconResponse.ok()).toBeTruthy();
    }
});
