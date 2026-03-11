import { useState, useEffect, useRef } from 'react'
import { analyzePestImage, getAlerts, getFieldZones } from '../services/api'
import { useLang } from '../services/LanguageContext'

export default function PestControlPage() {
    const { t } = useLang()
    const [alerts, setAlerts] = useState([])
    const [zones, setZones] = useState([])
    const [analysisResult, setAnalysisResult] = useState(null)
    const [analyzing, setAnalyzing] = useState(false)
    const [preview, setPreview] = useState(null)
    const fileInputRef = useRef(null)

    useEffect(() => {
        const load = async () => {
            try {
                const [a, z] = await Promise.all([getAlerts(), getFieldZones()])
                setAlerts(a)
                setZones(z)
            } catch { /* ignore if backend offline */ }
        }
        load()
        const interval = setInterval(load, 15000)
        return () => clearInterval(interval)
    }, [])

    const handleFileSelect = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        // Show preview
        const reader = new FileReader()
        reader.onload = (ev) => setPreview(ev.target.result)
        reader.readAsDataURL(file)

        // Analyze
        setAnalyzing(true)
        setAnalysisResult(null)
        try {
            const result = await analyzePestImage(file)
            setAnalysisResult(result)
        } catch (err) {
            setAnalysisResult({ success: false, error: 'Failed to analyze. Is backend running?' })
        } finally {
            setAnalyzing(false)
        }
    }

    const criticalAlerts = alerts.filter(a => a.type === 'critical' || a.type === 'warning')
    const atRiskZones = zones.filter(z => z.ndvi < 0.5)
    const riskPercent = zones.length > 0 ? ((atRiskZones.length / zones.length) * 100).toFixed(1) : '0'

    return (
        <div className="p-8 space-y-8">
            {/* Stats from live data */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500 font-medium">{t('zones_at_risk')}</p>
                        <h3 className="text-3xl font-bold mt-1 text-danger">{riskPercent}%</h3>
                        <p className="text-xs text-slate-400 mt-1">{atRiskZones.length} of {zones.length} zones below NDVI 0.5</p>
                    </div>
                    <div className="w-16 h-16 bg-danger/10 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-danger text-3xl">emergency_home</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500 font-medium">{t('active_alerts')}</p>
                        <h3 className="text-3xl font-bold mt-1">{criticalAlerts.length} <span className="text-sm font-normal text-slate-400">{t('alerts')}</span></h3>
                        <p className="text-xs text-primary flex items-center gap-1 mt-1">
                            <span className="material-symbols-outlined text-xs">info</span> {t('based_on_sensors')}
                        </p>
                    </div>
                    <div className="w-16 h-16 bg-warning/10 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-warning text-3xl">pest_control</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500 font-medium">{t('ai_pest_detection')}</p>
                        <h3 className="text-3xl font-bold mt-1 text-primary">{t('ready')}</h3>
                        <p className="text-xs text-slate-400 mt-1">{t('upload_to_analyze')}</p>
                    </div>
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary text-3xl">psychology</span>
                    </div>
                </div>
            </div>

            {/* AI Analysis Section */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Upload Zone */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">upload</span>
                            {t('ai_pest_analysis')}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">{t('upload_pest_desc')}</p>
                    </div>
                    <div className="p-6">
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />

                        {!preview ? (
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full h-64 border-2 border-dashed border-primary/30 rounded-xl flex flex-col items-center justify-center gap-4 hover:border-primary/60 hover:bg-primary/5 transition-all cursor-pointer"
                            >
                                <span className="material-symbols-outlined text-5xl text-primary/50">add_photo_alternate</span>
                                <div className="text-center">
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{t('click_upload_pest')}</p>
                                    <p className="text-xs text-slate-400">JPG, PNG, WEBP supported</p>
                                </div>
                            </button>
                        ) : (
                            <div className="space-y-4">
                                <div className="relative rounded-xl overflow-hidden">
                                    <img src={preview} alt="Uploaded pest" className="w-full h-64 object-cover" />
                                    {analyzing && (
                                        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-3">
                                            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                                            <p className="text-white font-bold">{t('analyzing_ai')}</p>
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={() => { setPreview(null); setAnalysisResult(null); fileInputRef.current.value = '' }}
                                    className="w-full py-2 text-sm font-bold bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 transition-colors"
                                >
                                    {t('upload_another_image')}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Analysis Result */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">biotech</span>
                            {t('detection_results')}
                        </h3>
                    </div>
                    <div className="p-6">
                        {!analysisResult && !analyzing && (
                            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                                <span className="material-symbols-outlined text-5xl mb-4">pest_control</span>
                                <p className="text-sm font-medium">{t('upload_to_see')}</p>
                            </div>
                        )}

                        {analyzing && (
                            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                                <p className="text-sm font-medium">{t('running_model')}</p>
                            </div>
                        )}

                        {analysisResult && analysisResult.success && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t(analysisResult.pest_name)}</h4>
                                        <p className="text-xs text-slate-500 mt-1">Model: {analysisResult.model_used}</p>
                                    </div>
                                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${analysisResult.severity === 'Critical' ? 'bg-red-100 text-red-700' :
                                            analysisResult.severity === 'High' ? 'bg-orange-100 text-orange-700' :
                                                analysisResult.severity === 'Medium' ? 'bg-amber-100 text-amber-700' :
                                                    'bg-green-100 text-green-700'
                                        }`}>{analysisResult.severity} {t('severity')}</span>
                                </div>

                                <div className="grid grid-cols-3 gap-3">
                                    <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg text-center">
                                        <p className="text-[10px] text-slate-400 uppercase font-bold">{t('confidence')}</p>
                                        <p className="text-lg font-bold text-primary">{(analysisResult.confidence * 100).toFixed(0)}%</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg text-center">
                                        <p className="text-[10px] text-slate-400 uppercase font-bold">{t('stage')}</p>
                                        <p className="text-sm font-bold">{t(analysisResult.lifecycle_stage)}</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg text-center">
                                        <p className="text-[10px] text-slate-400 uppercase font-bold">{t('spread_risk')}</p>
                                        <p className={`text-sm font-bold ${analysisResult.spread_risk === 'High' ? 'text-red-500' : analysisResult.spread_risk === 'Medium' ? 'text-amber-500' : 'text-green-500'}`}>
                                            {t(analysisResult.spread_risk)}
                                        </p>
                                    </div>
                                </div>

                                {analysisResult.description && (
                                    <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-4 rounded-lg">
                                        <h5 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-1">{t('description')}</h5>
                                        <p className="text-xs text-blue-700 dark:text-blue-400">{t(analysisResult.description)}</p>
                                    </div>
                                )}

                                {analysisResult.treatment && (
                                    <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg">
                                        <h5 className="text-sm font-bold text-green-800 dark:text-green-300 mb-1">{t('treatment_prevention')}</h5>
                                        <p className="text-xs text-green-700 dark:text-green-400 whitespace-pre-line">{t(analysisResult.treatment)}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {analysisResult && !analysisResult.success && (
                            <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 text-center">
                                <p className="text-sm text-rose-600">{analysisResult.error || t('analysis_failed')}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Live Alerts from backend */}
            {criticalAlerts.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                        <span className="material-symbols-outlined text-amber-500">warning</span>
                        {t('live_env_alerts')}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {criticalAlerts.map((alert, i) => (
                            <div key={i} className={`p-4 rounded-xl border ${alert.type === 'critical' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
                                <div className="flex items-start gap-3">
                                    <span className="text-2xl">{alert.icon}</span>
                                    <div>
                                        <h4 className="font-bold text-sm">{t(alert.title)}</h4>
                                        <p className="text-xs text-slate-600 mt-1">{t(alert.message)}</p>
                                        <p className="text-xs font-medium text-primary mt-2">→ {t(alert.action)}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* At-Risk Zone Table */}
            {atRiskZones.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-bold">{t('zones_below_threshold')}</h3>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                <tr>
                                    <th className="text-left px-6 py-3 text-xs font-bold text-slate-500 uppercase">{t('zone')}</th>
                                    <th className="text-left px-6 py-3 text-xs font-bold text-slate-500 uppercase">{t('ndvi')}</th>
                                    <th className="text-left px-6 py-3 text-xs font-bold text-slate-500 uppercase">{t('health')}</th>
                                    <th className="text-left px-6 py-3 text-xs font-bold text-slate-500 uppercase">{t('moisture')}</th>
                                    <th className="text-left px-6 py-3 text-xs font-bold text-slate-500 uppercase">{t('action')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {atRiskZones.map((z) => (
                                    <tr key={z.id}>
                                        <td className="px-6 py-3 font-medium flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: z.color }} />
                                            {z.name}
                                        </td>
                                        <td className="px-6 py-3 font-bold" style={{ color: z.color }}>{z.ndvi}</td>
                                        <td className="px-6 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${z.health === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{z.health}</span>
                                        </td>
                                        <td className="px-6 py-3">{z.moisture}%</td>
                                        <td className="px-6 py-3 text-slate-500">{t(z.next_action)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
