/**
 * Offline-First Cache Service
 * Stores critical advisory data locally so the app works in dead zones.
 * Syncs when signal returns.
 */

const CACHE_PREFIX = 'agripulse_'
const CACHE_TTL = 30 * 60 * 1000 // 30 minutes

/**
 * Save data to local storage with timestamp
 */
export function cacheData(key, data) {
    try {
        const entry = {
            data,
            timestamp: Date.now(),
            synced: navigator.onLine,
        }
        localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry))
    } catch (e) {
        console.warn('[Cache] Storage full or unavailable:', e)
    }
}

/**
 * Get cached data. Returns null if expired or missing.
 * @param {string} key
 * @param {number} maxAge - Max age in ms (default 30 min)
 */
export function getCachedData(key, maxAge = CACHE_TTL) {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX + key)
        if (!raw) return null

        const entry = JSON.parse(raw)
        if (Date.now() - entry.timestamp > maxAge) return null

        return entry.data
    } catch {
        return null
    }
}

/**
 * Get last synced timestamp for a key
 */
export function getLastSynced(key) {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX + key)
        if (!raw) return null
        const entry = JSON.parse(raw)
        return new Date(entry.timestamp)
    } catch {
        return null
    }
}

/**
 * Fetch with offline fallback — tries network first, falls back to cache
 * @param {string} cacheKey - Key for local cache
 * @param {Function} fetchFn - Async function that fetches data
 * @param {number} maxAge - Max cache age in ms
 */
export async function fetchWithCache(cacheKey, fetchFn, maxAge = CACHE_TTL) {
    // If online, try network first
    if (navigator.onLine) {
        try {
            const data = await fetchFn()
            cacheData(cacheKey, data)
            return { data, source: 'network', synced: new Date() }
        } catch {
            // Network failed, try cache
        }
    }

    // Offline or network failed — try cache
    const cached = getCachedData(cacheKey, maxAge * 10) // More lenient when offline
    if (cached) {
        return { data: cached, source: 'cache', synced: getLastSynced(cacheKey) }
    }

    throw new Error('No data available — both network and cache empty')
}

/**
 * Check online status
 */
export function isOnline() {
    return navigator.onLine
}

/**
 * Save user preferences (language, location, etc.)
 */
export function savePreference(key, value) {
    localStorage.setItem(CACHE_PREFIX + 'pref_' + key, JSON.stringify(value))
}

export function getPreference(key, defaultValue = null) {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX + 'pref_' + key)
        return raw ? JSON.parse(raw) : defaultValue
    } catch {
        return defaultValue
    }
}

/**
 * Register for online/offline events
 */
export function onConnectivityChange(callback) {
    window.addEventListener('online', () => callback(true))
    window.addEventListener('offline', () => callback(false))
    return () => {
        window.removeEventListener('online', () => callback(true))
        window.removeEventListener('offline', () => callback(false))
    }
}
