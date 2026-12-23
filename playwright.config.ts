import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./tests/e2e",
    fullyParallel: false,
    workers: 1,
    reporter: "list",
    use: {
        baseURL: "http://127.0.0.1:8000",
        trace: "retain-on-failure",
    },
    webServer: {
        command: "php artisan serve --host 127.0.0.1 --port 8000",
        url: "http://127.0.0.1:8000",
        reuseExistingServer: true,
        timeout: 120_000,
    },
});
