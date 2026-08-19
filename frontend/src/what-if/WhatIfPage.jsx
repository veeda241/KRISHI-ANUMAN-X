import { useEffect, useState } from 'react'
import { getFieldZones, getOptimization, runSimulation } from '../services/api'
import { loadPipelineRun } from '../services/pipelineStore'
import { ModelBadgeRow } from '../components/ModelCard'

export default function WhatIfPage() {
    const [zones, setZones] = useState([])
    const [zoneId, setZoneId] = useState('')
    const [scenario, setScenario] = useState('irrigation')
    const [result, setResult] = useState(null)
    const [ranked, setRanked] = useState(null)
    const [scenarios, setScenarios] = useState([])
    const [pipeId, setPipeId] = useState(null)
    const [source, setSource] = useState(null)
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        getFieldZones().then((z) => {
            setZones(z)
            if (z[0]) setZoneId(z[0].id)
        }).catch(() => {})
        loadPipelineRun().then((run) => {
            if (!run) return
            setPipeId(run.run_id)
            const action = run.stage_6_action || {}
            const interventions = action.optimization || run.interventions
            const whatIf = action.what_if || run.what_if
            if (interventions) {
                setRanked(interventions)
                setResult(interventions.recommended)
                setSource('pipeline')
            }
            if (whatIf?.scenarios?.length) {
                setScenarios(whatIf.scenarios)
            }
            const twinZone = action.digital_twin?.zone || run.twin?.zone
            if (twinZone?.id) setZoneId(twinZone.id)
        })
    }, [])

    const run = async () => {
        setBusy(true)
        try {
            const sim = await runSimulation({
                scenario,
                zone_id: zoneId,
                water_mm: 20,
                fertilizer_kg_ha: 35,
                treatment: 'ipm',
            })
            const opt = await getOptimization(zoneId)
            setResult(sim)
            setRanked(opt)
            setScenarios([])
            setSource('live')
        } finally {
            setBusy(false)
        }
    }

    const cards = ranked?.ranked?.length
        ? ranked.ranked
        : scenarios.length
            ? scenarios
            : result
                ? [result]
                : []

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-black mb-1">What-If Intelligence</h1>
                <p className="text-slate-500">
                    Scenario Engine + Intervention Ranker — irrigation, fertilizer, treatment, no-action.
                    {pipeId ? ` · pipeline ${pipeId}` : ''}
                    {source === 'pipeline' ? ' (from last run)' : source === 'live' ? ' (live simulate)' : ''}
                </p>
            </div>

            <ModelBadgeRow
                models={[
                    { id: 'sim', name: 'Scenario Engine', status: 'ARCHITECTURE-DEMO' },
                    { id: 'opt', name: 'Intervention Ranker', status: 'ARCHITECTURE-DEMO' },
                ]}
            />

            <div className="flex flex-wrap gap-3">
                <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} className="rounded-lg border px-3 py-2">
                    {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
                <select value={scenario} onChange={(e) => setScenario(e.target.value)} className="rounded-lg border px-3 py-2">
                    <option value="irrigation">Irrigation</option>
                    <option value="fertilizer">Fertilizer</option>
                    <option value="treatment">Treatment</option>
                    <option value="no_action">No action</option>
                </select>
                <button onClick={run} disabled={busy} className="bg-primary text-slate-900 font-bold px-4 py-2 rounded-lg">
                    {busy ? 'Simulating…' : 'Simulate (live)'}
                </button>
            </div>

            {ranked?.recommended && (
                <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-5">
                    <p className="text-xs font-bold uppercase text-emerald-700 mb-1">Recommended intervention</p>
                    <h2 className="text-xl font-black capitalize mb-2">{ranked.recommended.scenario?.replace('_', ' ')}</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <Stat label="Yield Δ" value={`${ranked.recommended.yield_delta_pct}%`} />
                        <Stat label="Cost" value={`₹${ranked.recommended.cost_inr}`} />
                        <Stat label="NDVI →" value={ranked.recommended.projected_ndvi ?? '—'} />
                        <Stat label="Moisture →" value={ranked.recommended.projected_moisture ?? '—'} />
                    </div>
                </div>
            )}

            {scenarios.length > 0 && source === 'pipeline' && (
                <div className="space-y-2">
                    <p className="text-xs font-bold uppercase text-slate-500">Pipeline what-if scenarios (stage_6)</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {scenarios.map((s, i) => (
                            <div key={i} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-sm bg-white dark:bg-slate-900">
                                <p className="font-bold capitalize">{(s.scenario || s.name || `Scenario ${i + 1}`).replace('_', ' ')}</p>
                                <p className="text-slate-500 mt-1">
                                    {s.yield_delta_pct != null ? `Yield Δ ${s.yield_delta_pct}%` : null}
                                    {s.projected_ndvi != null ? ` · NDVI ${s.projected_ndvi}` : null}
                                    {s.risk ? ` · risk ${s.risk}` : null}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="space-y-3">
                <p className="text-xs font-bold uppercase text-slate-500">Ranked candidates</p>
                {cards.map((c, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900 flex flex-wrap justify-between gap-3">
                        <div>
                            <p className="font-bold capitalize">#{i + 1} {c.scenario?.replace('_', ' ')}</p>
                            <p className="text-sm text-slate-500">
                                {c.treatment ? `Treatment: ${c.treatment}` : null}
                                {c.water_mm != null ? ` ${c.water_mm} mm water` : null}
                                {c.fertilizer_kg_ha != null ? ` ${c.fertilizer_kg_ha} kg/ha` : null}
                                {c.risk ? ` · risk ${c.risk}` : null}
                            </p>
                        </div>
                        <div className="text-right text-sm">
                            <p className="font-bold">{c.yield_delta_pct != null ? `${c.yield_delta_pct}% yield` : '—'}</p>
                            <p className="text-slate-500">{c.cost_inr != null ? `₹${c.cost_inr}` : ''}</p>
                        </div>
                    </div>
                ))}
                {!cards.length && <p className="text-slate-400 text-sm">Run a simulation or Demo Mode on Dashboard.</p>}
            </div>
        </div>
    )
}

function Stat({ label, value }) {
    return (
        <div>
            <p className="text-xs text-slate-500">{label}</p>
            <p className="font-bold">{value}</p>
        </div>
    )
}
