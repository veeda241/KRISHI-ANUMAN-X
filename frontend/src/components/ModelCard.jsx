/** Normalize registry / legacy statuses to honest labels. */
const LEGACY_STATUS = {
    loaded: 'LIVE',
    trained: 'LIVE',
    demo_engine: 'ARCHITECTURE-DEMO',
    engine: 'ARCHITECTURE-DEMO',
    optional_llm: 'STUB',
    fallback: 'STUB',
    heuristic: 'LIVE',
    stub: 'STUB',
    archived: 'ARCHIVED',
    inactive: 'INACTIVE',
}

const STATUS_STYLES = {
    LIVE: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    'ARCHITECTURE-DEMO': 'bg-sky-100 text-sky-800 border-sky-300',
    STUB: 'bg-amber-100 text-amber-800 border-amber-300',
    ARCHIVED: 'bg-slate-100 text-slate-600 border-slate-300',
    INACTIVE: 'bg-zinc-100 text-zinc-600 border-zinc-300',
}

const STATUS_LABEL = {
    LIVE: 'LIVE',
    'ARCHITECTURE-DEMO': 'ARCHITECTURE-DEMO',
    STUB: 'STUB',
    ARCHIVED: 'ARCHIVED',
    INACTIVE: 'INACTIVE',
}

export function normalizeStatus(status) {
    if (!status) return 'ARCHITECTURE-DEMO'
    const raw = String(status)
    const upper = raw.toUpperCase().replace(/\s+/g, '-')
    if (STATUS_STYLES[upper]) return upper
    const mapped = LEGACY_STATUS[raw.toLowerCase()]
    return mapped || upper
}

export default function ModelCard({ name, status = 'ARCHITECTURE-DEMO', role, outputs, latencyMs, compact = false }) {
    const normalized = normalizeStatus(status)
    const chip = STATUS_STYLES[normalized] || STATUS_STYLES['ARCHITECTURE-DEMO']
    const label = STATUS_LABEL[normalized] || normalized

    if (compact) {
        return (
            <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs font-semibold ${chip}`}>
                <span>{name}</span>
                <span className="opacity-70">{label}</span>
            </span>
        )
    }

    return (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{name}</h3>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${chip}`}>{label}</span>
            </div>
            {role && <p className="text-xs text-slate-500 mb-2">{role}</p>}
            {latencyMs != null && (
                <p className="text-[11px] text-slate-400 mb-1">{latencyMs} ms</p>
            )}
            {outputs && (
                <pre className="text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words bg-slate-50 dark:bg-slate-800/50 rounded-lg p-2 max-h-28 overflow-auto">
                    {typeof outputs === 'string' ? outputs : JSON.stringify(outputs, null, 2)}
                </pre>
            )}
        </div>
    )
}

export function ModelBadgeRow({ models = [] }) {
    return (
        <div className="flex flex-wrap gap-2">
            {models.map((m) => (
                <ModelCard
                    key={m.id || m.name}
                    name={m.name}
                    status={m.status || (m.loaded ? 'LIVE' : 'STUB')}
                    compact
                />
            ))}
        </div>
    )
}
