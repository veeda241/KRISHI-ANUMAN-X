import { useState, useRef } from 'react'
import { analyzeDiseaseImage } from '../services/api'
import { speakText } from '../services/voice'
import { useLang } from '../services/LanguageContext'

export default function DiseaseDetectionPage() {
    const [preview, setPreview] = useState(null)
    const [result, setResult] = useState(null)
    const [analyzing, setAnalyzing] = useState(false)
    const fileInputRef = useRef(null)
    const { lang, t } = useLang()

    const handleFile = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (ev) => setPreview(ev.target.result)
        reader.readAsDataURL(file)

        setAnalyzing(true)
        setResult(null)
        try {
            const res = await analyzeDiseaseImage(file)
            setResult(res)
            if (res.success && res.disease) {
                speakText(`Disease detected: ${res.disease}. ${res.remedy || ''}`, lang)
            }
        } catch {
            setResult({ success: false, error: 'Cannot connect to backend' })
        }
        setAnalyzing(false)
    }

    return (
        <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-slate-50 dark:bg-slate-950">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">🔬</span>
                    <div>
                        <h1 className="text-lg font-black text-slate-900 dark:text-white">{t('plant_disease_scanner')}</h1>
                        <p className="text-xs text-slate-500">{t('take_upload_photo')}</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {/* Upload Zone */}
                <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />

                {!preview ? (
                    <div className="space-y-3">
                        {/* Camera — primary action */}
                        <button onClick={() => fileInputRef.current?.click()}
                            className="w-full min-h-[200px] rounded-2xl border-3 border-dashed border-primary/40 bg-primary/5 flex flex-col items-center justify-center gap-4 active:scale-95 transition-transform">
                            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-5xl">📸</span>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-black text-slate-900 dark:text-white">{t('scan_your_crop')}</p>
                                <p className="text-sm text-slate-500">{t('take_photo_gallery')}</p>
                            </div>
                        </button>

                        {/* Step-by-step guide (comic-strip style) */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                            <h3 className="font-bold text-sm mb-3 flex items-center gap-2">📖 {t('how_to_best_results')}</h3>
                            <div className="space-y-2">
                                {[
                                    { step: 1, icon: '🌿', text: t('step1_text') || 'Pick a leaf showing symptoms' },
                                    { step: 2, icon: '☀️', text: t('step2_text') || 'Take photo in natural daylight' },
                                    { step: 3, icon: '📱', text: t('step3_text') || 'Hold phone 15-20 cm from the leaf' },
                                    { step: 4, icon: '🔍', text: t('step4_text') || 'Our AI will identify the disease' },
                                ].map(s => (
                                    <div key={s.step} className="flex items-start gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                                        <div className="w-8 h-8 rounded-full bg-primary text-slate-900 flex items-center justify-center text-sm font-black shrink-0">
                                            {s.step}
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <span className="text-lg">{s.icon}</span>
                                            <p className="text-sm text-slate-700 dark:text-slate-300">{s.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Image preview */}
                        <div className="relative rounded-2xl overflow-hidden border-2 border-primary">
                            <img src={preview} alt="Crop leaf" className="w-full h-64 object-cover" />
                            {analyzing && (
                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-3">
                                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                                    <p className="text-white text-lg font-bold">{t('scanning_leaf')}</p>
                                    <p className="text-white/70 text-sm">{t('ai_analyzing')}</p>
                                </div>
                            )}
                        </div>

                        {/* Result */}
                        {result && result.success && (
                            <div className="space-y-3">
                                {/* Disease Identified — Traffic Light */}
                                <div className={`rounded-2xl overflow-hidden border-2 ${result.confidence > 0.7 ? 'border-red-600' : 'border-amber-500'
                                    }`}>
                                    <div className={`px-4 py-2 text-white font-black text-sm ${result.confidence > 0.7 ? 'bg-red-600' : 'bg-amber-500'
                                        }`}>
                                        {result.confidence > 0.7 ? t('disease_detected') : t('possible_disease')}
                                    </div>
                                    <div className="p-4 bg-white dark:bg-slate-900">
                                        <div className="flex items-start gap-3 mb-3">
                                            <span className="text-4xl">🥀</span>
                                            <div>
                                                <h3 className="text-xl font-black text-slate-900 dark:text-white">{t(result.disease) || t('unknown')}</h3>
                                                <p className="text-sm text-slate-500 mt-1">
                                                    {t('confidence')}: {((result.confidence || 0) * 100).toFixed(0)}% • {t('model')}: {result.model_used || 'CNN'}
                                                </p>
                                            </div>
                                        </div>

                                        {result.description && (
                                            <div className="bg-blue-50 dark:bg-blue-950/30 rounded-xl p-3 mb-3">
                                                <p className="text-sm text-blue-800 dark:text-blue-300">{t(result.description)}</p>
                                            </div>
                                        )}

                                        {/* Treatment — agentic */}
                                        {result.remedy && (
                                            <div className="bg-primary/5 border-2 border-primary rounded-xl p-4">
                                                <h4 className="font-black text-sm mb-2 flex items-center gap-2">{t('treatment')}</h4>
                                                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{t(result.remedy)}</p>
                                            </div>
                                        )}

                                        {result.prevention && (
                                            <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-xl p-3 mt-3">
                                                <h4 className="font-black text-sm mb-1 flex items-center gap-2">{t('prevention')}</h4>
                                                <p className="text-sm text-green-800 dark:text-green-300">{t(result.prevention)}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {result && !result.success && (
                            <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 text-center">
                                <span className="text-4xl block mb-2">❌</span>
                                <p className="text-red-700 font-bold">{result.error || t('analysis_failed')}</p>
                            </div>
                        )}

                        {/* Reset */}
                        <button onClick={() => { setPreview(null); setResult(null); fileInputRef.current.value = '' }}
                            className="w-full min-h-[52px] bg-slate-100 dark:bg-slate-800 rounded-xl text-base font-bold active:scale-95 transition-transform">
                            {t('scan_another')}
                        </button>
                    </div>
                )}
            </div>

            {/* Bottom Bar */}
            <div className="bg-white dark:bg-slate-900 border-t-2 border-slate-200 dark:border-slate-800 px-4 py-3 shadow-2xl z-20 mt-auto">
                <button onClick={() => fileInputRef.current?.click()}
                    className="w-full min-h-[56px] bg-primary text-slate-900 rounded-xl text-lg font-black flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg">
                    📸 {preview ? t('upload_another') : t('take_photo_upload')}
                </button>
            </div>
        </div>
    )
}
