/**
 * Voice & Language Service
 * - Backend neural TTS (edge-tts) with Web Speech API fallback
 * - Multi-language support for 12 Indian languages + English
 * - Audio caching for instant repeat playback
 * - Voice command recognition
 */

// ─── Supported Languages ──────────────────────────────────
export const LANGUAGES = [
    { code: 'en', label: 'English', bcp: 'en-IN', flag: '🇬🇧', ttsVoice: 'en-IN-PrabhatNeural' },
    { code: 'hi', label: 'हिन्दी (Hindi)', bcp: 'hi-IN', flag: '🇮🇳', ttsVoice: 'hi-IN-MadhurNeural' },
    { code: 'ta', label: 'தமிழ் (Tamil)', bcp: 'ta-IN', flag: '🇮🇳', ttsVoice: 'ta-IN-PallaviNeural' },
    { code: 'te', label: 'తెలుగు (Telugu)', bcp: 'te-IN', flag: '🇮🇳', ttsVoice: 'te-IN-ShrutiNeural' },
    { code: 'mr', label: 'मराठी (Marathi)', bcp: 'mr-IN', flag: '🇮🇳', ttsVoice: 'mr-IN-ManoharNeural' },
    { code: 'bn', label: 'বাংলা (Bengali)', bcp: 'bn-IN', flag: '🇮🇳', ttsVoice: 'bn-IN-TanishaaNeural' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)', bcp: 'gu-IN', flag: '🇮🇳', ttsVoice: 'gu-IN-DhwaniNeural' },
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', bcp: 'kn-IN', flag: '🇮🇳', ttsVoice: 'kn-IN-SapnaNeural' },
    { code: 'ml', label: 'മലയാളം (Malayalam)', bcp: 'ml-IN', flag: '🇮🇳', ttsVoice: 'ml-IN-SobhanaNeural' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)', bcp: 'pa-IN', flag: '🇮🇳', ttsVoice: 'pa-IN (Google TTS)' },
    { code: 'or', label: 'ଓଡ଼ିଆ (Odia)', bcp: 'or-IN', flag: '🇮🇳', ttsVoice: 'or-IN (Google TTS)' },
    { code: 'as', label: 'অসমীয়া (Assamese)', bcp: 'as-IN', flag: '🇮🇳', ttsVoice: 'as-IN (Bengali fallback)' },
]

