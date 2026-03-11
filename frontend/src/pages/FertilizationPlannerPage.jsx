import { useState, useEffect } from 'react'
import { getSensorData, getFieldZones } from '../services/api'

export default function FertilizationPlannerPage() {
    const [soil, setSoil] = useState(null)
    const [zones, setZones] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const load = async () => {
            try {
                const [sd, z] = await Promise.all([getSensorData(), getFieldZones()])
                setSoil(sd.soil)
                setZones(z)
            } catch { /* offline */ }
            setLoading(false)
        }
        load()
        const interval = setInterval(load, 15000)
        return () => clearInterval(interval)
    }, [])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    // Calendar days for current month
    const now = new Date()
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay()

    // Simulated fertilization events based on real soil data
    const getEvents = () => {
        if (!soil) return {}
        const events = {}
        // If nitrogen is low, schedule nitrogen fertilization early
        if (soil.nitrogen < 40) {
            events[5] = { label: 'N-fertilizer', color: 'bg-primary', type: 'Urea Application' }
            events[12] = { label: 'N-boost', color: 'bg-primary', type: 'Nitrogen Boost' }
        }
        if (soil.phosphorus < 30) {
            events[8] = { label: 'P-fertilizer', color: 'bg-blue-500', type: 'DAP Application' }
        }
        if (soil.potassium < 35) {
            events[15] = { label: 'K-fertilizer', color: 'bg-indigo-500', type: 'MOP Application' }
        }
        // Regular foliar
        events[20] = { label: 'Foliar spray', color: 'bg-amber-500', type: 'Micronutrient Spray' }
        events[now.getDate()] = { label: 'Today', color: 'bg-rose-500', type: 'Current Day' }
        return events
    }

    const events = getEvents()

    const nitrogenStatus = soil ? (soil.nitrogen >= 40 ? 'Optimal' : soil.nitrogen >= 25 ? 'Low' : 'Critical') : 'N/A'
    const phosphorusStatus = soil ? (soil.phosphorus >= 25 ? 'Optimal' : soil.phosphorus >= 15 ? 'Low' : 'Critical') : 'N/A'
    const potassiumStatus = soil ? (soil.potassium >= 35 ? 'Optimal' : soil.potassium >= 20 ? 'Low' : 'Critical') : 'N/A'

    return (
        <div className="p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-wrap justify-between items-end gap-3 mb-6">
                    <div>
                        <h1 className="text-slate-900 dark:text-slate-100 text-3xl font-bold">AI Fertilization Planner</h1>
                        <p className="text-slate-500 text-sm mt-1">
                            Schedule optimized from live soil nutrient readings {soil && `• N: ${soil.nitrogen} P: ${soil.phosphorus} K: ${soil.potassium}`}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg text-sm">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <span className="text-slate-700 font-medium">Live Soil Data</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Calendar */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-lg">
                                {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                            </h2>
                            <div className="flex gap-2">
                                <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"><span className="material-symbols-outlined text-lg">chevron_left</span></button>
                                <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"><span className="material-symbols-outlined text-lg">chevron_right</span></button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                                <div key={d} className="text-center text-xs font-bold text-slate-400 py-2">{d}</div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                            {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
                            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                                const ev = events[day]
                                const isToday = day === now.getDate()
                                return (
                                    <div key={day} className={`min-h-[60px] p-1 rounded-lg border text-center relative ${isToday ? 'border-primary bg-primary/5' : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50'
                                        }`}>
                                        <span className={`text-xs font-medium ${isToday ? 'text-primary font-bold' : 'text-slate-600'}`}>{day}</span>
                                        {ev && ev.type !== 'Current Day' && (
                                            <div className={`mt-1 ${ev.color} text-white text-[9px] rounded px-1 py-0.5 truncate font-medium`}>
                                                {ev.label}
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Sidebar - Soil Nutrients */}
                    <div className="space-y-6">
                        {/* Nutrient Profile from live data */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
                            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">science</span>
                                Live Soil Nutrient Profile
                            </h2>
                            {soil ? (
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-slate-500">Nitrogen (N)</span>
                                            <span className={`font-bold ${nitrogenStatus === 'Critical' ? 'text-red-500' : nitrogenStatus === 'Low' ? 'text-amber-500' : 'text-primary'}`}>
                                                {soil.nitrogen} mg/kg ({nitrogenStatus})
                                            </span>
                                        </div>
                                        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${nitrogenStatus === 'Critical' ? 'bg-red-500' : nitrogenStatus === 'Low' ? 'bg-amber-500' : 'bg-primary'}`}
                                                style={{ width: `${Math.min(100, (soil.nitrogen / 60) * 100)}%` }} />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-slate-500">Phosphorus (P)</span>
                                            <span className={`font-bold ${phosphorusStatus === 'Critical' ? 'text-red-500' : phosphorusStatus === 'Low' ? 'text-amber-500' : 'text-primary'}`}>
                                                {soil.phosphorus} mg/kg ({phosphorusStatus})
                                            </span>
                                        </div>
                                        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${phosphorusStatus === 'Critical' ? 'bg-red-500' : phosphorusStatus === 'Low' ? 'bg-amber-500' : 'bg-blue-500'}`}
                                                style={{ width: `${Math.min(100, (soil.phosphorus / 40) * 100)}%` }} />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-slate-500">Potassium (K)</span>
                                            <span className={`font-bold ${potassiumStatus === 'Critical' ? 'text-red-500' : potassiumStatus === 'Low' ? 'text-amber-500' : 'text-primary'}`}>
                                                {soil.potassium} mg/kg ({potassiumStatus})
                                            </span>
                                        </div>
                                        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${potassiumStatus === 'Critical' ? 'bg-red-500' : potassiumStatus === 'Low' ? 'bg-amber-500' : 'bg-indigo-500'}`}
                                                style={{ width: `${Math.min(100, (soil.potassium / 50) * 100)}%` }} />
                                        </div>
                                    </div>
                                    <div className="pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-3 text-xs">
                                        <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">
                                            <p className="text-slate-400">pH</p>
                                            <p className="font-bold">{soil.ph}</p>
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">
                                            <p className="text-slate-400">Organic Carbon</p>
                                            <p className="font-bold">{soil.organic_carbon}%</p>
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">
                                            <p className="text-slate-400">EC</p>
                                            <p className="font-bold">{soil.ec} dS/m</p>
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">
                                            <p className="text-slate-400">Moisture</p>
                                            <p className="font-bold">{soil.moisture}%</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-400">No soil data available</p>
                            )}
                        </div>

                        {/* AI Recommendations */}
                        <div className="bg-gradient-to-br from-primary/10 to-transparent rounded-xl border border-primary/20 p-6">
                            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">smart_toy</span>
                                AI Schedule Suggestions
                            </h2>
                            <div className="space-y-3">
                                {soil && soil.nitrogen < 40 && (
                                    <div className="bg-white dark:bg-slate-900/80 p-3 rounded-lg border-l-3 border-primary">
                                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Apply Urea (46-0-0)</p>
                                        <p className="text-xs text-slate-500 mt-1">Nitrogen low at {soil.nitrogen} mg/kg. Apply 50kg/ha within 5 days.</p>
                                    </div>
                                )}
                                {soil && soil.phosphorus < 30 && (
                                    <div className="bg-white dark:bg-slate-900/80 p-3 rounded-lg border-l-3 border-blue-500">
                                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Apply DAP (18-46-0)</p>
                                        <p className="text-xs text-slate-500 mt-1">Phosphorus at {soil.phosphorus} mg/kg. Schedule application within 8 days.</p>
                                    </div>
                                )}
                                {soil && soil.potassium < 35 && (
                                    <div className="bg-white dark:bg-slate-900/80 p-3 rounded-lg border-l-3 border-indigo-500">
                                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Apply MOP (0-0-60)</p>
                                        <p className="text-xs text-slate-500 mt-1">Potassium at {soil.potassium} mg/kg. Apply 30kg/ha within 15 days.</p>
                                    </div>
                                )}
                                <div className="bg-white dark:bg-slate-900/80 p-3 rounded-lg border-l-3 border-amber-500">
                                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Foliar Micronutrient Spray</p>
                                    <p className="text-xs text-slate-500 mt-1">Scheduled for day 20. Apply zinc + boron compound.</p>
                                </div>
                            </div>
                        </div>

                        {/* Cost Estimator */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
                            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">payments</span>
                                Cost Estimator
                            </h2>
                            <div className="space-y-2 text-sm">
                                {soil && soil.nitrogen < 40 && (
                                    <div className="flex justify-between"><span className="text-slate-500">Urea (50kg × ₹450)</span><span className="font-bold">₹22,500</span></div>
                                )}
                                {soil && soil.phosphorus < 30 && (
                                    <div className="flex justify-between"><span className="text-slate-500">DAP (40kg × ₹1,350)</span><span className="font-bold">₹54,000</span></div>
                                )}
                                {soil && soil.potassium < 35 && (
                                    <div className="flex justify-between"><span className="text-slate-500">MOP (30kg × ₹850)</span><span className="font-bold">₹25,500</span></div>
                                )}
                                <div className="flex justify-between"><span className="text-slate-500">Foliar spray</span><span className="font-bold">₹4,500</span></div>
                                <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-2 mt-2">
                                    <span className="font-bold text-slate-900 dark:text-slate-100">Estimated Total</span>
                                    <span className="font-bold text-primary text-lg">
                                        ₹{((soil && soil.nitrogen < 40 ? 22500 : 0) + (soil && soil.phosphorus < 30 ? 54000 : 0) + (soil && soil.potassium < 35 ? 25500 : 0) + 4500).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
