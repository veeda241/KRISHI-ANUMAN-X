import { useState, useEffect } from 'react'
import { getCropRecommendation, getSensorData } from '../services/api'
import { getPreference } from '../services/offline'
import { t } from '../services/voice'

// Dictionary of crop emojis to make UI more visceral
const CROP_ICONS = {
    rice: '🌾', maize: '🌽', cotton: '☁️', wheat: '🌾', chickpea: '🌰',
    apple: '🍎', sugarcane: '🎋', coffee: '☕', kidneybeans: '🫘',
    default: '🌱'
}

export default function CropRecommendationPage() {
    const lang = getPreference('lang', 'en')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)

    // Initial state maps nicely with the AgriSens dataset features
    const [inputs, setInputs] = useState({
        nitrogen: '',
        phosphorus: '',
        potassium: '',
        temperature: '',
        humidity: '',
        ph: '',
        rainfall: ''
    })

    // Prefill with simulated live sensor data when component mounts
    useEffect(() => {
        const fetchSensors = async () => {
            try {
                const live = await getSensorData()
                setInputs(prev => ({
                    ...prev,
                    nitrogen: live.soil.nitrogen,
                    phosphorus: live.soil.phosphorus,
                    potassium: live.soil.potassium,
                    ph: live.soil.ph,
                    temperature: live.weather.temperature,
                    humidity: live.weather.humidity,
                    rainfall: live.weather.rainfall || 100 // default to moderate rain if not provided
                }))
            } catch (e) {
                console.warn("Could not fetch live sensor data for prefill.")
            }
        }
        fetchSensors()
    }, [])

    const handleChange = (e) => {
        setInputs({
            ...inputs,
            [e.target.name]: e.target.value
        })
    }

    const handlePredict = async (e) => {
        e.preventDefault()
        setLoading(true)
        setResult(null)

        try {
            const response = await getCropRecommendation(
                inputs.nitrogen || 0,
                inputs.phosphorus || 0,
                inputs.potassium || 0,
                inputs.temperature || 25,
                inputs.humidity || 60,
                inputs.ph || 6.5,
                inputs.rainfall || 100
            )
            setResult(response)
        } catch (err) {
            setResult({ success: false, error: 'Could not connect to the engine.' })
        }
        setLoading(false)
    }

    const getCropIcon = (cropName) => {
        const name = cropName.toLowerCase().trim()
        for (const [key, icon] of Object.entries(CROP_ICONS)) {
            if (name.includes(key)) return icon
        }
        return CROP_ICONS.default
    }

    return (
        <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-slate-50 dark:bg-slate-950 relative">

            {/* Header */}
            <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">🌱</span>
                    <div>
                        <h1 className="text-lg font-black text-slate-900 dark:text-white">Smart Crop Recommender</h1>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            Live sensor sync active
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">

                {/* Results Card */}
                {result && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {result.success ? (
                            <div className="bg-primary/10 border-2 border-primary rounded-2xl p-6 text-center shadow-lg relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
                                <h3 className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                                    Best Crop for your Field
                                </h3>
                                <div className="text-7xl mb-4 bounce-animation">
                                    {getCropIcon(result.crop)}
                                </div>
                                <h2 className="text-4xl font-black text-slate-900 dark:text-white capitalize mb-1">
                                    {result.crop}
                                </h2>
                                <div className="mt-4 inline-flex items-center gap-2 bg-white dark:bg-slate-800 rounded-lg px-3 py-1.5 shadow-sm text-xs">
                                    <span className="text-primary font-bold">🤖 {result.model}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 text-center">
                                <span className="text-4xl block mb-2">❌</span>
                                <p className="text-red-700 font-bold">{result.error}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Form Guide */}
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3 flex gap-3">
                    <span className="text-xl">💡</span>
                    <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed font-medium">
                        These values are auto-filled from your live field sensors. You can adjust them manually to test "what-if" scenarios for future seasons.
                    </p>
                </div>

                {/* Input Form */}
                <form onSubmit={handlePredict} className="space-y-4">

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                        <h3 className="font-bold text-sm mb-3 text-slate-900 dark:text-white flex items-center gap-2">
                            🧪 Soil Nutrients (NPK)
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Nitrogen (N)</label>
                                <input type="number" name="nitrogen" value={inputs.nitrogen} onChange={handleChange}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm p-2.5 outline-none focus:ring-2 focus:ring-primary" placeholder="0 - 140" />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Phosphorus (P)</label>
                                <input type="number" name="phosphorus" value={inputs.phosphorus} onChange={handleChange}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm p-2.5 outline-none focus:ring-2 focus:ring-primary" placeholder="0 - 145" />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Potassium (K)</label>
                                <input type="number" name="potassium" value={inputs.potassium} onChange={handleChange}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm p-2.5 outline-none focus:ring-2 focus:ring-primary" placeholder="0 - 205" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                        <h3 className="font-bold text-sm mb-3 text-slate-900 dark:text-white flex items-center gap-2">
                            🌤️ Environmental Factors
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 flex items-center gap-1">🌡️ Temp (°C)</label>
                                <input type="number" step="0.1" name="temperature" value={inputs.temperature} onChange={handleChange}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm p-2.5 outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 flex items-center gap-1">💦 Humidity (%)</label>
                                <input type="number" step="0.1" name="humidity" value={inputs.humidity} onChange={handleChange}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm p-2.5 outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 flex items-center gap-1">⚗️ Soil pH</label>
                                <input type="number" step="0.1" name="ph" value={inputs.ph} onChange={handleChange}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm p-2.5 outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 flex items-center gap-1">🌧️ Rainfall (mm)</label>
                                <input type="number" step="0.1" name="rainfall" value={inputs.rainfall} onChange={handleChange}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm p-2.5 outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                        </div>
                    </div>

                    <div className="pt-2" />

                </form>
            </div>

            {/* Bottom Bar - Big action button */}
            <div className="bg-white dark:bg-slate-900 border-t-2 border-slate-200 dark:border-slate-800 px-4 py-3 shadow-2xl z-20 mt-auto">
                <button
                    onClick={handlePredict}
                    disabled={loading}
                    className="w-full min-h-[56px] bg-primary text-slate-900 rounded-xl text-lg font-black flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg disabled:opacity-70"
                >
                    {loading ? (
                        <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <>🤖 Ask AI For Recommendation</>
                    )}
                </button>
            </div>

        </div>
    )
}