// Translation map for UI strings used throughout the app
export const TRANSLATIONS = {
    en: {
        advisory_title: 'Farmer Advisory',
        start_irrigation: 'Start Irrigation Now?',
        apply_fertilizer: 'Apply Fertilizer?',
        spray_pesticide: 'Spray Pesticide?',
        yes_do_it: 'Yes, Do It',
        remind_later: 'Remind Later',
        ignore: 'Ignore',
        field_dry: 'is dry',
        field_wet: 'is waterlogged',
        needs_nitrogen: 'needs nitrogen',
        pest_risk: 'has pest risk',
        frost_tonight: 'Frost tonight — cover your crops!',
        heat_alert: 'Extreme heat — irrigate now!',
        spray_window: 'Good spray window — apply now',
        all_clear: 'All clear — no action needed',
        speak: 'Speak Advisory',
        stop_speaking: 'Stop',
        settings: 'Settings',
        language: 'Language',
        voice: 'Voice Assistant',
        offline_mode: 'Offline Mode',
        last_synced: 'Last Synced',
        seasonal: 'Seasonal Guide',
        my_fields: 'My Fields',
    },
    hi: {
        advisory_title: 'किसान सलाह',
        start_irrigation: 'सिंचाई शुरू करें?',
        apply_fertilizer: 'खाद डालें?',
        spray_pesticide: 'कीटनाशक छिड़कें?',
        yes_do_it: 'हाँ, करें',
        remind_later: 'बाद में याद दिलाएं',
        ignore: 'अनदेखा करें',
        field_dry: 'सूखा है',
        field_wet: 'जलभराव है',
        needs_nitrogen: 'को नाइट्रोजन चाहिए',
        pest_risk: 'में कीट का खतरा',
        frost_tonight: 'आज रात पाला — फसल ढकें!',
        heat_alert: 'अत्यधिक गर्मी — अभी सिंचाई करें!',
        spray_window: 'छिड़काव का अच्छा समय — अभी करें',
        all_clear: 'सब ठीक है — कोई कार्रवाई नहीं',
        speak: 'सलाह सुनें',
        stop_speaking: 'रुकें',
        settings: 'सेटिंग्स',
        language: 'भाषा',
        voice: 'वॉइस सहायक',
        offline_mode: 'ऑफलाइन मोड',
        last_synced: 'अंतिम सिंक',
        seasonal: 'मौसमी मार्गदर्शिका',
        my_fields: 'मेरे खेत',
    },
    ta: {
        advisory_title: 'விவசாயி ஆலோசனை',
        start_irrigation: 'பாசனம் தொடங்கவா?',
        apply_fertilizer: 'உரம் இடவா?',
        spray_pesticide: 'பூச்சிக்கொல்லி தெளிக்கவா?',
        yes_do_it: 'ஆம், செய்யுங்கள்',
        remind_later: 'பின்னர் நினைவூட்டு',
        ignore: 'புறக்கணி',
        field_dry: 'வறண்டு உள்ளது',
        field_wet: 'நீர் தேங்கியுள்ளது',
        needs_nitrogen: 'நைட்ரஜன் தேவை',
        pest_risk: 'பூச்சி அபாயம்',
        frost_tonight: 'இன்றிரவு உறைபனி — பயிர்களை மூடுங்கள்!',
        heat_alert: 'கடுமையான வெப்பம் — இப்போது பாசனம் செய்யுங்கள்!',
        spray_window: 'தெளிப்பதற்கு நல்ல நேரம்',
        all_clear: 'எல்லாம் நன்றாக உள்ளது',
        speak: 'ஆலோசனை கேளுங்கள்',
        stop_speaking: 'நிறுத்து',
        settings: 'அமைப்புகள்',
        language: 'மொழி',
        voice: 'குரல் உதவியாளர்',
        offline_mode: 'ஆஃப்லைன்',
        last_synced: 'கடைசி ஒத்திசைவு',
        seasonal: 'பருவகால வழிகாட்டி',
        my_fields: 'என் வயல்கள்',
    },
    te: {
        advisory_title: 'రైతు సలహా',
        start_irrigation: 'నీటిపారుదల ప్రారంభించాలా?',
        apply_fertilizer: 'ఎరువు వేయాలా?',
        spray_pesticide: 'పురుగుమందు చల్లాలా?',
        yes_do_it: 'అవును, చేయండి',
        remind_later: 'తర్వాత గుర్తు చేయండి',
        ignore: 'విస్మరించు',
        speak: 'సలహా వినండి',
        stop_speaking: 'ఆపు',
        all_clear: 'అంతా బాగుంది',
    },
    mr: {
        advisory_title: 'शेतकरी सल्ला',
        start_irrigation: 'सिंचन सुरू करायचे?',
        apply_fertilizer: 'खत द्यायचे?',
        spray_pesticide: 'कीटकनाशक फवारायचे?',
        yes_do_it: 'होय, करा',
        remind_later: 'नंतर आठवण करा',
        ignore: 'दुर्लक्ष करा',
        speak: 'सल्ला ऐका',
        stop_speaking: 'थांबा',
        all_clear: 'सर्व ठीक आहे',
    },
}

// ─── Backend TTS Config ───────────────────────────────────
const TTS_API_BASE = window.location.hostname === 'localhost'
    ? `http://127.0.0.1:5000/api/tts`
    : '/api/tts'

// ─── Audio Playback State ─────────────────────────────────
let currentAudio = null        // HTMLAudioElement for backend TTS
let currentUtterance = null    // SpeechSynthesisUtterance for Web Speech fallback
let _speaking = false
let _onEndCallbacks = []

// ─── Backend Neural TTS (primary) ─────────────────────────

/**
 * Synthesize text using the backend edge-tts service.
 * Falls back to Web Speech API if backend is unavailable.
 *
 * @param {string} text - Text to speak
 * @param {string} langCode - Language code (en, hi, ta, etc.)
 * @param {object} opts - Options: { rate, pitch, onEnd }
 * @returns {Promise<boolean>} true if speech started
 */
