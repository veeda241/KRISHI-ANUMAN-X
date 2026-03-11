import { useState, useEffect } from 'react'
import { getSensorData, getHistoricalData } from '../services/api'
import { useLang } from '../services/LanguageContext'

export default function SensorNetworkPage() {
    const { t } = useLang()
    const [sensorData, setSensorData] = useState(null)
    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('all')

    const fetchData = async () => {
        try {
            const [sensors, hist] = await Promise.all([getSensorData(), getHistoricalData(12)])
            setSensorData(sensors)
            setHistory(hist)
        } catch { /* ignore */ }
        setLoading(false)
    }

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 8000)
        return () => clearInterval(interval)
    }, [])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (!sensorData) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 max-w-md text-center">
                    <span className="material-symbols-outlined text-amber-500 text-4xl mb-3">sensors_off</span>
                    <h3 className="text-lg font-bold text-amber-800 mb-2">{t('sensor_offline')}</h3>
                    <p className="text-amber-600 text-sm">{t('start_flask')}</p>
                    <button onClick={() => { setLoading(true); fetchData() }} className="mt-4 bg-amber-500 text-white px-4 py-2 rounded-lg text-sm font-bold">{t('retry')}</button>
                </div>
            </div>
        )
    }

    const { soil, weather, crop } = sensorData

    const soilSensors = [
        {
            name: 'Soil Moisture Probe', id: 'SMP-001', icon: 'water_drop', iconBg: 'bg-blue-100 text-blue-800',
            metrics: [
                { label: 'Moisture', value: `${soil.moisture}%`, icon: 'water_drop' },
                { label: 'pH', value: soil.ph, icon: 'science' },
                { label: 'EC', value: `${soil.ec} dS/m`, icon: 'bolt' },
            ]
        },
        {
            name: 'Soil Nutrient Analyzer', id: 'SNA-002', icon: 'grass', iconBg: 'bg-green-100 text-green-800',
            metrics: [
                { label: 'Nitrogen', value: `${soil.nitrogen} mg/kg`, icon: 'grass' },
                { label: 'Phosphorus', value: `${soil.phosphorus} mg/kg`, icon: 'compost' },
                { label: 'Potassium', value: `${soil.potassium} mg/kg`, icon: 'science' },
            ]
        },
        {
            name: 'Soil Temp Sensor', id: 'STS-003', icon: 'device_thermostat', iconBg: 'bg-orange-100 text-orange-800',
            metrics: [
                { label: 'Temp', value: `${soil.temperature}°C`, icon: 'device_thermostat' },
                { label: 'Organic C', value: `${soil.organic_carbon}%`, icon: 'eco' },
                { label: 'Status', value: 'Active', icon: 'check_circle' },
            ]
        },
    ]

    const weatherSensors = [
        {
            name: 'Weather Station', id: 'WS-101', icon: 'partly_cloudy_day', iconBg: 'bg-indigo-100 text-indigo-800',
            metrics: [
                { label: 'Temperature', value: `${weather.temperature}°C`, icon: 'device_thermostat' },
                { label: 'Humidity', value: `${weather.humidity}%`, icon: 'water_drop' },
                { label: 'Pressure', value: `${weather.pressure} hPa`, icon: 'compress' },
            ]
        },
        {
            name: 'Wind & Light Sensor', id: 'WLS-102', icon: 'air', iconBg: 'bg-cyan-100 text-cyan-800',
            metrics: [
                { label: 'Wind', value: `${weather.wind_speed} km/h ${weather.wind_direction}`, icon: 'air' },
                { label: 'Light', value: `${Math.round(weather.light_intensity)} lux`, icon: 'light_mode' },
                { label: 'UV Index', value: weather.uv_index, icon: 'sunny' },
            ]
        },
    ]

    const cropSensors = [
        {
            name: 'NDVI Camera Array', id: 'NCA-201', icon: 'monitoring', iconBg: 'bg-emerald-100 text-emerald-800',
            metrics: [
                { label: 'NDVI', value: crop.ndvi, icon: 'eco' },
                { label: 'GNDVI', value: crop.gndvi, icon: 'grass' },
                { label: 'Health', value: crop.overall_health, icon: 'favorite' },
            ]
        },
        {
            name: 'Canopy Thermal Sensor', id: 'CTS-202', icon: 'thermostat', iconBg: 'bg-red-100 text-red-800',
            metrics: [
                { label: 'Canopy', value: `${crop.canopy_temperature}°C`, icon: 'device_thermostat' },
                { label: 'Water Stress', value: crop.water_stress_index, icon: 'water_drop' },
                { label: 'LAI', value: crop.lai, icon: 'forest' },
            ]
        },
    ]

    const allSensors = [...soilSensors, ...weatherSensors, ...cropSensors]

    const tabs = [
        { key: 'all', label: t('all_sensors'), count: allSensors.length },
        { key: 'soil', label: t('soil_probes'), count: soilSensors.length },
        { key: 'weather', label: t('weather'), count: weatherSensors.length },
        { key: 'crop', label: t('crop_sensors'), count: cropSensors.length },
    ]

    const displayed = activeTab === 'all' ? allSensors :
        activeTab === 'soil' ? soilSensors :
            activeTab === 'weather' ? weatherSensors : cropSensors

    return (
        <div className="p-8">
            <div className="max-w-[1200px] mx-auto">
                {/* Header */}
                <div className="flex flex-wrap justify-between gap-3 mb-4">
                    <div>
                        <h1 className="text-slate-900 dark:text-slate-100 text-3xl font-bold leading-tight">{t('sensor_network')}</h1>
                        <p className="text-slate-500 text-sm flex items-center gap-2 mt-1">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            {t('live_data_from')} • Last: {sensorData.timestamp}
                        </p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="bg-white dark:bg-slate-900 px-4 pt-2 shadow-sm border-b border-slate-200 mb-6 rounded-t-xl">
                    <div className="flex gap-8">
                        {tabs.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex items-center justify-center pb-3 pt-2 ${activeTab === tab.key
                                        ? 'border-b-2 border-primary text-slate-900 dark:text-slate-100'
                                        : 'border-b-2 border-transparent hover:border-slate-300 text-slate-500 hover:text-slate-800'
                                    } transition-all`}
                            >
                                <span className={`text-sm ${activeTab === tab.key ? 'font-bold' : 'font-medium'}`}>{tab.label}</span>
                                <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${activeTab === tab.key ? 'bg-primary/20 text-slate-800' : 'bg-slate-100 text-slate-600'
                                    }`}>{tab.count}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Sensor Cards */}
                    <div className="flex flex-col gap-4">
                        <h2 className="text-lg font-bold">{t('active_devices')}</h2>
                        {displayed.map((s) => (
                            <div key={s.id} className="flex flex-col p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 hover:border-primary/50 transition-colors">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`${s.iconBg} p-2 rounded-lg`}>
                                            <span className="material-symbols-outlined">{s.icon}</span>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-sm">{s.name}</h3>
                                            <p className="text-xs text-slate-500">ID: {s.id}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 bg-green-100 text-green-800 px-2 py-1 rounded-md text-xs font-bold">
                                        <span className="material-symbols-outlined text-[14px]">wifi</span> {t('online')}
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-700 pt-3">
                                    {s.metrics.map((m) => (
                                        <div key={m.label} className="flex flex-col">
                                            <span className="text-slate-500 text-xs mb-1 flex items-center gap-1">
                                                <span className="material-symbols-outlined text-[14px]">{m.icon}</span> {m.label}
                                            </span>
                                            <span className="text-slate-900 dark:text-slate-100 font-bold text-sm">{m.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* History Chart Area */}
                    <div className="flex flex-col gap-4">
                        <h2 className="text-lg font-bold">{t('historical_data')}</h2>
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6">
                            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">{t('temp_humidity_trend')}</h3>
                            {history.length > 0 ? (
                                <div className="space-y-4">
                                    <div className="flex items-end gap-1 h-32">
                                        {history.slice(-24).map((point, i) => (
                                            <div key={i} className="flex-1 flex flex-col items-center gap-1" title={`${point.timestamp}: ${point.temperature}°C`}>
                                                <div className="w-full bg-primary/60 rounded-t-sm" style={{ height: `${Math.max(5, (point.temperature / 50) * 100)}%` }} />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between text-[10px] text-slate-400">
                                        <span>{history[0]?.timestamp}</span>
                                        <span>Temperature (°C)</span>
                                        <span>{history[history.length - 1]?.timestamp}</span>
                                    </div>

                                    <div className="mt-4">
                                        <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">{t('soil_moisture_trend')}</h4>
                                        <div className="flex items-end gap-1 h-32">
                                            {history.slice(-24).map((point, i) => (
                                                <div key={i} className="flex-1 flex flex-col items-center gap-1" title={`${point.timestamp}: ${point.soil_moisture}%`}>
                                                    <div className="w-full bg-blue-500/60 rounded-t-sm" style={{ height: `${Math.max(5, point.soil_moisture)}%` }} />
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                                            <span>{history[0]?.timestamp}</span>
                                            <span>Moisture (%)</span>
                                            <span>{history[history.length - 1]?.timestamp}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-slate-400 text-sm text-center py-12">{t('no_historical')}</p>
                            )}
                        </div>

                        {/* NDVI Chart */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6">
                            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">{t('ndvi_history')}</h3>
                            {history.length > 0 && (
                                <div>
                                    <div className="flex items-end gap-1 h-24">
                                        {history.slice(-24).map((point, i) => (
                                            <div key={i} className="flex-1 flex flex-col items-center" title={`${point.timestamp}: NDVI ${point.ndvi}`}>
                                                <div className={`w-full rounded-t-sm ${point.ndvi > 0.6 ? 'bg-emerald-500/80' : point.ndvi > 0.4 ? 'bg-yellow-400/80' : 'bg-red-500/80'}`}
                                                    style={{ height: `${Math.max(5, point.ndvi * 100)}%` }} />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                                        <span>{history[0]?.timestamp}</span>
                                        <span>NDVI (0-1)</span>
                                        <span>{history[history.length - 1]?.timestamp}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
