const CACHE_NAME = "cardio-rehab-shell-v2";

self.addEventListener("install", (event) => {
    self.skipWaiting();
    event.waitUntil(caches.open(CACHE_NAME));
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_NAME)
                        .map((key) => caches.delete(key)),
                ),
            ),
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    // Ne jamais mettre en cache les données médicales dynamiques (HTML/Inertia/API)
    if (
        event.request.method !== "GET" ||
        !event.request.url.includes("/build/")
    ) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(
            (cached) =>
                cached ||
                fetch(event.request).then((response) => {
                    if (response.ok) {
                        const clone = response.clone();
                        caches
                            .open(CACHE_NAME)
                            .then((cache) => cache.put(event.request, clone));
                    }
                    return response;
                }),
        ),
    );
});
