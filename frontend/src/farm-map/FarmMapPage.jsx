import { useEffect, useRef, useState } from 'react'
import { getFieldZones, getModels, runPipeline } from '../services/api'
import { loadPipelineRun } from '../services/pipelineStore'
import ModelCard, { ModelBadgeRow } from '../components/ModelCard'
import { SpectrumChart } from '../components/Charts'

function statusFromModels(models, id, fallback = 'ARCHITECTURE-DEMO') {
    const hit = (models || []).find((m) => m.id === id)
    return hit?.status || fallback
}

export default function FarmMapPage() {
    const [zones, setZones] = useState([])
    const [method, setMethod] = useState('hscnn_plus')
    const [run, setRun] = useState(null)
    const [busy, setBusy] = useState(false)
    const [preview, setPreview] = useState(null)
    const [error, setError] = useState(null)
    const [registry, setRegistry] = useState([])
    const fileRef = useRef(null)

    useEffect(() => {
        getFieldZones().then(setZones).catch(() => setError('Unable to load farm zones'))
        getModels().then((m) => setRegistry(m.models || [])).catch(() => {})
        loadPipelineRun().then((r) => { if (r) setRun(r) })
    }, [])

    const onFile = async (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        setPreview(URL.createObjectURL(file))
        setBusy(true)
        setError(null)
        try {
            const result = await runPipeline({ file, method })
            setRun(result)
            if (result?.models) setRegistry(result.models)
        } catch (err) {
            setError(err.message || 'Pipeline failed')
        } finally {
            setBusy(false)
        }
    }

    const runSimulated = async () => {
        setBusy(true)
        setError(null)
        try {
            const result = await runPipeline({ method })
            setRun(result)
            if (result?.models) setRegistry(result.models)
            setPreview(null)
        } catch (err) {
            setError(err.message || 'Pipeline failed')
        } finally {
            setBusy(false)
        }
    }

    const spectrum = run?.spectrum
    const disease = run?.disease
    const models = run?.models?.length ? run.models : registry
    const eng = run?.stage_2_features?.spectral || spectrum?.engine || {}
    const hscnnStatus = statusFromModels(
        models,
        'hscnn_plus',
        eng.weights_loaded || eng.engine_status === 'LIVE' ? 'LIVE' : 'ARCHITECTURE-DEMO',
    )
    const wassattStatus = statusFromModels(models, 'wassatt', 'ARCHITECTURE-DEMO')
    const activeStatus = method === 'wassatt' ? wassattStatus : hscnnStatus

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-black mb-1">Farm Digital Twin Map</h1>
                <p className="text-slate-500">
                    RGB → HSCNN+/WASSaTT (trained weights when LIVE) → MCARI/VARI (visible). MSI path uses NDVI/NDRE when NIR is available.
                </p>
            </div>

            <ModelBadgeRow
                models={[
                    { id: 'hscnn', name: 'HSCNN+', status: method === 'hscnn_plus' ? activeStatus : hscnnStatus },
                    { id: 'wassatt', name: 'WASSaTT', status: method === 'wassatt' ? activeStatus : wassattStatus },
                    {
                        id: 'cnn',
                        name: 'PlantVillage CNN',
                        status: disease
                            ? (disease.model_used?.includes('Real') ? 'LIVE' : 'STUB')
                            : statusFromModels(models, 'disease_cnn', 'STUB'),
                    },
                    {
                        id: 'path',
                        name: run?.feature_path === 'msi_nir' ? 'MSI→NDVI/NDRE' : 'RGB→MCARI/VARI',
                        status: 'LIVE',
                    },
                ]}
            />

            {(eng.engine_backend || eng.backend) && (
                <p className="text-xs text-slate-500">
                    Active SSR engine: <span className="font-bold">{method}</span>
                    {' · '}backend <span className="font-bold">{eng.engine_backend || eng.backend}</span>
                    {eng.weights_loaded != null && <> · weights_loaded={String(eng.weights_loaded)}</>}
                    {eng.weights_path && <> · {String(eng.weights_path).split(/[/\\]/).slice(-2).join('/')}</>}
                </p>
            )}

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex flex-wrap gap-3 items-center">
                    <select
                        value={method}
                        onChange={(e) => setMethod(e.target.value)}
                        className="rounded-lg border px-3 py-2 text-sm"
                    >
                        <option value="hscnn_plus">HSCNN+</option>
                        <option value="wassatt">WASSaTT</option>
                    </select>
                    <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="bg-primary text-slate-900 font-bold px-4 py-2 rounded-lg text-sm"
                        disabled={busy}
                    >
                        {busy ? 'Running…' : 'Upload RGB leaf'}
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
                    <button
                        type="button"
                        onClick={runSimulated}
                        className="border border-slate-300 font-bold px-4 py-2 rounded-lg text-sm"
                        disabled={busy}
                    >
                        Run simulated MSI
                    </button>
                    {['healthy_canopy.png', 'stressed_leaf.png', 'mottled_leaf.png'].map((name) => (
                        <button
                            key={name}
                            type="button"
                            disabled={busy}
                            className="border border-primary/30 text-primary font-bold px-3 py-2 rounded-lg text-xs"
                            onClick={async () => {
                                setBusy(true)
                                setError(null)
                                try {
                                    const res = await fetch(`/samples/${name}`)
                                    const blob = await res.blob()
                                    const file = new File([blob], name, { type: 'image/png' })
                                    setPreview(URL.createObjectURL(blob))
                                    const result = await runPipeline({ file, method })
                                    setRun(result)
                                    if (result?.models) setRegistry(result.models)
                                } catch (err) {
                                    setError(err.message || 'Sample run failed')
                                } finally {
                                    setBusy(false)
                                }
                            }}
                        >
                            Sample: {name.replace('.png', '')}
                        </button>
                    ))}
                    {run?.run_id && <span className="text-xs text-slate-400">run {run.run_id}</span>}
                </div>
                {error && <p className="text-rose-600 text-sm">{error}</p>}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 min-h-[160px] flex items-center justify-center">
                        {preview ? (
                            <img src={preview} alt="RGB input" className="max-h-48 rounded-lg object-contain" />
                        ) : (
                            <p className="text-sm text-slate-400 text-center">RGB input preview<br />or simulated canopy MSI</p>
                        )}
                    </div>
                    <div className="lg:col-span-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4">
                        <p className="text-xs font-bold uppercase text-slate-500 mb-2">31-band reconstructed spectrum</p>
                        <SpectrumChart
                            wavelengths={spectrum?.wavelengths_nm}
                            values={spectrum?.mean_spectrum}
                        />
                        {(!spectrum?.mean_spectrum || spectrum.mean_spectrum.length === 0) && (
                            <p className="text-sm text-amber-700 mt-2">No spectrum yet — upload RGB or run Demo Mode / simulated MSI.</p>
                        )}
                        {run?.features && (
                            <p className="text-sm mt-3 text-slate-600">
                                Path <span className="font-bold">{run.feature_path || run.features.feature_path}</span>
                                {run.features.mcari != null && <> · MCARI {run.features.mcari}</>}
                                {run.features.vari != null && <> · VARI {run.features.vari}</>}
                                {run.features.ndvi != null && <> · NDVI {run.features.ndvi}</>}
                                {run.features.ndre != null && <> · NDRE {run.features.ndre}</>}
                            </p>
                        )}
                        {run?.features?.note && (
                            <p className="text-xs text-slate-400 mt-1">{run.features.note}</p>
                        )}
                    </div>
                </div>

                {disease && (
                    <ModelCard
                        name="PlantVillage CNN — RGB evidence"
                        status={disease.model_used?.includes('Real') ? 'LIVE' : 'STUB'}
                        role={disease.model_used}
                        outputs={{
                            disease: disease.disease,
                            confidence: disease.confidence,
                            severity: disease.severity,
                            remedy: disease.remedy?.slice?.(0, 180),
                        }}
                    />
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {zones.map((zone) => (
                    <div key={zone.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-bold">{zone.name}</h2>
                            <span className="size-4 rounded-full" style={{ backgroundColor: zone.color }} />
                        </div>
                        <p className="text-sm text-slate-500">NDVI {zone.ndvi} · {zone.health}</p>
                        <p className="text-sm text-slate-500">{zone.area_hectares} ha · moisture {zone.moisture}%</p>
                        <p className="text-sm mt-3 font-medium">{zone.next_action}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}
