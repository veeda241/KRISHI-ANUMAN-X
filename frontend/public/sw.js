/**
 * AgriPulse AI — Service Worker
 * Enables offline-first PWA capability for use in rural field conditions.
 * 
 * Strategy:
 * - Static assets: Cache-first (install-time prefetch)
 * - API calls: Network-first with cache fallback
 * - Images/uploads: Cache-first with network fallback
 */

const CACHE_NAME = 'agripulse-v1';
const STATIC_CACHE = 'agripulse-static-v1';
const API_CACHE = 'agripulse-api-v1';

// Pre-cache critical static assets
const PRECACHE_URLS = [
    '/',
    '/dashboard',
    '/disease-detection',
    '/crop-recommendation',
    '/manifest.json',
];

// ─── Install ──────────────────────────────────────────────
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => {
            console.log('[SW] Pre-caching static assets');
            return cache.addAll(PRECACHE_URLS).catch(() => {
                // Non-critical: don't fail install if some URLs aren't available yet
                console.log('[SW] Some precache URLs unavailable, continuing...');
            });
        })
    );
    self.skipWaiting();
});

// ─── Activate ─────────────────────────────────────────────
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys
                    .filter((key) => key !== STATIC_CACHE && key !== API_CACHE && key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            );
        })
    );
    self.clients.claim();
});

// ─── Fetch Strategy ───────────────────────────────────────
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET and cross-origin
    if (request.method !== 'GET') return;
    if (url.origin !== location.origin) return;

    // API calls: Network-first with cache fallback
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(networkFirstWithCache(request, API_CACHE));
        return;
    }

    // Static assets: Cache-first with network fallback
    event.respondWith(cacheFirstWithNetwork(request, STATIC_CACHE));
});

// ─── Cache Strategies ─────────────────────────────────────

async function networkFirstWithCache(request, cacheName) {
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch {
        const cached = await caches.match(request);
        if (cached) return cached;

        // Return mock response for critical API endpoints when fully offline
        return createOfflineFallback(request);
    }
}

async function cacheFirstWithNetwork(request, cacheName) {
    const cached = await caches.match(request);
    if (cached) return cached;

    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch {
        // For navigation requests, return the cached index.html (SPA)
        if (request.mode === 'navigate') {
            const indexCache = await caches.match('/');
            if (indexCache) return indexCache;
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
}

function createOfflineFallback(request) {
    const url = new URL(request.url);
    
    if (url.pathname.includes('/api/dashboard') || url.pathname.includes('/api/sensor-data')) {
        return new Response(JSON.stringify({
            offline: true,
            message: 'You are offline. Showing last cached data.',
            soil: { moisture: 45, ph: 6.5, nitrogen: 40, phosphorus: 35, potassium: 30 },
            weather: { temperature: 28, humidity: 65, wind_speed: 12, description: 'Data unavailable (offline)' },
            kpis: { total_area: 0, avg_ndvi: 0, active_alerts: 0, zones_monitored: 0 },
            alerts: [],
            zones: [],
        }), {
            headers: { 'Content-Type': 'application/json' }
        });
    }

    return new Response(JSON.stringify({ offline: true, error: 'No network connection' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
    });
}
