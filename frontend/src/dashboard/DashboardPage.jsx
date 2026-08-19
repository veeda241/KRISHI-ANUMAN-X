import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getDashboardData, getModels } from '../services/api'
import { startDemoPipeline, loadPipelineRun } from '../services/pipelineStore'
import { useLang } from '../services/LanguageContext'
import { ModelBadgeRow } from '../components/ModelCard'

export default function DashboardPage() {
    const { t } = useLang()
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [models, setModels] = useState([])
    const [lastRun, setLastRun] = useState(null)
    const [demoBusy, setDemoBusy] = useState(false)

    const fetchData = async () => {
        try {
            const result = await getDashboardData()
            setData(result)
            setError(null)
        } catch (err) {
            setError('Unable to connect to backend. Is FastAPI running on port 5000?')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
        getModels().then((m) => setModels(m.models || [])).catch(() => {})
        loadPipelineRun().then(setLastRun)
        const interval = setInterval(fetchData, 10000)
        return () => clearInterval(interval)
    }, [])

    const runDemo = async () => {
        setDemoBusy(true)
        try {
            const run = await startDemoPipeline()
            setLastRun(run)
        } catch (e) {
            setError(e.message || 'Demo pipeline failed')
        } finally {
            setDemoBusy(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-500">{t('connecting')}</p>
                </div>
            </div>
        )
    }

    if (error && !data) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-8 max-w-md text-center">
                    <span className="material-symbols-outlined text-rose-500 text-4xl mb-4">cloud_off</span>
                    <h3 className="text-lg font-bold text-rose-800 mb-2">{t('backend_not_connected')}</h3>
                    <p className="text-rose-600 text-sm mb-4">{error}</p>
                    <p className="text-rose-500 text-xs mb-4">Run <code className="bg-rose-100 px-2 py-1 rounded">python -m backend.main</code> from the project root</p>
                    <button onClick={() => { setLoading(true); fetchData(); }} className="bg-rose-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-rose-600">
                        {t('retry_connection')}
                    </button>
                </div>
            </div>
        )
    }

    // Prefer twin/KPIs from last pipeline run when Demo Mode has seeded the store
    const twin = lastRun?.stage_6_action?.digital_twin || lastRun?.twin
    const soil = twin?.soil || data?.soil
    const weather = twin?.weather || data?.weather
    const crop = twin?.crop || data?.crop
    const alerts = data?.alerts || []
    const zones = twin?.zone
        ? data?.zones?.map((z) => (z.id === twin.zone.id ? { ...z, ndvi: twin.zone.ndvi ?? z.ndvi } : z)) || data?.zones || []
        : data?.zones || []
    const kpis = twin?.kpis || data?.kpis
    const registryModels = lastRun?.models?.length ? lastRun.models : models
    const stamp = lastRun?.timestamp || data?.timestamp

    // Helper to map alert types to styles
    const alertStyles = {
        critical: { bg: 'bg-rose-50 dark:bg-rose-900/10', border: 'border-rose-100 dark:border-rose-900/30', dot: 'bg-rose-500' },
        warning: { bg: 'bg-amber-50 dark:bg-amber-900/10', border: 'border-amber-100 dark:border-amber-900/30', dot: 'bg-amber-500' },
        info: { bg: 'bg-blue-50 dark:bg-blue-900/10', border: 'border-blue-100 dark:border-blue-900/30', dot: 'bg-blue-500' },
        success: { bg: 'bg-emerald-50 dark:bg-emerald-900/10', border: 'border-emerald-100 dark:border-emerald-900/30', dot: 'bg-emerald-500' },
    }

    return (
        <div className="p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Page Title */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t('dashboard_overview')}</h1>
                        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                            {t('real_time_insights')} • {kpis?.zones_monitored ?? '—'} {t('zones_monitored')} • {t('last_updated')}: {stamp}
                            {lastRun?.run_id ? ` · pipeline ${lastRun.run_id}` : ''}
                        </p>
                    </div>
                    <div className="flex gap-3 flex-wrap items-center">
                        <button
                            type="button"
                            onClick={runDemo}
                            disabled={demoBusy}
                            className="bg-primary text-slate-900 font-bold px-4 py-2 rounded-lg text-sm shadow-sm hover:bg-primary/90 disabled:opacity-60"
                        >
                            {demoBusy ? 'Running pipeline…' : 'Demo Mode — Run Full Pipeline'}
                        </button>
                        <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg text-sm">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <span className="text-slate-700 dark:text-slate-300 font-medium">{t('live')}</span>
                        </div>
                    </div>
                </div>

                {registryModels.length > 0 && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">Model registry</h2>
                            {lastRun?.run_id && (
                                <span className="text-xs text-slate-400">
                                    Last run {lastRun.run_id} · risk {lastRun.risk?.risk}
                                    {lastRun.qwen_live === false ? ' · Qwen offline' : lastRun.qwen_live ? ' · Qwen LIVE' : ''}
                                </span>
                            )}
                        </div>
                        <ModelBadgeRow models={registryModels} />
                        <p className="text-[11px] text-slate-400">
                            Statuses: LIVE · ARCHITECTURE-DEMO · STUB · ARCHIVED · INACTIVE
                        </p>
                        {lastRun && (
                            <p className="text-xs text-slate-500">
                                Pipeline seeded Farm Map / Zone / Risk / What-If / Advisory.{' '}
                                <Link className="text-primary font-bold" to="/farm-map">Open Farm Map →</Link>
                            </p>
                        )}
                    </div>
                )}

                {/* Top Metrics from real sensor data */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="flex flex-col p-5 rounded-2xl bg-white dark:bg-slate-800/50 border border-primary/10 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <span className="material-symbols-outlined text-6xl text-primary">water_drop</span>
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-primary text-xl">water_drop</span>
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t('soil_moisture')}</h3>
                        </div>
                        <div className="flex items-baseline gap-3">
                            <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">{soil?.moisture ?? '—'}%</span>
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center ${soil?.moisture >= 40 && soil?.moisture <= 60 ? 'text-emerald-600 bg-emerald-100' : 'text-amber-600 bg-amber-100'}`}>
                                {soil?.moisture >= 40 && soil?.moisture <= 60 ? t('optimal') : t('check')}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">{t('optimal_range')}: 40-60%</p>
                    </div>

                    <div className="flex flex-col p-5 rounded-2xl bg-white dark:bg-slate-800/50 border border-primary/10 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <span className="material-symbols-outlined text-6xl text-primary">science</span>
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-primary text-xl">science</span>
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t('soil_ph')}</h3>
                        </div>
                        <div className="flex items-baseline gap-3">
                            <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">{soil?.ph ?? '—'}</span>
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${soil?.ph >= 6.0 && soil?.ph <= 7.0 ? 'text-emerald-600 bg-emerald-100' : 'text-rose-600 bg-rose-100'}`}>
                                {soil?.ph >= 6.0 && soil?.ph <= 7.0 ? t('optimal') : (soil?.ph != null && soil.ph < 6.0) ? t('acidic') : t('alkaline')}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">{t('ideal')}: 6.0 - 7.0</p>
                    </div>

                    <div className="flex flex-col p-5 rounded-2xl bg-white dark:bg-slate-800/50 border border-primary/10 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <span className="material-symbols-outlined text-6xl text-primary">grass</span>
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-primary text-xl">grass</span>
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t('nitrogen')}</h3>
                        </div>
                        <div className="flex items-baseline gap-3">
                            <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">{soil?.nitrogen ?? '—'} <span className="text-sm font-normal text-slate-400">mg/kg</span></span>
                        </div>
                        <div className="flex gap-2 mt-2 text-xs">
                            <span className="text-slate-500">P: {soil?.phosphorus ?? '—'}</span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-500">K: {soil?.potassium ?? '—'}</span>
                        </div>
                    </div>

                    <div className="flex flex-col p-5 rounded-2xl bg-white dark:bg-slate-800/50 border border-primary/10 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <span className="material-symbols-outlined text-6xl text-primary">eco</span>
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-primary text-xl">eco</span>
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t('crop_health_label')}</h3>
                        </div>
                        <div className="flex items-baseline gap-3">
                            <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">{t(crop?.overall_health) || crop?.overall_health || '—'}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">NDVI: {crop?.ndvi ?? '—'} | LAI: {crop?.lai ?? '—'}</p>
                    </div>
                </div>

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Field Zones Table */}
                    <div className="lg:col-span-2 flex flex-col rounded-2xl bg-white dark:bg-slate-800/50 border border-primary/10 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-primary/10">
                            <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">layers</span>
                                {t('field_zones')} ({zones.length})
                            </h3>
                            <span className="text-xs text-slate-500">{t('total')}: {(kpis?.total_area ?? 0).toFixed(1)} ha</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-50 dark:bg-slate-800/80">
                                    <tr>
                                        <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">{t('zone')}</th>
                                        <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">{t('ndvi')}</th>
                                        <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">{t('health')}</th>
                                        <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">{t('moisture')}</th>
                                        <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">{t('next_action')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {zones.map((z) => (
                                        <tr key={z.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                                            <td className="px-4 py-3 font-medium">
                                                <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: z.color }} />
                                                    {t(z.name)}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 font-bold" style={{ color: z.color }}>{z.ndvi}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${z.health === 'Excellent' ? 'bg-emerald-100 text-emerald-700' :
                                                        z.health === 'Good' ? 'bg-lime-100 text-lime-700' :
                                                            z.health === 'Fair' ? 'bg-yellow-100 text-yellow-700' :
                                                                'bg-rose-100 text-rose-700'
                                                    }`}>{t(z.health)}</span>
                                            </td>
                                            <td className="px-4 py-3">{z.moisture}%</td>
                                            <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{t(z.next_action)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="flex flex-col gap-6">
                        {/* AI Risk Alerts from backend */}
                        <div className="flex flex-col rounded-2xl bg-white dark:bg-slate-800/50 border border-primary/10 shadow-sm">
                            <div className="flex items-center justify-between p-4 border-b border-primary/10">
                                <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-rose-500">warning</span>
                                    {t('live_alerts')} ({alerts.length})
                                </h3>
                            </div>
                            <div className="p-2 space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                                {alerts.map((alert, idx) => {
                                    const style = alertStyles[alert.type] || alertStyles.info
                                    return (
                                        <div key={idx} className={`flex items-start gap-3 p-3 rounded-xl ${style.bg} border ${style.border}`}>
                                            <div className={`mt-0.5 size-2 rounded-full ${style.dot} shrink-0`} />
                                            <div className="min-w-0">
                                                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{alert.icon} {t(alert.title)}</h4>
                                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t(alert.message)}</p>
                                                <p className="text-xs text-primary font-medium mt-1">→ {t(alert.action)}</p>
                                                <p className="text-[10px] text-slate-400 mt-1">{alert.time}</p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Weather Widget from live backend */}
                        <div className="flex flex-col rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800 border border-primary/10 shadow-sm overflow-hidden">
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-semibold text-slate-900 dark:text-slate-100">{t('live_weather')}</h3>
                                        <p className="text-xs text-slate-500">{t('sensor_readings')}</p>
                                    </div>
                                    <span className="material-symbols-outlined text-4xl text-amber-500">partly_cloudy_day</span>
                                </div>
                                <div className="flex items-end gap-2 mb-4">
                                    <span className="text-4xl font-bold text-slate-900 dark:text-slate-100">{weather.temperature}°</span>
                                    <span className="text-sm text-slate-500 mb-1">C</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    <div className="flex items-center gap-2 bg-white/50 dark:bg-slate-700/50 p-2 rounded-lg">
                                        <span className="material-symbols-outlined text-[16px] text-blue-500">water_drop</span>
                                        <span className="text-slate-700 dark:text-slate-300">{t('humidity')}: {weather.humidity}%</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/50 dark:bg-slate-700/50 p-2 rounded-lg">
                                        <span className="material-symbols-outlined text-[16px] text-slate-500">air</span>
                                        <span className="text-slate-700 dark:text-slate-300">{t('wind')}: {weather.wind_speed} km/h {weather.wind_direction}</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/50 dark:bg-slate-700/50 p-2 rounded-lg">
                                        <span className="material-symbols-outlined text-[16px] text-amber-500">light_mode</span>
                                        <span className="text-slate-700 dark:text-slate-300">{t('light')}: {weather.light_intensity} lux</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/50 dark:bg-slate-700/50 p-2 rounded-lg">
                                        <span className="material-symbols-outlined text-[16px] text-indigo-500">compress</span>
                                        <span className="text-slate-700 dark:text-slate-300">{t('pressure')}: {weather.pressure} hPa</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
