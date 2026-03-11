import { useState, useEffect } from 'react'
import { getSensorData, getAlerts } from '../services/api'

export default function LivestockMonitoringPage() {
    const [weather, setWeather] = useState(null)
    const [alerts, setAlerts] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const load = async () => {
            try {
                const [sd, a] = await Promise.all([getSensorData(), getAlerts()])
                setWeather(sd.weather)
                setAlerts(a)
            } catch { /* offline */ }
            setLoading(false)
        }
        load()
        const interval = setInterval(load, 12000)
        return () => clearInterval(interval)
    }, [])

    // Simulated livestock data (would be its own API in production)
    const livestock = [
        { id: 'COW-0012', name: 'Laxmi', type: '🐄', breed: 'Holstein', temp: 38.6, heartRate: 72, status: 'Healthy', statusColor: 'bg-green-100 text-green-800', gps: { x: '25%', y: '30%' } },
        { id: 'COW-0034', name: 'Gauri', type: '🐄', breed: 'Jersey', temp: 39.2, heartRate: 88, status: 'Observation', statusColor: 'bg-amber-100 text-amber-800', gps: { x: '55%', y: '45%' } },
        { id: 'BUF-0007', name: 'Kalu', type: '🐃', breed: 'Murrah', temp: 38.8, heartRate: 65, status: 'Healthy', statusColor: 'bg-green-100 text-green-800', gps: { x: '70%', y: '60%' } },
        { id: 'GOT-0021', name: 'Chinni', type: '🐐', breed: 'Boer', temp: 39.8, heartRate: 95, status: 'Critical', statusColor: 'bg-red-100 text-red-800', gps: { x: '40%', y: '70%' } },
        { id: 'COW-0055', name: 'Sundari', type: '🐄', breed: 'Sahiwal', temp: 38.5, heartRate: 68, status: 'Healthy', statusColor: 'bg-green-100 text-green-800', gps: { x: '85%', y: '25%' } },
    ]

    const healthyCt = livestock.filter(l => l.status === 'Healthy').length
    const observeCt = livestock.filter(l => l.status === 'Observation').length
    const criticalCt = livestock.filter(l => l.status === 'Critical').length

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="p-8 space-y-6">
            {/* Status Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                    <p className="text-sm text-slate-500">Total Livestock</p>
                    <h3 className="text-3xl font-bold mt-1">{livestock.length}</h3>
                    <p className="text-xs text-primary mt-1">Actively tracked</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                    <p className="text-sm text-slate-500">Healthy</p>
                    <h3 className="text-3xl font-bold text-green-600 mt-1">{healthyCt}</h3>
                    <p className="text-xs text-slate-400 mt-1">{((healthyCt / livestock.length) * 100).toFixed(0)}% of herd</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                    <p className="text-sm text-slate-500">Under Observation</p>
                    <h3 className="text-3xl font-bold text-amber-500 mt-1">{observeCt}</h3>
                    <p className="text-xs text-slate-400 mt-1">Monitoring closely</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                    <p className="text-sm text-slate-500">Critical Alerts</p>
                    <h3 className="text-3xl font-bold text-red-500 mt-1">{criticalCt}</h3>
                    <p className="text-xs text-red-400 mt-1">Immediate attention</p>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* GPS Map */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">location_on</span>
                            Real-Time GPS Tracking
                        </h3>
                        {weather && <span className="text-xs text-slate-500">{weather.temperature}°C | {weather.humidity}% humidity</span>}
                    </div>
                    <div className="relative h-[350px] bg-gradient-to-br from-green-50 to-emerald-50 dark:from-slate-800 dark:to-slate-900 m-4 rounded-xl overflow-hidden border border-green-100 dark:border-slate-700">
                        {/* Pasture grid */}
                        <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 opacity-20">
                            {Array.from({ length: 16 }).map((_, i) => (
                                <div key={i} className="border border-green-300 dark:border-slate-600" />
                            ))}
                        </div>
                        {/* GPS markers */}
                        {livestock.map(animal => (
                            <div key={animal.id} className="absolute flex flex-col items-center" style={{ left: animal.gps.x, top: animal.gps.y, transform: 'translate(-50%, -50%)' }}>
                                <div className={`text-2xl cursor-pointer hover:scale-125 transition-transform ${animal.status === 'Critical' ? 'animate-pulse' : ''}`} title={`${animal.name} (${animal.id})`}>
                                    {animal.type}
                                </div>
                                <div className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm ${animal.status === 'Healthy' ? 'bg-green-500 text-white' :
                                        animal.status === 'Observation' ? 'bg-amber-500 text-white' : 'bg-red-500 text-white'
                                    }`}>{animal.name}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Animal Vitals Table */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">monitor_heart</span>
                            Animal Vitals
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                <tr>
                                    <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Animal</th>
                                    <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Breed</th>
                                    <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Temp</th>
                                    <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Heart Rate</th>
                                    <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {livestock.map(animal => (
                                    <tr key={animal.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                        <td className="px-4 py-3 font-medium">
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">{animal.type}</span>
                                                <div>
                                                    <p className="font-bold text-slate-900 dark:text-slate-100">{animal.name}</p>
                                                    <p className="text-[10px] text-slate-400">{animal.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{animal.breed}</td>
                                        <td className="px-4 py-3">
                                            <span className={`font-bold ${animal.temp > 39.5 ? 'text-red-500' : animal.temp > 39.0 ? 'text-amber-500' : 'text-slate-900 dark:text-slate-100'}`}>
                                                {animal.temp}°C
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`font-bold ${animal.heartRate > 90 ? 'text-red-500' : 'text-slate-900 dark:text-slate-100'}`}>
                                                {animal.heartRate} bpm
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${animal.statusColor}`}>{animal.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Environmental Conditions from live weather */}
            {weather && (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">partly_cloudy_day</span>
                        Pasture Environment (Live Sensors)
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg text-center">
                            <span className="material-symbols-outlined text-amber-500 text-2xl">device_thermostat</span>
                            <p className="text-xs text-slate-500 mt-1">Temperature</p>
                            <p className="text-lg font-bold">{weather.temperature}°C</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg text-center">
                            <span className="material-symbols-outlined text-blue-500 text-2xl">water_drop</span>
                            <p className="text-xs text-slate-500 mt-1">Humidity</p>
                            <p className="text-lg font-bold">{weather.humidity}%</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg text-center">
                            <span className="material-symbols-outlined text-slate-500 text-2xl">air</span>
                            <p className="text-xs text-slate-500 mt-1">Wind</p>
                            <p className="text-lg font-bold">{weather.wind_speed} km/h</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg text-center">
                            <span className="material-symbols-outlined text-amber-400 text-2xl">sunny</span>
                            <p className="text-xs text-slate-500 mt-1">UV Index</p>
                            <p className="text-lg font-bold">{weather.uv_index}</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg text-center">
                            <span className="material-symbols-outlined text-cyan-500 text-2xl">rainy</span>
                            <p className="text-xs text-slate-500 mt-1">Rainfall</p>
                            <p className="text-lg font-bold">{weather.rainfall} mm</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
