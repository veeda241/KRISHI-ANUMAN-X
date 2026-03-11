import { createContext, useContext, useState, useCallback } from 'react'
import { t as translate } from './translations'
import { getPreference, savePreference } from './offline'

const LanguageContext = createContext()

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(() => getPreference('lang', 'en'))

    const changeLang = useCallback((code) => {
        setLang(code)
        savePreference('lang', code)
    }, [])

    const t = useCallback((key) => translate(key, lang), [lang])

    return (
        <LanguageContext.Provider value={{ lang, setLang: changeLang, t }}>
            {children}
        </LanguageContext.Provider>
    )
}

export function useLang() {
    const ctx = useContext(LanguageContext)
    if (!ctx) throw new Error('useLang must be used inside LanguageProvider')
    return ctx
}
