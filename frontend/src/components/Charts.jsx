/**
 * Simple bar sparkline without chart libraries.
 */
export function SpectrumChart({ wavelengths = [], values = [], height = 96 }) {
    if (!values?.length) {
        return <div className="text-sm text-slate-400">No spectrum yet</div>
    }
    const max = Math.max(...values, 0.01)
    const min = Math.min(...values, 0)
    const range = max - min || 1

    return (
        <div className="w-full">
            <div className="flex items-end gap-px w-full" style={{ height }}>
                {values.map((v, i) => {
                    const h = ((v - min) / range) * 100
                    return (
                        <div
                            key={i}
                            title={`${wavelengths[i] || i} nm: ${Number(v).toFixed(3)}`}
                            className="flex-1 bg-primary/80 hover:bg-primary rounded-t-sm min-w-0"
                            style={{ height: `${Math.max(h, 4)}%` }}
                        />
                    )
                })}
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>{wavelengths[0] || 400} nm</span>
                <span>31 bands</span>
                <span>{wavelengths[wavelengths.length - 1] || 700} nm</span>
            </div>
        </div>
    )
}

export function ForecastChart({ values = [], height = 64 }) {
    if (!values?.length) return null
    const max = Math.max(...values, 1)
    const min = Math.min(...values, 0)
    const range = max - min || 1
    const points = values
        .map((v, i) => {
            const x = (i / Math.max(values.length - 1, 1)) * 100
            const y = 100 - ((v - min) / range) * 100
            return `${x},${y}`
        })
        .join(' ')

    return (
        <svg viewBox="0 0 100 100" className="w-full" style={{ height }} preserveAspectRatio="none">
            <polyline fill="none" stroke="currentColor" strokeWidth="2" className="text-primary" points={points} />
        </svg>
    )
}
