import { useState, useEffect, useCallback, useMemo } from 'react'
import { getAdvisory, getSeasonalCalendar } from '../services/api'
import { LANGUAGES, speakAdvisory, stopSpeaking, isSpeaking, t, speakText } from '../services/voice'
import { fetchWithCache, savePreference, getPreference, isOnline } from '../services/offline'
import { loadPipelineRun } from '../services/pipelineStore'

const SEVERITY = {
    critical: {
        label: 'Urgent',
        bar: 'bg-rose-600',
        soft: 'bg-rose-50 border-rose-200 text-rose-900',
        chip: 'bg-rose-600 text-white',
    },
    warning: {
        label: 'Monitor',
        bar: 'bg-amber-500',
        soft: 'bg-amber-50 border-amber-200 text-amber-950',
        chip: 'bg-amber-500 text-white',
    },
    info: {
        label: 'Guidance',
        bar: 'bg-sky-500',
        soft: 'bg-sky-50 border-sky-200 text-sky-950',
        chip: 'bg-sky-600 text-white',
    },
    success: {
        label: 'All clear',
        bar: 'bg-emerald-600',
        soft: 'bg-emerald-50 border-emerald-200 text-emerald-950',
        chip: 'bg-emerald-600 text-white',
    },
}

export default function FarmerAdvisoryPage() {
    const [data, setData] = useState(null)
    const [seasonal, setSeasonal] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [lang, setLang] = useState(() => getPreference('lang', 'en'))
    const [speaking, setSpeaking] = useState(false)
    const [online, setOnline] = useState(isOnline())
    const [showLangPicker, setShowLangPicker] = useState(false)
    const [pipeExtras, setPipeExtras] = useState(null)

    useEffect(() => {
        const on = () => setOnline(true)
        const off = () => setOnline(false)
        window.addEventListener('online', on)
        window.addEventListener('offline', off)
        return () => {
            window.removeEventListener('online', on)
            window.removeEventListener('offline', off)
        }
    }, [])

    useEffect(() => {
        const interval = setInterval(() => setSpeaking(isSpeaking()), 400)
        return () => { clearInterval(interval); stopSpeaking() }
    }, [])

    const fetchData = useCallback(async () => {
        try {
            const result = await fetchWithCache('advisory', () => getAdvisory())
            setData(result.data)
            setError(null)
            try {
                const cal = await fetchWithCache('seasonal', () => getSeasonalCalendar(new Date().getMonth() + 1))
                setSeasonal(cal.data)
            } catch { /* optional */ }
        } catch {
            setError('Cannot connect and no cached advisory is available.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 20000)
        loadPipelineRun().then((run) => {
            if (!run) return
            const stage5 = run.stage_5_verification
            const stage6 = run.stage_6_action?.advisory
            const rag = stage6
                ? {
                    ...(run.recommendation?.rag || {}),
                    narrative: stage6.narrative ?? run.recommendation?.rag?.narrative,
                    qwen_live: stage6.qwen_live ?? run.qwen_live,
                    sources: stage6.sources ?? run.recommendation?.rag?.sources,
                }
                : run.recommendation?.rag
            setPipeExtras({
                run_id: run.run_id,
                verification: stage5 || run.verification,
                rag,
                qwen_live: run.qwen_live ?? rag?.qwen_live ?? false,
                advisories: stage6?.advisories || run.recommendation?.advisories,
                risk: run.risk || run.stage_4_prediction?.risks,
            })
        })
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

    const handleSpeakNarrative = (text) => {
        if (speaking) { stopSpeaking(); return }
        speakText(text, lang)
    }

    const advisories = pipeExtras?.advisories?.length ? pipeExtras.advisories : (data?.advisories || [])
    const soil = data?.soil || {}
    const weather = data?.weather || {}
    const crop = data?.crop || {}
    const verification = pipeExtras?.verification || {
        verified: data?.verified,
        confidence: data?.confidence,
    }
    const rag = pipeExtras?.rag
    const qwenLive = pipeExtras?.qwen_live ?? rag?.qwen_live ?? false

    const priority = useMemo(() => {
        const order = { critical: 0, warning: 1, info: 2, success: 3 }
        return [...advisories].sort((a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9))[0]
    }, [advisories])

    const overallTone = useMemo(() => {
        if (priority?.severity === 'critical') return 'critical'
        if (priority?.severity === 'warning') return 'warning'
        if (verification?.verified) return 'success'
        return priority?.severity || 'info'
    }, [priority, verification])

    const tone = SEVERITY[overallTone] || SEVERITY.info

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-500 font-medium">Preparing your field advisory…</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[60vh] p-6">
                <div className="max-w-md w-full rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center shadow-sm">
                    <span className="material-symbols-outlined text-5xl text-amber-600 mb-3">cloud_off</span>
                    <h3 className="text-xl font-bold text-amber-950 mb-2">Connection needed</h3>
                    <p className="text-amber-800/80 mb-6">{error}</p>
                    <button
                        type="button"
                        onClick={() => { setLoading(true); fetchData() }}
                        className="rounded-2xl bg-emerald-600 text-white px-6 py-3 font-bold hover:bg-emerald-700 transition"
                    >
                        Try again
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="relative min-h-full">
            {/* Atmosphere */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-emerald-300/25 blur-3xl" />
                <div className="absolute top-40 -left-20 h-64 w-64 rounded-full bg-lime-200/30 blur-3xl" />
                <div className="absolute bottom-0 right-1/4 h-48 w-48 rounded-full bg-teal-200/20 blur-3xl" />
            </div>

            <div className="relative mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10 space-y-8 pb-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700/80 mb-2">
                            KRISHI-ANUMAN-X
                        </p>
                        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                            {t('advisory_title', lang)}
                        </h1>
                        <p className="mt-2 text-slate-600 max-w-xl">
                            Clear next steps for your plot — verified with field sensors, spectral risk, and ICAR guidance.
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${online ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                                <span className={`size-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                                {online ? 'Online' : t('offline_mode', lang)}
                            </span>
                            {pipeExtras?.run_id && (
                                <span className="rounded-full bg-white/70 border border-slate-200 px-2.5 py-1 font-medium">
                                    Pipeline {pipeExtras.run_id}
                                </span>
                            )}
                            {verification?.confidence != null && (
                                <span className="rounded-full bg-white/70 border border-slate-200 px-2.5 py-1 font-medium">
                                    Confidence {(Number(verification.confidence) * 100).toFixed(0)}%
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="relative flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => handleSpeakNarrative(rag?.narrative || priority?.problem || '')}
                            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold shadow-sm transition ${
                                speaking ? 'bg-rose-500 text-white' : 'bg-emerald-600 text-white hover:bg-emerald-700'
                            }`}
                        >
                            <span className="material-symbols-outlined text-[20px]">{speaking ? 'stop' : 'volume_up'}</span>
                            {speaking ? 'Stop' : 'Listen'}
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowLangPicker(!showLangPicker)}
                            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm font-bold text-slate-700 shadow-sm hover:border-emerald-300"
                        >
                            <span>{LANGUAGES.find((l) => l.code === lang)?.flag}</span>
                            {lang.toUpperCase()}
                        </button>
                        {showLangPicker && (
                            <div className="absolute right-0 top-[110%] z-30 w-56 max-h-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white py-2 shadow-xl">
                                {LANGUAGES.map((l) => (
                                    <button
                                        key={l.code}
                                        type="button"
                                        onClick={() => changeLang(l.code)}
                                        className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-emerald-50 ${lang === l.code ? 'bg-emerald-50 font-bold' : ''}`}
                                    >
                                        <span>{l.flag}</span>
                                        <span>{l.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Hero recommendation */}
                <section className={`rounded-[2rem] border p-6 sm:p-8 shadow-sm ${tone.soft}`}>
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide ${tone.chip}`}>
                            {tone.label}
                        </span>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold border ${
                            verification?.verified
                                ? 'border-emerald-300 bg-emerald-100/80 text-emerald-900'
                                : 'border-amber-300 bg-amber-100/80 text-amber-950'
                        }`}>
                            {verification?.verified ? 'Verified advisory' : 'Needs field review'}
                        </span>
                        <span className="rounded-full border border-black/5 bg-white/60 px-3 py-1 text-xs font-semibold text-slate-700">
                            {qwenLive ? 'AI narrative ready' : 'Guided template narrative'}
                        </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight mb-3">
                        {priority?.title || 'Farm conditions look manageable'}
                    </h2>
                    <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-3xl">
                        {rag?.narrative
                            || priority?.problem
                            || 'Follow ICAR practices, scout the highest-risk zone today, and avoid sprays if wind or rain is high.'}
                    </p>

                    {priority?.timing && (
                        <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                            <span className="material-symbols-outlined text-[18px]">schedule</span>
                            Timing: {priority.timing}
                        </p>
                    )}

                    {rag?.sources?.length > 0 && (
                        <div className="mt-6 flex flex-wrap gap-2">
                            {rag.sources.slice(0, 4).map((s) => (
                                <span
                                    key={s.id}
                                    className="rounded-full border border-black/5 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-600"
                                >
                                    {s.title}
                                </span>
                            ))}
                        </div>
                    )}
                </section>

                {/* Field pulse */}
                <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        {
                            label: 'Soil water',
                            value: `${soil.moisture ?? '—'}%`,
                            icon: 'water_drop',
                            hint: Number(soil.moisture) < 30 ? 'Dry' : Number(soil.moisture) > 70 ? 'Wet' : 'Balanced',
                        },
                        {
                            label: 'Temperature',
                            value: `${weather.temperature ?? '—'}°C`,
                            icon: 'thermostat',
                            hint: Number(weather.temperature) > 35 ? 'Hot' : 'Stable',
                        },
                        {
                            label: 'Canopy signal',
                            value: crop.ndvi != null ? `NDVI ${crop.ndvi}` : (crop.overall_health || '—'),
                            icon: 'grass',
                            hint: pipeExtras?.risk?.primary_stressor
                                ? String(pipeExtras.risk.primary_stressor).replace(/_/g, ' ')
                                : 'From latest scan',
                        },
                    ].map((card) => (
                        <div
                            key={card.label}
                            className="rounded-3xl border border-slate-200/80 bg-white/80 backdrop-blur p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <span className="material-symbols-outlined text-emerald-600 text-3xl">{card.icon}</span>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{card.hint}</span>
                            </div>
                            <p className="text-2xl font-bold text-slate-900">{card.value}</p>
                            <p className="text-sm text-slate-500 mt-1">{card.label}</p>
                        </div>
                    ))}
                </section>

                {/* Action cards */}
                <section className="space-y-4">
                    <div className="flex items-end justify-between gap-3">
                        <h3 className="text-lg font-bold text-slate-900">Recommended actions</h3>
                        <button
                            type="button"
                            onClick={fetchData}
                            className="text-sm font-semibold text-emerald-700 hover:text-emerald-900"
                        >
                            Refresh
                        </button>
                    </div>

                    {advisories.map((adv, i) => {
                        const sev = SEVERITY[adv.severity] || SEVERITY.info
                        return (
                            <article
                                key={`${adv.title}-${i}`}
                                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                            >
                                <div className={`h-1.5 w-full ${sev.bar}`} />
                                <div className="p-5 sm:p-6">
                                    <div className="flex items-start justify-between gap-3 mb-4">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase ${sev.chip}`}>
                                                    {sev.label}
                                                </span>
                                                {adv.timing && (
                                                    <span className="text-xs font-semibold text-slate-500">{adv.timing}</span>
                                                )}
                                            </div>
                                            <h4 className="text-xl font-bold text-slate-900 leading-snug">{adv.title}</h4>
                                            <p className="mt-2 text-slate-600 leading-relaxed">{adv.problem}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleSpeak(adv)}
                                            className="shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-emerald-700 hover:bg-emerald-50"
                                            aria-label="Speak advisory"
                                        >
                                            <span className="material-symbols-outlined">volume_up</span>
                                        </button>
                                    </div>

                                    <ol className="space-y-2">
                                        {(adv.solutions || []).map((sol, j) => (
                                            <li
                                                key={j}
                                                className="flex gap-3 rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3"
                                            >
                                                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-black text-white">
                                                    {j + 1}
                                                </span>
                                                <p className="text-sm text-slate-800 leading-snug pt-0.5">{sol}</p>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            </article>
                        )
                    })}
                </section>

                {/* Readings + seasonal */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
                        <h3 className="font-bold text-slate-900 mb-4">Current readings</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { label: 'Soil moisture', value: `${soil.moisture}%` },
                                { label: 'Soil pH', value: soil.ph },
                                { label: 'Nitrogen', value: `${soil.nitrogen} mg/kg` },
                                { label: 'Humidity', value: `${weather.humidity}%` },
                                { label: 'Wind', value: `${weather.wind_speed} km/h` },
                                { label: 'Water stress', value: crop.water_stress_index },
                            ].map((item) => (
                                <div key={item.label} className="rounded-2xl bg-slate-50 px-3 py-3 border border-slate-100">
                                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{item.label}</p>
                                    <p className="text-base font-bold text-slate-900 mt-1">{item.value ?? '—'}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {seasonal && (
                        <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
                            <h3 className="font-bold text-slate-900 mb-1">{t('seasonal', lang)}</h3>
                            <p className="text-sm font-semibold text-emerald-700 mb-4">{seasonal.season}</p>
                            <ul className="space-y-2">
                                {(seasonal.activities || []).slice(0, 5).map((activity, i) => (
                                    <li key={i} className="flex gap-3 text-sm text-slate-700">
                                        <span className="mt-1 size-1.5 rounded-full bg-emerald-500 shrink-0" />
                                        {activity}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}
