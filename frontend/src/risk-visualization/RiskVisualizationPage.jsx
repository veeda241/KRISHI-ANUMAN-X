import { useEffect, useState } from 'react'
import { getRisk, getAlerts } from '../services/api'
import { loadPipelineRun } from '../services/pipelineStore'
import ModelCard, { ModelBadgeRow } from '../components/ModelCard'
import { ForecastChart } from '../components/Charts'

export default function RiskVisualizationPage() {
    const [risk, setRisk] = useState(null)
    const [alerts, setAlerts] = useState([])
    const [pipe, setPipe] = useState(null)

    useEffect(() => {
        Promise.all([getRisk(), getAlerts()])
            .then(([r, a]) => {
                setRisk(r)
                setAlerts(a)
            })
            .catch(() => {})
        loadPipelineRun().then(setPipe)
    }, [])

    const stage5 = pipe?.stage_5_verification || pipe?.verification
    const stage4 = pipe?.stage_4_prediction
    const initial = stage5?.initial_prediction || pipe?.risk
    const verified = stage5?.verified_prediction
    const evidence = stage5?.evidence || pipe?.recommendation?.rag?.sources
    const confidence = stage5?.confidence
    const conflict = stage5?.conflict

    const data = pipe
        ? {
            risk: verified?.risk || pipe.risk?.risk || stage4?.risks?.overall,
            score: verified?.score ?? pipe.risk?.score ?? stage4?.risks?.score,
            reasons: pipe.risk?.reasons,
            primary: verified?.primary_stressor || pipe.risk?.primary_stressor || stage4?.risks?.primary_stressor,
            probabilities: verified?.probabilities || pipe.risk?.probabilities || stage4?.risks?.probabilities,
            fusion: pipe.fusion || pipe.stage_3_fusion,
            kan: pipe.kan_yield_t_ha ?? stage4?.yield_t_ha,
            forecast: pipe.forecast,
            models: [
                { name: 'Multimodal Late Fusion', status: 'ARCHITECTURE-DEMO' },
                { name: 'Tabular KAN (Stage 4)', status: 'LIVE' },
                { name: 'Bi-LSTM (14-day)', status: 'ARCHITECTURE-DEMO' },
                { name: 'Agentic RAG Verify', status: 'LIVE' },
            ],
            drivers: {
                spectral: pipe.features?.ndvi,
                weather: pipe.twin?.weather?.temperature,
                soil: pipe.twin?.soil?.moisture,
                feature_path: pipe.feature_path,
            },
        }
        : risk
            ? {
                risk: risk.risk,
                score: risk.score,
                reasons: risk.reasons,
                primary: risk.primary_stressor,
                probabilities: risk.probabilities,
                fusion: risk.fusion,
                kan: risk.kan_yield_t_ha,
                forecast: risk.forecast,
                models: (risk.models || []).map((m) => ({
                    ...m,
                    status: m.status || (m.name?.includes('KAN') ? 'LIVE' : 'ARCHITECTURE-DEMO'),
                })),
                drivers: risk.drivers,
            }
            : null

    const tone = data?.risk === 'high' ? 'bg-rose-500' : data?.risk === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
    const forecastVals = data?.forecast?.forecast || []
    const evidenceList = Array.isArray(evidence)
        ? evidence
        : evidence?.sources || pipe?.recommendation?.rag?.sources || []

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-black mb-1">Risk Visualization</h1>
                <p className="text-slate-500">
                    Multimodal late fusion → Tabular KAN → Agentic RAG verify
                    {pipe?.run_id ? ` · run ${pipe.run_id}` : ''}.
                </p>
            </div>

            <ModelBadgeRow models={data?.models || []} />

            {pipe && (initial || verified) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                        <p className="text-[10px] font-black uppercase text-slate-400 mb-1">INITIAL (KAN)</p>
                        <p className="text-2xl font-black capitalize">{initial?.risk || pipe.risk?.risk || '—'}</p>
                        <p className="text-sm text-slate-500 mt-1">
                            Score {initial?.score ?? pipe.risk?.score ?? '—'}
                            {(initial?.primary_stressor || pipe.risk?.primary_stressor)
                                ? ` · ${initial?.primary_stressor || pipe.risk?.primary_stressor}`
                                : ''}
                        </p>
                    </div>
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-4">
                        <p className="text-[10px] font-black uppercase text-emerald-700 mb-1">VERIFIED (RAG)</p>
                        <p className="text-2xl font-black capitalize">
                            {verified?.risk || (typeof verified === 'object' ? verified?.overall : verified) || data?.risk || '—'}
                        </p>
                        <p className="text-sm text-slate-600 mt-1">
                            Confidence {confidence ?? '—'}
                            {conflict != null && conflict !== false
                                ? ` · conflict: ${typeof conflict === 'object' ? (conflict.detected ? 'yes' : 'no') : String(conflict)}`
                                : ' · no conflict'}
                        </p>
                    </div>
                </div>
            )}

            {data && (
                <div className={`rounded-2xl text-white p-6 ${tone}`}>
                    <p className="text-sm uppercase tracking-wide">
                        {pipe ? 'Verified predictive risk' : 'KAN predictive risk'}
                    </p>
                    <p className="text-4xl font-black capitalize">{data.risk}</p>
                    <p className="mt-2">
                        Score {data.score}
                        {data.primary ? ` · primary ${data.primary}` : ''}
                        {(data.reasons || []).length ? ` · ${(data.reasons || []).join(', ')}` : ''}
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ModelCard
                    name="Multimodal Late Fusion"
                    status="ARCHITECTURE-DEMO"
                    role="Spatial + spectral + weather + soil"
                    outputs={data?.fusion}
                />
                <ModelCard
                    name="Tabular KAN (Stage 4)"
                    status="LIVE"
                    role="PRIMARY late-fusion risk predictor"
                    outputs={{
                        probabilities: data?.probabilities,
                        yield_t_ha: data?.kan,
                        primary: data?.primary,
                    }}
                />
                <ModelCard
                    name="Bi-LSTM (14-day weather)"
                    status="ARCHITECTURE-DEMO"
                    role="Temp · RH · precip · leaf wetness"
                    outputs={data?.forecast?.bilstm || { model: 'Bi-LSTM' }}
                />
            </div>

            {pipe && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                    <p className="text-xs font-bold uppercase text-slate-500">RAG evidence (Stage 5)</p>
                    {confidence != null && (
                        <p className="text-sm">Confidence <span className="font-bold">{confidence}</span></p>
                    )}
                    {evidenceList.length > 0 ? (
                        <ul className="space-y-2">
                            {evidenceList.map((e, i) => (
                                <li key={e.id || i} className="text-sm border-l-2 border-primary pl-3">
                                    <span className="font-semibold">{e.title || e.source || e.id || `Evidence ${i + 1}`}</span>
                                    {e.score != null && <span className="text-slate-400"> · {e.score}</span>}
                                    {e.snippet || e.text ? (
                                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{e.snippet || e.text}</p>
                                    ) : null}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-amber-700">Insufficient RAG evidence or none retrieved for this run.</p>
                    )}
                </div>
            )}

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-bold uppercase text-slate-500 mb-2">7-day NDVI trajectory (temporal attention on Bi-LSTM context)</p>
                <ForecastChart values={forecastVals.length ? forecastVals : [0.55, 0.56, 0.54, 0.57, 0.58, 0.59, 0.6]} height={88} />
                {data?.drivers && (
                    <p className="text-sm text-slate-500 mt-3">
                        Drivers — spectral {data.drivers.spectral} · weather {data.drivers.weather}°C · soil {data.drivers.soil}%
                        {data.drivers.feature_path ? ` · path ${data.drivers.feature_path}` : ''}
                    </p>
                )}
            </div>

            <div className="space-y-3">
                {alerts.map((alert, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900">
                        <p className="font-bold">{alert.title}</p>
                        <p className="text-sm text-slate-500">{alert.message}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}
