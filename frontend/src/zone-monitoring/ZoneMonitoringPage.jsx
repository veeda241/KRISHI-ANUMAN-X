import { useEffect, useState } from 'react'
import { getFieldAnalysis, getSensorData, getHistoricalData } from '../services/api'
import { loadPipelineRun } from '../services/pipelineStore'
import { ModelBadgeRow } from '../components/ModelCard'
import { ForecastChart } from '../components/Charts'

export default function ZoneMonitoringPage() {
    const [zones, setZones] = useState([])
    const [soil, setSoil] = useState(null)
    const [history, setHistory] = useState([])
    const [pipe, setPipe] = useState(null)

    useEffect(() => {
        Promise.all([getFieldAnalysis(), getSensorData(), getHistoricalData(48)])
            .then(([fields, sensors, hist]) => {
                setZones(fields)
                setSoil(sensors.soil)
                setHistory(hist || [])
            })
            .catch(() => {})
        loadPipelineRun().then(setPipe)
    }, [])

    const twin = pipe?.stage_6_action?.digital_twin || pipe?.twin
    const features = pipe?.features || twin?.zone?.spectral || null
    const soilData = twin?.soil || soil
    const forecast = pipe?.forecast
    const forecastVals = forecast?.forecast || []
    const ndviSeries = history.map((h) => h.ndvi).filter((v) => v != null)
    const chartVals = forecastVals.length
        ? forecastVals
        : ndviSeries.length
            ? ndviSeries
            : [0.5, 0.52, 0.51, 0.55, 0.58]

    const twinZone = twin?.zone
    const displayZones = twinZone
        ? [
            {
                zone: twinZone.id || twinZone.name || 'Pipeline zone',
                classification: { label: twin?.crop?.kan_risk || twin?.crop?.overall_health || '—' },
                indices: {
                    NDVI: twinZone.ndvi ?? features?.ndvi,
                    NDRE: features?.ndre,
                    LAI: twin?.crop?.lai,
                },
                disease_risk: twinZone.disease_risk,
                pest_risk: twinZone.pest_risk,
                water_stress: twinZone.water_stress,
            },
            ...zones.filter((z) => (z.zone || z.id) !== twinZone.id),
        ]
        : zones

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-black mb-1">Zone Monitoring</h1>
                <p className="text-slate-500">
                    Twin + spectral features + Bi-LSTM weather from the same pipeline run
                    {pipe?.run_id ? ` (${pipe.run_id})` : ' — run Demo Mode on Dashboard first'}.
                </p>
            </div>

            <ModelBadgeRow
                models={[
                    { id: 'spec', name: 'Spectral Feature Engine', status: 'ARCHITECTURE-DEMO' },
                    { id: 'wx', name: 'Bi-LSTM Weather', status: 'ARCHITECTURE-DEMO' },
                    { id: 'soil', name: 'Soil Encoder', status: 'ARCHITECTURE-DEMO' },
                    { id: 'twin', name: 'Farm Digital Twin', status: pipe ? 'LIVE' : 'STUB' },
                ]}
            />

            {features && (
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                    <p className="text-xs font-bold uppercase text-slate-500 mb-2">
                        From pipeline · path {features.feature_path || pipe?.feature_path || '—'}
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {(features.feature_path === 'rgb_visible' || pipe?.feature_path === 'rgb_visible'
                            ? ['mcari', 'vari', 'ndvi', 'ndre']
                            : ['ndvi', 'ndre', 'mcari', 'vari']
                        ).map((k) => (
                            <div key={k} className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200 dark:border-slate-800">
                                <p className="text-xs uppercase text-slate-500">{k}</p>
                                <p className="text-2xl font-black">{features[k] ?? '—'}</p>
                            </div>
                        ))}
                    </div>
                    {features.note && <p className="text-xs text-slate-500 mt-2">{features.note}</p>}
                </div>
            )}

            {soilData && (
                <div>
                    <p className="text-xs font-bold uppercase text-slate-500 mb-2">Soil Encoder</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {['moisture', 'ph', 'nitrogen', 'potassium'].map((key) => (
                            <div key={key} className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                                <p className="text-xs uppercase text-slate-500">{key}</p>
                                <p className="text-2xl font-black">{soilData[key]}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-bold uppercase text-slate-500 mb-2">
                    {forecastVals.length ? '7-day NDVI forecast (pipeline Bi-LSTM)' : 'Weather / NDVI history (~48h)'}
                </p>
                <ForecastChart values={chartVals} height={80} />
                <p className="text-xs text-slate-400 mt-2">
                    {forecast?.bilstm?.model || 'CNN-LSTM / temporal attention'} consumes this series on Risk View.
                </p>
            </div>

            <div className="space-y-3">
                {displayZones.map((zone, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900">
                        <div className="flex justify-between">
                            <h2 className="font-bold">{zone.zone || zone.name || zone.id}</h2>
                            <span className="text-sm capitalize">{zone.classification?.label}</span>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                            NDVI {zone.indices?.NDVI ?? '—'} · NDRE {zone.indices?.NDRE ?? '—'} · LAI {zone.indices?.LAI ?? '—'}
                            {zone.water_stress != null ? ` · water stress ${zone.water_stress}` : ''}
                        </p>
                    </div>
                ))}
                {!displayZones.length && (
                    <p className="text-slate-400 text-sm">No zone data — run Demo Mode or wait for sensor API.</p>
                )}
            </div>
        </div>
    )
}