export async function speakText(text, langCode = 'en', opts = {}) {
    // Stop any current speech
    stopSpeaking()

    if (!text || !text.trim()) return false

    const lang = LANGUAGES.find(l => l.code === langCode)

    // Try backend TTS first (all 12 languages supported)
    {
        try {
            const url = new URL(`${TTS_API_BASE}/synthesize`)
            url.searchParams.set('text', text.substring(0, 3000))
            url.searchParams.set('lang', langCode)
            if (opts.rate) url.searchParams.set('rate', opts.rate)
            if (opts.pitch) url.searchParams.set('pitch', opts.pitch)

            const response = await fetch(url.toString(), {
                signal: AbortSignal.timeout(15000),
            })

            if (response.ok) {
                const blob = await response.blob()
                const audioUrl = URL.createObjectURL(blob)

                currentAudio = new Audio(audioUrl)
                _speaking = true

                currentAudio.onended = () => {
                    _speaking = false
                    URL.revokeObjectURL(audioUrl)
                    currentAudio = null
                    _onEndCallbacks.forEach(cb => cb())
                    if (opts.onEnd) opts.onEnd()
                }

                currentAudio.onerror = (e) => {
                    console.warn('[TTS] Backend audio error, falling back to Web Speech:', e)
                    _speaking = false
                    URL.revokeObjectURL(audioUrl)
                    currentAudio = null
                    // Fall back to Web Speech API
                    speakTextFallback(text, langCode, opts)
                }

                await currentAudio.play()
                console.log(`[TTS] Backend neural TTS: ${langCode} (${lang?.ttsVoice})`)
                return true
            }
        } catch (err) {
            console.warn('[TTS] Backend unavailable, falling back to Web Speech:', err.message)
        }
    }

    // Fallback to Web Speech API
    return speakTextFallback(text, langCode, opts)
}

/**
 * Web Speech API fallback for languages without edge-tts voices
 * or when backend is offline.
 */
function speakTextFallback(text, langCode, opts = {}) {
    if (!('speechSynthesis' in window)) return false

    window.speechSynthesis.cancel()

    const lang = LANGUAGES.find(l => l.code === langCode)
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang?.bcp || 'en-IN'
    utterance.rate = 0.9
    utterance.pitch = 1.0

    // Try to find a matching voice
    const voices = window.speechSynthesis.getVoices()
    const matchVoice = voices.find(v => v.lang.startsWith(langCode)) ||
        voices.find(v => v.lang.includes('IN'))
    if (matchVoice) utterance.voice = matchVoice

    utterance.onend = () => {
        _speaking = false
        _onEndCallbacks.forEach(cb => cb())
        if (opts.onEnd) opts.onEnd()
    }

    utterance.onerror = () => {
        _speaking = false
    }

    currentUtterance = utterance
    _speaking = true
    window.speechSynthesis.speak(utterance)
    console.log(`[TTS] Web Speech fallback: ${langCode}`)
    return true
}

/**
 * Stop all speech (backend audio + Web Speech API).
 */
export function stopSpeaking() {
    // Stop backend audio
    if (currentAudio) {
        currentAudio.pause()
        currentAudio.currentTime = 0
        currentAudio = null
    }
    // Stop Web Speech
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
    }
    currentUtterance = null
    _speaking = false
}

/**
 * Check if speech is currently playing.
 */
export function isSpeaking() {
    if (currentAudio && !currentAudio.paused) return true
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) return true
    return _speaking
}

/**
 * Register a callback for when speech ends.
 */
export function onSpeechEnd(callback) {
    _onEndCallbacks.push(callback)
    return () => {
        _onEndCallbacks = _onEndCallbacks.filter(cb => cb !== callback)
    }
}

/**
 * Speak an advisory object aloud.
 */
export function speakAdvisory(advisory, langCode = 'en') {
    const parts = []
    if (advisory.title) parts.push(advisory.title)
    if (advisory.problem) parts.push(advisory.problem)
    if (advisory.solutions?.length) parts.push(advisory.solutions.join('. '))
    const text = parts.join('. ')
    return speakText(text, langCode)
}

// ─── Translation Helper ──────────────────────────────────

/**
 * Get translated string
 */
export function t(key, langCode = 'en') {
    const translations = TRANSLATIONS[langCode] || TRANSLATIONS['en']
    return translations[key] || TRANSLATIONS['en'][key] || key
}

// ─── TTS Availability Check ──────────────────────────────

/**
 * Check if backend TTS is available.
 * @returns {Promise<{available: boolean, languages: Array}>}
 */
export async function checkTTSAvailability() {
    try {
        const res = await fetch(`${TTS_API_BASE}/voices`, {
            signal: AbortSignal.timeout(3000),
        })
        if (res.ok) return await res.json()
    } catch {}
    return { available: false, languages: [] }
}

// ─── Voice Recognition ───────────────────────────────────

/**
 * Start voice recognition and return transcribed text
 */
export function startVoiceRecognition(langCode = 'en') {
    return new Promise((resolve, reject) => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (!SpeechRecognition) {
            reject(new Error('Speech recognition not supported'))
            return
        }

        const recognition = new SpeechRecognition()
        const lang = LANGUAGES.find(l => l.code === langCode)
        recognition.lang = lang?.bcp || 'en-IN'
        recognition.continuous = false
        recognition.interimResults = false

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript
            resolve(transcript)
        }

        recognition.onerror = (event) => {
            reject(new Error(event.error))
        }

        recognition.start()
    })
}
