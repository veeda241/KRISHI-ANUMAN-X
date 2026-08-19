/**
 * API Service - Connects the React frontend to the FastAPI backend
 * All endpoints proxy through Vite dev server to http://localhost:5000
 */

const API_BASE = '/api';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
    try {
        const res = await fetch(`${API_BASE}${endpoint}`, {
            headers: { 'Content-Type': 'application/json', ...options.headers },
            ...options,
        });
        if (!res.ok) {
            throw new Error(`API Error: ${res.status} ${res.statusText}`);
        }
        return await res.json();
    } catch (err) {
        console.error(`[API] ${endpoint}:`, err);
        throw err;
    }
}

// ─── Dashboard ────────────────────────────────────────────
/** Get consolidated dashboard data (soil, weather, crop, alerts, zones, kpis) */
export async function getDashboardData() {
    return fetchAPI('/dashboard');
}

// ─── Sensor Data ──────────────────────────────────────────
/** Get real-time sensor readings (soil, weather, crop) */
export async function getSensorData() {
    return fetchAPI('/sensor-data');
}

/** Get historical sensor data for charts */
export async function getHistoricalData(hours = 24) {
    return fetchAPI(`/historical-data?hours=${hours}`);
}

// ─── Alerts ───────────────────────────────────────────────
/** Get current alerts list */
export async function getAlerts() {
    return fetchAPI('/alerts');
}

// ─── Field Data ───────────────────────────────────────────
/** Get field zone metadata */
export async function getFieldZones() {
    return fetchAPI('/field-zones');
}

/** Get vegetation indices analysis per zone */
export async function getFieldAnalysis() {
    return fetchAPI('/field-analysis');
}

// ─── AI Analysis ──────────────────────────────────────────
/** Upload an image for disease detection */
export async function analyzeDiseaseImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`${API_BASE}/upload-image`, {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) throw new Error(`Upload Error: ${res.status}`);
    return res.json();
}

/** Upload an image for pest classification */
export async function analyzePestImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`${API_BASE}/pest-analyze`, {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) throw new Error(`Upload Error: ${res.status}`);
    return res.json();
}

// ─── Advisory ─────────────────────────────────────────────
/** Get smart farmer advisory (optionally with real weather via lat/lon) */
export async function getAdvisory(lat, lon) {
    const params = lat && lon ? `?lat=${lat}&lon=${lon}` : '';
    return fetchAPI(`/advisory${params}`);
}

/** Get seasonal calendar for a specific month */
export async function getSeasonalCalendar(month) {
    return fetchAPI(`/seasonal-calendar?month=${month}`);
}

/** Get crop recommendation based on soil and weather */
export async function getCropRecommendation(n, p, k, temp, humidity, ph, rainfall) {
    return fetchAPI(`/recommend-crop?n=${n}&p=${p}&k=${k}&temp=${temp}&humidity=${humidity}&ph=${ph}&rainfall=${rainfall}`);
}

export async function getRisk() {
    return fetchAPI('/risk');
}

export async function runSimulation(payload) {
    return fetchAPI('/simulation', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function getOptimization(zoneId) {
    const params = zoneId ? `?zone_id=${zoneId}` : '';
    return fetchAPI(`/optimization${params}`);
}

export async function reconstructSpectrum(payload = {}) {
    return fetchAPI('/spectral/reconstruct', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function getModels() {
    return fetchAPI('/models');
}

export async function getLastPipelineRun() {
    return fetchAPI('/pipeline/last');
}

/** Run full KRISHI-ANUMAN-X pipeline. Pass File for RGB or omit for simulated MSI. */
export async function runPipeline({ file, method = 'hscnn_plus', zoneId, query, featurePath } = {}) {
    const formData = new FormData();
    formData.append('method', method);
    if (zoneId) formData.append('zone_id', zoneId);
    if (query) formData.append('query', query);
    if (featurePath) formData.append('feature_path', featurePath);
    else if (file) formData.append('feature_path', 'rgb_visible');
    else formData.append('feature_path', 'msi_nir');
    if (file) formData.append('image', file);

    const res = await fetch(`${API_BASE}/pipeline/run`, {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) throw new Error(`Pipeline Error: ${res.status}`);
    const data = await res.json();
    try {
        sessionStorage.setItem('krishi_pipeline_run', JSON.stringify(data));
    } catch { /* quota */ }
    return data;
}

export function getCachedPipelineRun() {
    try {
        const raw = sessionStorage.getItem('krishi_pipeline_run');
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}
