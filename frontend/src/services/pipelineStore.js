/** Shared helpers for Demo Mode / last pipeline run across pages. */
import { getCachedPipelineRun, getLastPipelineRun, runPipeline } from './api'

export async function loadPipelineRun(preferCache = true) {
    if (preferCache) {
        const cached = getCachedPipelineRun()
        if (cached?.run_id) return cached
    }
    try {
        const { run } = await getLastPipelineRun()
        if (run?.run_id) {
            sessionStorage.setItem('krishi_pipeline_run', JSON.stringify(run))
            return run
        }
    } catch { /* ignore */ }
    return null
}

export async function startDemoPipeline() {
    return runPipeline({ method: 'hscnn_plus', query: 'demo farm risk irrigation disease advisory' })
}
