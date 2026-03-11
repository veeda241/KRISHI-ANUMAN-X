import { useState } from 'react'
import { speakText } from '../services/voice'
import { useLang } from '../services/LanguageContext'

const CROP_DEFAULTS = {
    wheat: { yield: 20, price: 2275, pesticide: 2800, fertilizer: 2500, water: 1500, labor: 2000 },
    rice: { yield: 25, price: 2183, pesticide: 3200, fertilizer: 3000, water: 2000, labor: 2500 },
    cotton: { yield: 8, price: 6620, pesticide: 4500, fertilizer: 3500, water: 1800, labor: 3000 },
    maize: { yield: 22, price: 2090, pesticide: 2200, fertilizer: 2000, water: 1200, labor: 1800 },
    sugarcane: { yield: 350, price: 315, pesticide: 3000, fertilizer: 4000, water: 3000, labor: 3500 },
    soybean: { yield: 12, price: 4600, pesticide: 2500, fertilizer: 2200, water: 1000, labor: 1500 },
    chickpea: { yield: 10, price: 5440, pesticide: 1800, fertilizer: 1800, water: 800, labor: 1200 },
    mustard: { yield: 8, price: 5650, pesticide: 2000, fertilizer: 2000, water: 1000, labor: 1500 },
}

export default function ROICalculatorPage() {
    const { lang, t } = useLang()
    const [area, setArea] = useState(5)
    const [crop, setCrop] = useState('wheat')
    const [result, setResult] = useState(null)
    const [calculating, setCalculating] = useState(false)

    const defaults = CROP_DEFAULTS[crop] || CROP_DEFAULTS.wheat

    const calculate = async () => {
        setCalculating(true)
        try {
            const res = await fetch('/api/roi-calculator', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    farm_area: area,
                    crop_type: crop,
                    current_yield: defaults.yield,
                    pesticide_cost: defaults.pesticide,
                    fertilizer_cost: defaults.fertilizer,
                    water_cost: defaults.water,
                    labor_cost: defaults.labor,
                    market_price: defaults.price,
                }),
            })
            const data = await res.json()
            setResult(data)

            // Speak the result
            if (data.success) {
                speakText(
                    `Your total savings would be ${data.savings_total_farm} per season across ${area} acres. Annual projection is ${data.annual_projection}.`,
                    lang
                )
            }
        } catch {
            setResult({ success: false, error: 'Cannot connect to backend' })
        }
        setCalculating(false)
    }

    return (
        <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-slate-50 dark:bg-slate-950">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">💰</span>
                    <div>
                        <h1 className="text-lg font-black text-slate-900 dark:text-white">{t('roi_title')}</h1>
                        <p className="text-xs text-slate-500">{t('see_savings')}</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {/* Input Section */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
                    <h3 className="font-bold text-sm flex items-center gap-2">{t('farm_details')}</h3>

                    {/* Farm Area */}
                    <div>
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                            {t('farm_area')}
                        </label>
                        <input
                            type="range"
                            min="1" max="100" value={area}
                            onChange={(e) => setArea(Number(e.target.value))}
                            className="w-full accent-primary"
                        />
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                            <span>1 acre</span>
                            <span className="text-lg font-black text-primary">{area} acres</span>
                            <span>100 acres</span>
                        </div>
                    </div>

                    {/* Crop Type */}
                    <div>
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block">
                            {t('select_crop')}
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                            {Object.keys(CROP_DEFAULTS).map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setCrop(c)}
                                    className={`py-3 rounded-xl text-xs font-bold capitalize transition-all active:scale-95 ${
                                        crop === c
                                            ? 'bg-primary text-slate-900 shadow-md'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                    {c === 'wheat' ? '🌾' : c === 'rice' ? '🍚' : c === 'cotton' ? '🏵️' :
                                     c === 'maize' ? '🌽' : c === 'sugarcane' ? '🎋' : c === 'soybean' ? '🫘' :
                                     c === 'chickpea' ? '🟤' : '🌿'} {c}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Current Costs Summary */}
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                        <h4 className="text-xs font-bold text-slate-500 mb-2">{t('current_costs')}</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex justify-between"><span className="text-slate-600 dark:text-slate-400">{t('pesticide')}:</span> <span className="font-bold">₹{defaults.pesticide.toLocaleString()}</span></div>
                            <div className="flex justify-between"><span className="text-slate-600 dark:text-slate-400">{t('fertilizer')}:</span> <span className="font-bold">₹{defaults.fertilizer.toLocaleString()}</span></div>
                            <div className="flex justify-between"><span className="text-slate-600 dark:text-slate-400">{t('water')}:</span> <span className="font-bold">₹{defaults.water.toLocaleString()}</span></div>
                            <div className="flex justify-between"><span className="text-slate-600 dark:text-slate-400">{t('labor')}:</span> <span className="font-bold">₹{defaults.labor.toLocaleString()}</span></div>
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm">
                            <span className="text-slate-600 dark:text-slate-400">{t('yield_label')}:</span>
                            <span className="font-bold">{defaults.yield} qtl/acre @ ₹{defaults.price.toLocaleString()}/qtl</span>
                        </div>
                    </div>
                </div>

                {/* Results */}
                {result && result.success && (
                    <div className="space-y-3 animate-fade-in">
                        {/* Big Number — Total Savings */}
                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-center text-white shadow-lg">
                            <p className="text-sm font-medium opacity-80">{t('total_savings_season')}</p>
                            <p className="text-4xl font-black mt-1">{result.savings_total_farm}</p>
                            <p className="text-sm mt-2 opacity-90">{t('across')} {area} {t('acres_of')} {crop}</p>
                            <div className="mt-3 pt-3 border-t border-white/20">
                                <p className="text-xs opacity-70">{t('annual_projection')}</p>
                                <p className="text-2xl font-black">{result.annual_projection}</p>
                            </div>
                        </div>

                        {/* Per-Acre Breakdown */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                            <h3 className="font-bold text-sm mb-3">{t('savings_breakdown')}</h3>
                            <div className="space-y-3">
                                {[
                                    { label: t('pesticide_reduction'), value: result.savings_per_acre.pesticide_reduction, pct: result.percentages.pesticide_reduction, color: 'bg-red-500' },
                                    { label: t('yield_improvement'), value: result.savings_per_acre.yield_improvement, pct: result.percentages.yield_improvement, color: 'bg-green-500' },
                                    { label: t('water_saving'), value: result.savings_per_acre.water_saving, pct: result.percentages.water_saving, color: 'bg-blue-500' },
                                    { label: t('fertilizer_saving'), value: result.savings_per_acre.fertilizer_saving, pct: result.percentages.fertilizer_saving, color: 'bg-amber-500' },
                                    { label: t('labor_saving'), value: result.savings_per_acre.labor_saving, pct: result.percentages.labor_saving, color: 'bg-purple-500' },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="flex-1">
                                            <div className="flex justify-between mb-1">
                                                <span className="text-sm text-slate-700 dark:text-slate-300">{item.label}</span>
                                                <span className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</span>
                                            </div>
                                            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div className={`h-full ${item.color} rounded-full transition-all duration-1000`}
                                                     style={{ width: item.pct }} />
                                            </div>
                                        </div>
                                        <span className="text-xs font-bold text-slate-500 w-10 text-right">{item.pct}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                                <span className="font-bold text-slate-900 dark:text-white">{t('total_per_acre')}</span>
                                <span className="text-xl font-black text-primary">{result.savings_per_acre.total}</span>
                            </div>
                        </div>

                        {/* Research Citation */}
                        <div className="bg-blue-50 dark:bg-blue-950/30 rounded-xl p-3 border border-blue-200 dark:border-blue-800">
                            <p className="text-xs text-blue-700 dark:text-blue-300">
                                📊 <strong>{t('data_source')}:</strong> {t('data_source_desc')}
                            </p>
                        </div>

                        {/* Call to Action */}
                        <div className="bg-primary/10 border-2 border-primary rounded-2xl p-4 text-center">
                            <p className="text-lg font-black text-slate-900 dark:text-white">{t('start_saving')}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                                Use our Disease Scanner and Crop Advisor for free — no hardware needed, works on any Android phone!
                            </p>
                        </div>
                    </div>
                )}

                {result && !result.success && (
                    <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 text-center">
                        <span className="text-4xl block mb-2">❌</span>
                        <p className="text-red-700 font-bold">{result.error || t('calculation_failed')}</p>
                    </div>
                )}
            </div>

            {/* Bottom CTA */}
            <div className="bg-white dark:bg-slate-900 border-t-2 border-slate-200 dark:border-slate-800 px-4 py-3 shadow-2xl z-20 mt-auto">
                <button
                    onClick={calculate}
                    disabled={calculating}
                    className="w-full min-h-[56px] bg-primary text-slate-900 rounded-xl text-lg font-black flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg disabled:opacity-60"
                >
                    {calculating ? (
                        <>
                            <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                            {t('calculating')}
                        </>
                    ) : (
                        <>{t('calculate_savings')}</>
                    )}
                </button>
            </div>
        </div>
    )
}
