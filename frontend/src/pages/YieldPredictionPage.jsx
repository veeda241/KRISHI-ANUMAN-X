import { useState, useEffect } from 'react'
import { getSensorData, getFieldZones, getFieldAnalysis } from '../services/api'
import { useLang } from '../services/LanguageContext'

export default function YieldPredictionPage() {
    const { t } = useLang()
    const [crop, setCrop] = useState(null)
    const [zones, setZones] = useState([])
    const [fieldData, setFieldData] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const load = async () => {
            try {
                const [sd, z, fd] = await Promise.all([getSensorData(), getFieldZones(), getFieldAnalysis()])
                setCrop(sd.crop)
                setZones(z)
                setFieldData(fd)
            } catch { /* offline */ }
            setLoading(false)
        }
        load()
    }, [])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    // Compute predictions from live data
    const avgNDVI = zones.length > 0 ? zones.reduce((s, z) => s + z.ndvi, 0) / zones.length : 0.6
    const totalArea = zones.reduce((s, z) => s + z.area_hectares, 0)
    const predictedYield = Math.round(avgNDVI * 230 + 20) // bu/ac linear approx
    const targetYield = 176
    const yieldDiff = (((predictedYield - targetYield) / targetYield) * 100).toFixed(0)

    const pricePerBu = 5.45
    const totalBushels = Math.round(predictedYield * totalArea * 2.47) // ha to ac
    const revenue = Math.round(totalBushels * pricePerBu)
    const inputCosts = Math.round(revenue * 0.4)
    const netProfit = revenue - inputCosts

    // Health-based harvest confidence
    const healthScore = crop ? avgNDVI * 100 : 60
    const confidence = Math.min(95, Math.round(healthScore * 1.1))

    return (
        <div className="p-8">
            <div className="max-w-[1200px] mx-auto">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-wrap justify-between items-end gap-3">
                        <div>
                            <h1 className="text-slate-900 dark:text-slate-100 text-3xl md:text-4xl font-black leading-tight tracking-tight">
                                {t('yield_prediction_title')}
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 text-base font-normal flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                {t('based_on_live_ndvi')} {zones.length} {t('zone')}s ({totalArea.toFixed(1)} ha)
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Chart */}
                        <div className="lg:col-span-2 flex flex-col gap-4 rounded-xl border border-primary/20 bg-white dark:bg-background-dark/50 p-6 shadow-sm">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-slate-900 dark:text-slate-100 text-lg font-bold">{t('predicted_yield_vs_target')}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <p className="text-slate-900 dark:text-slate-100 text-3xl font-bold">{predictedYield} bu/ac</p>
                                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-medium ${yieldDiff >= 0 ? 'bg-primary/20 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            <span className="material-symbols-outlined text-sm">{yieldDiff >= 0 ? 'trending_up' : 'trending_down'}</span>
                                            {yieldDiff >= 0 ? '+' : ''}{yieldDiff}% {t('vs_target')}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {t('avg_ndvi')}: {avgNDVI.toFixed(3)} | {t('crop_health_status')}: {crop?.overall_health || 'N/A'}
                                    </p>
                                </div>
                            </div>
                            {/* NDVI per zone bar chart */}
                            <div className="mt-6">
                                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">{t('ndvi_by_zone')}</h4>
                                <div className="space-y-3">
                                    {zones.map(z => (
                                        <div key={z.id} className="flex items-center gap-3">
                                            <span className="text-xs text-slate-500 w-40 truncate">{z.name}</span>
                                            <div className="flex-1 h-6 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                                                <div className="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                                                    style={{ width: `${Math.max(5, z.ndvi * 100)}%`, backgroundColor: z.color }}>
                                                    <span className="text-[10px] font-bold text-white drop-shadow-sm">{z.ndvi}</span>
                                                </div>
                                            </div>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${z.health === 'Excellent' ? 'bg-green-100 text-green-700' :
                                                    z.health === 'Good' ? 'bg-lime-100 text-lime-700' :
                                                        z.health === 'Fair' ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-red-100 text-red-700'
                                                }`}>{z.health}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Vegetation Index Comparison */}
                            {fieldData.length > 0 && (
                                <div className="mt-6">
                                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">{t('veg_index_comparison')}</h4>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-xs">
                                            <thead>
                                                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                                                    <th className="text-left px-3 py-2 font-bold text-slate-500">{t('zone')}</th>
                                                    <th className="text-center px-3 py-2 font-bold text-slate-500">NDVI</th>
                                                    <th className="text-center px-3 py-2 font-bold text-slate-500">GNDVI</th>
                                                    <th className="text-center px-3 py-2 font-bold text-slate-500">EVI</th>
                                                    <th className="text-center px-3 py-2 font-bold text-slate-500">LAI</th>
                                                    <th className="text-center px-3 py-2 font-bold text-slate-500">{t('status')}</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                                {fieldData.map((f, i) => (
                                                    <tr key={i}>
                                                        <td className="px-3 py-2 font-medium">{f.zone}</td>
                                                        <td className="px-3 py-2 text-center font-bold" style={{ color: f.classification.color }}>{f.indices.NDVI}</td>
                                                        <td className="px-3 py-2 text-center">{f.indices.GNDVI}</td>
                                                        <td className="px-3 py-2 text-center">{f.indices.EVI}</td>
                                                        <td className="px-3 py-2 text-center">{f.indices.LAI}</td>
                                                        <td className="px-3 py-2 text-center">
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: f.classification.color + '22', color: f.classification.color }}>
                                                                {f.classification.label}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Profit Estimation */}
                        <div className="flex flex-col gap-4 rounded-xl border border-primary/20 bg-primary/5 dark:bg-primary/10 p-6">
                            <div>
                                <h3 className="text-slate-900 dark:text-slate-100 text-lg font-bold flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">payments</span>
                                    {t('profit_estimation')}
                                </h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('based_on_market')}</p>
                            </div>
                            <div className="mt-4 flex flex-col gap-6">
                                <div>
                                    <p className="text-slate-500 text-sm font-medium">{t('est_revenue')}</p>
                                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">${revenue.toLocaleString()}</p>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm border-b border-primary/10 pb-2">
                                        <span className="text-slate-600 dark:text-slate-400">{t('projected_vol')}</span>
                                        <span className="font-medium">{totalBushels.toLocaleString()} bu</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-b border-primary/10 pb-2">
                                        <span className="text-slate-600 dark:text-slate-400">{t('market_price')}</span>
                                        <span className="font-medium">${pricePerBu} / bu</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-b border-primary/10 pb-2">
                                        <span className="text-slate-600 dark:text-slate-400">{t('est_input_costs')}</span>
                                        <span className="font-medium text-red-500">-${inputCosts.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-base pt-2 font-bold">
                                        <span className="text-slate-900 dark:text-slate-100">{t('net_profit')}</span>
                                        <span className="text-primary">${netProfit.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 space-y-4">
                                {/* Harvest Date Estimate */}
                                <div className="bg-white dark:bg-slate-900/80 p-4 rounded-lg">
                                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                                        <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                                        {t('est_harvest')}
                                    </div>
                                    <p className="text-lg font-bold">Oct 15 - Oct 20</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="h-1.5 flex-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div className="h-full bg-primary rounded-full" style={{ width: `${confidence}%` }} />
                                        </div>
                                        <span className="text-xs font-medium text-slate-500">{confidence}% conf.</span>
                                    </div>
                                </div>

                                {/* Impact Factors */}
                                <div className="bg-white dark:bg-slate-900/80 p-4 rounded-lg">
                                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                                        <span className="material-symbols-outlined text-[18px]">psychology</span>
                                        {t('key_factors')}
                                    </div>
                                    <div className="space-y-2 text-xs">
                                        <div className="flex justify-between items-center bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded">
                                            <span className="text-slate-700 dark:text-slate-300">{t('avg_ndvi')} ({avgNDVI.toFixed(2)})</span>
                                            <span className="text-green-600 font-medium">{avgNDVI > 0.5 ? t('positive') : t('negative')}</span>
                                        </div>
                                        <div className="flex justify-between items-center bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded">
                                            <span className="text-slate-700 dark:text-slate-300">{t('crop_health_status')} ({crop?.overall_health})</span>
                                            <span className="text-green-600 font-medium">{t('monitored')}</span>
                                        </div>
                                        {crop && crop.water_stress_index > 0.5 && (
                                            <div className="flex justify-between items-center bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 rounded">
                                                <span className="text-slate-700 dark:text-slate-300">{t('water_stress')} ({crop.water_stress_index})</span>
                                                <span className="text-orange-600 font-medium">{t('negative')}</span>
                                            </div>
                                        )}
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
