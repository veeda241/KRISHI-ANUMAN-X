/**
 * Voice & Language Service
 * - Text-to-Speech for reading advisories aloud
 * - Multi-language support for 11 Indian languages
 * - Voice command recognition
 */

// ─── Supported Languages ──────────────────────────────────
export const LANGUAGES = [
    { code: 'en', label: 'English', bcp: 'en-IN', flag: '🇬🇧' },
    { code: 'hi', label: 'हिन्दी (Hindi)', bcp: 'hi-IN', flag: '🇮🇳' },
    { code: 'ta', label: 'தமிழ் (Tamil)', bcp: 'ta-IN', flag: '🇮🇳' },
    { code: 'te', label: 'తెలుగు (Telugu)', bcp: 'te-IN', flag: '🇮🇳' },
    { code: 'mr', label: 'मराठी (Marathi)', bcp: 'mr-IN', flag: '🇮🇳' },
    { code: 'bn', label: 'বাংলা (Bengali)', bcp: 'bn-IN', flag: '🇮🇳' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)', bcp: 'gu-IN', flag: '🇮🇳' },
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', bcp: 'kn-IN', flag: '🇮🇳' },
    { code: 'ml', label: 'മലയാളം (Malayalam)', bcp: 'ml-IN', flag: '🇮🇳' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)', bcp: 'pa-IN', flag: '🇮🇳' },
    { code: 'or', label: 'ଓଡ଼ିଆ (Odia)', bcp: 'or-IN', flag: '🇮🇳' },
    { code: 'as', label: 'অসমীয়া (Assamese)', bcp: 'as-IN', flag: '🇮🇳' },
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

// ─── Text-to-Speech ───────────────────────────────────────

let currentUtterance = null

/**
 * Speak text aloud using Web Speech API
 * @param {string} text - The text to read aloud
 * @param {string} langCode - Language code (e.g., 'hi', 'ta', 'en')
 */
export function speakText(text, langCode = 'en') {
    if (!('speechSynthesis' in window)) return false

    // Stop current speech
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

    currentUtterance = utterance
    window.speechSynthesis.speak(utterance)
    return true
}

export function stopSpeaking() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
    }
}

export function isSpeaking() {
    return 'speechSynthesis' in window && window.speechSynthesis.speaking
}

/**
 * Speak an advisory object aloud
 * @param {object} advisory - Advisory object with title, problem, solutions
 * @param {string} langCode - Language code
 */
export function speakAdvisory(advisory, langCode = 'en') {
    const text = `${advisory.title}. ${advisory.problem}. ${advisory.solutions.join('. ')}`
    return speakText(text, langCode)
}

// ─── Translation Helper ──────────────────────────────────

/**
 * Get translated string
 * @param {string} key - Translation key
 * @param {string} langCode - Language code
 */
export function t(key, langCode = 'en') {
    const translations = TRANSLATIONS[langCode] || TRANSLATIONS['en']
    return translations[key] || TRANSLATIONS['en'][key] || key
}

// ─── Voice Recognition ───────────────────────────────────

/**
 * Start voice recognition and return transcribed text
 * @param {string} langCode - Language code for recognition
 * @returns {Promise<string>} Transcribed text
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
