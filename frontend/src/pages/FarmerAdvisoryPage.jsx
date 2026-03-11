import { useState, useEffect, useCallback } from 'react'
import { getAdvisory, getSeasonalCalendar } from '../services/api'
import { LANGUAGES, speakAdvisory, stopSpeaking, isSpeaking, t, speakText } from '../services/voice'
import { fetchWithCache, savePreference, getPreference, isOnline } from '../services/offline'

// Severity color map — Traffic Light System
const SEVERITY = {
    critical: { bg: 'bg-red-600', text: 'text-white', border: 'border-red-700', label: '🔴 URGENT', cardBg: 'bg-red-50 dark:bg-red-950/30', ring: 'ring-red-400' },
    warning: { bg: 'bg-amber-500', text: 'text-white', border: 'border-amber-600', label: '🟡 MONITOR', cardBg: 'bg-amber-50 dark:bg-amber-950/30', ring: 'ring-amber-400' },
    info: { bg: 'bg-blue-500', text: 'text-white', border: 'border-blue-600', label: '🔵 INFO', cardBg: 'bg-blue-50 dark:bg-blue-950/30', ring: 'ring-blue-400' },
    success: { bg: 'bg-green-600', text: 'text-white', border: 'border-green-700', label: '🟢 SAFE', cardBg: 'bg-green-50 dark:bg-green-950/30', ring: 'ring-green-400' },
}

// Literal icon mapping — realistic imagery instead of abstract symbols
const CATEGORY_ICONS = {
    'Heat Emergency': '🔥', 'Heat Stress': '☀️', 'Frost Risk': '❄️', 'Cold Stress': '🥶',
    'Wind Damage Risk': '🌪️', 'Spray Window': '💧', 'Disease Risk': '🦠',
    'Waterlogging Risk': '🌊', 'Drought Stress': '🏜️', 'Over-Irrigation': '💦',
    'Soil Acidity': '⚗️', 'Soil Alkalinity': '⚗️', 'Nitrogen Deficiency': '🌿',
    'Crop Failure Risk': '🥀', 'Water Stress': '🌾', 'All Clear': '✅',
}

