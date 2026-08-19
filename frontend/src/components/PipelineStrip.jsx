import { useLocation, Link } from 'react-router-dom'

const STAGES = [
    { id: 'sources', label: 'Sense', path: '/farm-map' },
    { id: 'spectral', label: 'Spectrum', path: '/farm-map' },
    { id: 'features', label: 'Features', path: '/zone-monitoring' },
    { id: 'fusion', label: 'Fusion', path: '/risk' },
    { id: 'predict', label: 'KAN Risk', path: '/risk' },
    { id: 'twin', label: 'Twin', path: '/dashboard' },
    { id: 'rag', label: 'Verify', path: '/advisory' },
    { id: 'whatif', label: 'What-If', path: '/what-if' },
    { id: 'qwen', label: 'Advise', path: '/advisory' },
]

function activeIds(pathname) {
    if (pathname.startsWith('/farm-map')) return ['sources', 'spectral']
    if (pathname.startsWith('/zone-monitoring')) return ['features']
    if (pathname.startsWith('/risk')) return ['fusion', 'predict']
    if (pathname.startsWith('/dashboard')) return ['twin']
    if (pathname.startsWith('/what-if')) return ['whatif']
    if (pathname.startsWith('/advisory')) return ['rag', 'qwen']
    return []
}

export default function PipelineStrip() {
    const { pathname } = useLocation()
    const active = activeIds(pathname)

    return (
        <div className="w-full overflow-x-auto border-b border-emerald-900/10 bg-gradient-to-r from-emerald-50/90 via-white to-lime-50/80 px-4 py-2.5">
            <div className="flex items-center gap-1.5 min-w-max mx-auto max-w-7xl">
                {STAGES.map((stage, i) => {
                    const isOn = active.includes(stage.id)
                    return (
                        <div key={stage.id} className="flex items-center gap-1.5">
                            <Link
                                to={stage.path}
                                className={`px-3 py-1.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap transition-all ${
                                    isOn
                                        ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                                        : 'bg-white/80 text-slate-600 border border-slate-200/80 hover:border-emerald-300 hover:text-emerald-800'
                                }`}
                            >
                                {stage.label}
                            </Link>
                            {i < STAGES.length - 1 && (
                                <span className="text-emerald-300 text-[10px]">›</span>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
