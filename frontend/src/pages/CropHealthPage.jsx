import { useState, useEffect } from 'react'
import { getFieldAnalysis, getSensorData } from '../services/api'
import { useLang } from '../services/LanguageContext'

export default function CropHealthPage() {
    const { t } = useLang()
    const [fieldData, setFieldData] = useState(null)
    const [sensorData, setSensorData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const fetchData = async () => {
        try {
            const [fields, sensors] = await Promise.all([getFieldAnalysis(), getSensorData()])
            setFieldData(fields)
            setSensorData(sensors)
            setError(null)
        } catch (err) {
            setError('Cannot connect to backend.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 15000)
        return () => clearInterval(interval)
    }, [])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-8 max-w-md text-center">
                    <span className="material-symbols-outlined text-rose-500 text-4xl mb-4">cloud_off</span>
                    <h3 className="text-lg font-bold text-rose-800 mb-2">{t('backend_not_connected')}</h3>
                    <p className="text-rose-600 text-sm mb-4">{error}</p>
                    <button onClick={() => { setLoading(true); fetchData(); }} className="bg-rose-500 text-white px-4 py-2 rounded-lg text-sm font-bold">{t('retry')}</button>
                </div>
            </div>
        )
    }

    const healthColorMap = {
        'Water / Bare Soil': 'bg-indigo-900',
        'Sparse Vegetation': 'bg-red-500',
        'Moderate Stress': 'bg-orange-500',
        'Moderate Health': 'bg-yellow-400',
        'Good Health': 'bg-lime-500',
        'Excellent Health': 'bg-green-500',
        'Very Dense Vegetation': 'bg-green-900',
    }

    return (
        <div className="p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-wrap justify-between gap-3 mb-6">
                    <div>
                        <h1 className="text-slate-900 dark:text-slate-100 text-4xl font-black leading-tight tracking-tight">
                            {t('crop_health_title')}
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400 text-lg font-normal">
                            {t('veg_indices_desc')} {fieldData.length} {t('zone')}.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="lg:col-span-2 space-y-6">
                        {/* Zone Cards with live NDVI data */}
                        <div className="bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/80">
                                <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold">{t('zone_veg_indices')}</h2>
                                <div className="flex gap-2">
                                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold border border-primary/20">{t('live').toUpperCase()}</span>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 dark:bg-slate-800/50">
                                        <tr>
                                            <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">{t('zone')}</th>
                                            <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">{t('ndvi')}</th>
                                            <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">GNDVI</th>
                                            <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">EVI</th>
                                            <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">LAI</th>
                                            <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">{t('health')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {fieldData.map((zone, i) => (
                                            <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                                <td className="px-4 py-3 font-bold">{zone.zone}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-16 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                                            <div className="h-full rounded-full bg-primary" style={{ width: `${zone.indices.NDVI * 100}%` }} />
                                                        </div>
                                                        <span className="font-medium">{zone.indices.NDVI}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">{zone.indices.GNDVI}</td>
                                                <td className="px-4 py-3">{zone.indices.EVI}</td>
                                                <td className="px-4 py-3">{zone.indices.LAI}</td>
                                                <td className="px-4 py-3">
                                                    <span className="flex items-center gap-2">
                                                        <div className={`w-3 h-3 rounded-full ${healthColorMap[zone.classification.label] || 'bg-slate-500'}`}
                                                            style={{ backgroundColor: zone.classification.color }} />
                                                        <span className="text-xs font-bold">{zone.classification.label}</span>
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Detailed zone analysis cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {fieldData.map((zone, i) => (
                                <div key={i} className="bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100">{zone.zone}</h3>
                                        <span className="px-2 py-1 rounded-full text-[10px] font-bold" style={{ backgroundColor: zone.classification.color + '22', color: zone.classification.color }}>
                                            {zone.classification.label}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mb-3">{zone.classification.description}</p>
                                    <div className="grid grid-cols-3 gap-2 mb-3">
                                        {Object.entries(zone.indices).slice(0, 6).map(([key, val]) => (
                                            <div key={key} className="text-center bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">{key}</p>
                                                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{val}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* AI Recommendations from backend */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-gradient-to-br from-primary/10 to-transparent dark:from-primary/5 dark:to-slate-900/60 rounded-xl border border-primary/20 shadow-sm overflow-hidden flex flex-col">
                            <div className="px-6 py-4 border-b border-primary/10 flex items-center gap-3">
                                <div className="bg-primary/20 p-2 rounded-lg text-primary">
                                    <span className="material-symbols-outlined">smart_toy</span>
                                </div>
                                <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold">{t('ai_recommendations')}</h2>
                            </div>
                            <div className="p-6 flex-1 flex flex-col gap-4 max-h-[700px] overflow-y-auto custom-scrollbar">
                                {fieldData.map((zone, i) => (
                                    <div key={i} className="bg-white dark:bg-slate-800/80 p-4 rounded-lg border-l-4 shadow-sm" style={{ borderColor: zone.classification.color }}>
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm mb-1">{zone.zone}</h3>
                                        <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                                            {zone.recommendations.map((rec, j) => (
                                                <li key={j} className="flex items-start gap-2">
                                                    <span className="material-symbols-outlined text-primary text-[14px] mt-0.5 shrink-0">chevron_right</span>
                                                    {rec}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                            <div className="p-4 bg-primary/5 border-t border-primary/10 text-center">
                                <p className="text-xs text-slate-500 dark:text-slate-400">{t('based_on_analysis')}</p>
                            </div>
                        </div>

                        {/* Live Crop Vitals */}
                        {sensorData && (
                            <div className="bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5">
                                <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">monitoring</span>
                                    {t('live_crop_vitals')}
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-500">NDVI</span>
                                        <span className="font-bold text-primary">{sensorData.crop.ndvi}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-500">GNDVI</span>
                                        <span className="font-bold">{sensorData.crop.gndvi}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-500">{t('chlorophyll')}</span>
                                        <span className="font-bold">{sensorData.crop.chlorophyll_content} µg/cm²</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-500">{t('water_stress')}</span>
                                        <span className={`font-bold ${sensorData.crop.water_stress_index > 0.5 ? 'text-red-500' : 'text-primary'}`}>{sensorData.crop.water_stress_index}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-500">{t('canopy_temp')}</span>
                                        <span className="font-bold">{sensorData.crop.canopy_temperature}°C</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