export default function FarmerAdvisoryPage() {
    const [data, setData] = useState(null)
    const [seasonal, setSeasonal] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [lang, setLang] = useState(() => getPreference('lang', 'en'))
    const [speaking, setSpeaking] = useState(false)
    const [online, setOnline] = useState(isOnline())
    const [dataSource, setDataSource] = useState('network')
    const [lastSynced, setLastSynced] = useState(null)
    const [showLangPicker, setShowLangPicker] = useState(false)

    // Monitor online status
    useEffect(() => {
        const handleOnline = () => setOnline(true)
        const handleOffline = () => setOnline(false)
        window.addEventListener('online', handleOnline)
        window.addEventListener('offline', handleOffline)
        return () => {
            window.removeEventListener('online', handleOnline)
            window.removeEventListener('offline', handleOffline)
        }
    }, [])

    // Polling for speaking state
    useEffect(() => {
        const interval = setInterval(() => setSpeaking(isSpeaking()), 500)
        return () => { clearInterval(interval); stopSpeaking() }
    }, [])

    const fetchData = useCallback(async () => {
        try {
            const result = await fetchWithCache('advisory', () => getAdvisory())
            setData(result.data)
            setDataSource(result.source)
            setLastSynced(result.synced)
            setError(null)

            // Also fetch seasonal calendar
            try {
                const cal = await fetchWithCache('seasonal', () => getSeasonalCalendar(new Date().getMonth() + 1))
                setSeasonal(cal.data)
            } catch { /* ok */ }
        } catch (err) {
            setError('Cannot connect and no cached data available.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 15000)
        return () => clearInterval(interval)
    }, [fetchData])

    const changeLang = (code) => {
        setLang(code)
        savePreference('lang', code)
        setShowLangPicker(false)
    }

    const handleSpeak = (advisory) => {
        if (speaking) { stopSpeaking(); return }
        speakAdvisory(advisory, lang)
    }

    const handleSpeakAll = () => {
        if (speaking) { stopSpeaking(); return }
        if (!data?.advisories?.length) return
        const allText = data.advisories.map(a => `${a.title}. ${a.problem}`).join('. Next alert. ')
        speakText(allText, lang)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-500 text-lg font-medium">Loading advisory...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full p-4">
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-8 max-w-md text-center">
                    <div className="text-6xl mb-4">📡</div>
                    <h3 className="text-xl font-bold text-amber-800 mb-2">No Connection</h3>
                    <p className="text-amber-700 mb-4">{error}</p>
                    <button onClick={() => { setLoading(true); fetchData() }}
                        className="min-h-[48px] min-w-[200px] bg-amber-500 text-white px-6 py-3 rounded-xl text-lg font-bold active:scale-95 transition-transform">
                        Retry
                    </button>
                </div>
            </div>
        )
    }

    const advisories = data?.advisories || []
    const soil = data?.soil || {}
    const weather = data?.weather || {}
    const crop = data?.crop || {}

    return (
        <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-slate-50 dark:bg-slate-950 relative">

            {/* ── TOP BAR ── */}
            <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🌾</span>
                        <div>
                            <h1 className="text-lg font-black text-slate-900 dark:text-white">{t('advisory_title', lang)}</h1>
                            <div className="flex items-center gap-2 text-[10px]">
                                <span className={`w-2 h-2 rounded-full ${online ? 'bg-green-500' : 'bg-red-500'}`} />
                                <span className="text-slate-500">{online ? 'Live' : t('offline_mode', lang)}</span>
                                {dataSource === 'cache' && lastSynced && (
                                    <span className="text-slate-400">• {t('last_synced', lang)}: {new Date(lastSynced).toLocaleTimeString()}</span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Voice: Read All button */}
                        <button onClick={handleSpeakAll}
                            className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-all ${speaking ? 'bg-red-500 text-white animate-pulse' : 'bg-primary/10 text-primary hover:bg-primary/20'
                                }`}>
                            <span className="material-symbols-outlined text-xl">{speaking ? 'stop' : 'volume_up'}</span>
                        </button>
                        {/* Language Picker */}
                        <button onClick={() => setShowLangPicker(!showLangPicker)}
                            className="min-h-[44px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold flex items-center gap-1">
                            {LANGUAGES.find(l => l.code === lang)?.flag} {lang.toUpperCase()}
                        </button>
                    </div>
                </div>

                {/* Language Dropdown */}
                {showLangPicker && (
                    <div className="absolute right-4 top-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-30 py-2 w-56 max-h-80 overflow-y-auto">
                        {LANGUAGES.map(l => (
                            <button key={l.code} onClick={() => changeLang(l.code)}
                                className={`w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700 min-h-[44px] ${lang === l.code ? 'bg-primary/10 font-bold' : ''}`}>
                                <span className="text-lg">{l.flag}</span>
                                <span>{l.label}</span>
                                {lang === l.code && <span className="ml-auto text-primary">✓</span>}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* ── QUICK STATUS BAR (agentic) ── */}
            <div className="grid grid-cols-3 gap-2 p-3">
                <div className="bg-white dark:bg-slate-900 rounded-xl p-3 text-center border border-slate-200 dark:border-slate-800">
                    <div className="text-2xl mb-1">{soil.moisture < 30 ? '🏜️' : soil.moisture > 70 ? '💦' : '💧'}</div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{soil.moisture}%</p>
                    <p className="text-[10px] text-slate-400">Soil Water</p>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-3 text-center border border-slate-200 dark:border-slate-800">
                    <div className="text-2xl mb-1">{weather.temperature > 35 ? '🔥' : weather.temperature < 10 ? '🥶' : '🌤️'}</div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{weather.temperature}°C</p>
                    <p className="text-[10px] text-slate-400">Temperature</p>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-3 text-center border border-slate-200 dark:border-slate-800">
                    <div className="text-2xl mb-1">{crop.overall_health === 'Critical' ? '🥀' : crop.overall_health === 'Excellent' ? '🌱' : '🌿'}</div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{crop.overall_health || 'N/A'}</p>
                    <p className="text-[10px] text-slate-400">Crop Health</p>
                </div>
            </div>

            {/* ── ADVISORY CARDS (agentic action-oriented) ── */}
            <div className="flex-1 overflow-y-auto px-3 custom-scrollbar space-y-3">

                {advisories.map((adv, i) => {
                    const sev = SEVERITY[adv.severity] || SEVERITY.info
                    const icon = CATEGORY_ICONS[adv.category] || adv.icon || '📋'

                    // Build agentic action prompt
                    let actionPrompt = null
                    if (adv.category === 'Drought Stress' || adv.category === 'Heat Emergency') {
                        actionPrompt = { text: t('start_irrigation', lang), icon: '💧' }
                    } else if (adv.category === 'Nitrogen Deficiency') {
                        actionPrompt = { text: t('apply_fertilizer', lang), icon: '🧪' }
                    } else if (adv.category === 'Spray Window') {
                        actionPrompt = { text: t('spray_pesticide', lang), icon: '🧴' }
                    }

                    return (
                        <div key={i} className={`rounded-2xl overflow-hidden border-2 ${sev.border} ${sev.cardBg} shadow-sm`}>
                            {/* Severity Traffic Light Header */}
                            <div className={`${sev.bg} ${sev.text} px-4 py-2 flex items-center justify-between`}>
                                <span className="text-sm font-black tracking-wider">{sev.label}</span>
                                <span className="text-xs opacity-80">{adv.timing}</span>
                            </div>

                            <div className="p-4">
                                {/* Title with literal icon */}
                                <div className="flex items-start gap-3 mb-3">
                                    <span className="text-4xl">{icon}</span>
                                    <div className="flex-1">
                                        <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">{adv.title}</h3>
                                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{adv.problem}</p>
                                    </div>
                                    {/* Speak this advisory */}
                                    <button onClick={() => handleSpeak(adv)}
                                        className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-sm active:scale-90 transition-transform">
                                        <span className="material-symbols-outlined text-primary">volume_up</span>
                                    </button>
                                </div>

                                {/* Step-by-step solutions (numbered comic-strip style) */}
                                <div className="space-y-2 mb-3">
                                    {adv.solutions.map((sol, j) => (
                                        <div key={j} className="flex items-start gap-3 bg-white dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                                            <div className={`${sev.bg} ${sev.text} w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0`}>
                                                {j + 1}
                                            </div>
                                            <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">{sol}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* AGENTIC ACTION BUTTON — "Field A is dry. Start irrigation now?" */}
                                {actionPrompt && (
                                    <div className="bg-white dark:bg-slate-900 rounded-xl border-2 border-primary p-4 mt-3">
                                        <p className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                                            {actionPrompt.icon} {actionPrompt.text}
                                        </p>
                                        <div className="flex gap-2">
                                            <button className="flex-1 min-h-[52px] bg-primary text-slate-900 rounded-xl text-base font-black active:scale-95 transition-transform shadow-md"
                                                onClick={() => alert('Action logged! Irrigation command sent.')}>
                                                {t('yes_do_it', lang)}
                                            </button>
                                            <button className="min-h-[52px] min-w-[52px] bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-500 text-sm font-bold px-4 active:scale-95 transition-transform">
                                                {t('remind_later', lang)}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}

                {/* ── SEASONAL CALENDAR ── */}
                {seasonal && (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 mt-4">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white mb-1 flex items-center gap-2">
                            📅 {t('seasonal', lang)}
                        </h3>
                        <p className="text-xs text-primary font-bold mb-3">{seasonal.season}</p>
                        <div className="space-y-2">
                            {seasonal.activities.map((activity, i) => (
                                <div key={i} className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                                    <div className="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                                        {i + 1}
                                    </div>
                                    <p className="text-sm text-slate-700 dark:text-slate-300">{activity}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── LIVE CONDITIONS DETAIL ── */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                    <h3 className="text-base font-black text-slate-900 dark:text-white mb-3">📊 Current Readings</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                        {[
                            { label: 'Soil Moisture', value: `${soil.moisture}%`, icon: '💧' },
                            { label: 'Soil pH', value: soil.ph, icon: '⚗️' },
                            { label: 'Nitrogen', value: `${soil.nitrogen} mg/kg`, icon: '🌿' },
                            { label: 'Temperature', value: `${weather.temperature}°C`, icon: '🌡️' },
                            { label: 'Humidity', value: `${weather.humidity}%`, icon: '💦' },
                            { label: 'Wind', value: `${weather.wind_speed} km/h`, icon: '💨' },
                            { label: 'NDVI', value: crop.ndvi, icon: '🛰️' },
                            { label: 'Water Stress', value: crop.water_stress_index, icon: '🌾' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-2.5">
                                <span className="text-lg">{item.icon}</span>
                                <div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">{item.label}</p>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── BOTTOM ACTION BAR (One-Handed Operation — fixed lower third) ── */}
            <div className="bg-white dark:bg-slate-900 border-t-2 border-slate-200 dark:border-slate-800 px-4 py-3 shadow-2xl z-20 mt-auto">
                <div className="grid grid-cols-4 gap-2">
                    <button onClick={handleSpeakAll}
                        className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-bold active:scale-90 transition-transform ${speaking ? 'bg-red-500 text-white' : 'bg-primary/10 text-primary'
                            }`}>
                        <span className="material-symbols-outlined text-xl">{speaking ? 'stop' : 'record_voice_over'}</span>
                        {speaking ? t('stop_speaking', lang) : t('speak', lang)}
                    </button>
                    <button onClick={() => setShowLangPicker(!showLangPicker)}
                        className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-0.5 text-xs font-bold text-slate-600 dark:text-slate-300 active:scale-90 transition-transform">
                        <span className="text-xl">{LANGUAGES.find(l => l.code === lang)?.flag || '🌐'}</span>
                        {t('language', lang)}
                    </button>
                    <button onClick={fetchData}
                        className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-0.5 text-xs font-bold text-slate-600 dark:text-slate-300 active:scale-90 transition-transform">
                        <span className="material-symbols-outlined text-xl">refresh</span>
                        Refresh
                    </button>
                    <button className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-0.5 text-xs font-bold text-slate-600 dark:text-slate-300 active:scale-90 transition-transform relative">
                        <span className="material-symbols-outlined text-xl">{online ? 'wifi' : 'wifi_off'}</span>
                        {online ? 'Online' : 'Offline'}
                        <span className={`absolute top-1 right-1 w-2 h-2 rounded-full ${online ? 'bg-green-500' : 'bg-red-500'}`} />
                    </button>
                </div>
            </div>
        </div>
    )
}
