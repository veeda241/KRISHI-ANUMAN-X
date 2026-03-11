import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { LANGUAGES, speakText, stopSpeaking, isSpeaking } from '../services/voice'
import { isOnline } from '../services/offline'
import { useLang } from '../services/LanguageContext'

export default function DashboardLayout() {
    const location = useLocation()
    const { lang, setLang, t } = useLang()
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [showLangPicker, setShowLangPicker] = useState(false)
    const [speaking, setSpeaking] = useState(false)
    const [online, setOnline] = useState(isOnline())

    const navItems = [
        { path: '/dashboard', icon: 'dashboard', label: t('dashboard') },
        { path: '/disease-detection', icon: 'search', label: t('disease_scanner') },
        { path: '/crop-recommendation', icon: 'compost', label: t('smart_crop_check'), highlight: true },
        { path: '/crop-health', icon: 'monitoring', label: t('crop_health') },
        { path: '/pest-control', icon: 'bug_report', label: t('pest_control'), badge: 3 },
        { path: '/sensors', icon: 'sensors', label: t('sensors') },
        { path: '/yield-prediction', icon: 'trending_up', label: t('yield_profit') },
        { path: '/roi-calculator', icon: 'calculate', label: t('roi_calculator') }
    ]

    const bottomNav = [
        { path: '#', icon: 'settings', label: t('settings') },
        { path: '#', icon: 'help', label: t('support') },
    ]

    // Monitor online status
    useEffect(() => {
        const handleOnline = () => setOnline(true)
        const handleOffline = () => setOnline(false)
        window.addEventListener('online', handleOnline)
        window.addEventListener('offline', handleOffline)
        return () => {
            window.removeEventListener('online', handleOnline)
            window.removeEventListener('offline', handleOffline)
        }
    }, [])

    // Polling for speaking state
    useEffect(() => {
        const interval = setInterval(() => setSpeaking(isSpeaking()), 500)
        return () => { clearInterval(interval); stopSpeaking() }
    }, [])

    const changeLang = (code) => {
        setLang(code)
        setShowLangPicker(false)
    }

    const handleSpeakAll = () => {
        if (speaking) { stopSpeaking(); return }
        // Simple screen reader heuristic: read main content text
        const mainText = document.querySelector('main')?.innerText || 'No text found.'
        // Filter out button labels and menus for cleaner text-to-speech
        const cleanText = mainText.split('\n').filter(line => line.length > 5 && !line.includes('Stop')).join('. ')
        speakText(cleanText.substring(0, 1000), lang)
    }

    return (
        <div className="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark">
            {/* Sidebar */}
            <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} border-r border-primary/20 flex flex-col bg-white dark:bg-background-dark/90 shrink-0 transition-all duration-300`}>
                {/* Logo */}
                <div className="flex items-center gap-3 px-6 py-5 border-b border-primary/20">
                    <div className="size-8 text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-3xl">agriculture</span>
                    </div>
                    {sidebarOpen && (
                        <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold leading-tight tracking-tight">
                            AgriPulse AI
                        </h2>
                    )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 overflow-y-auto">
                    <div className="flex flex-col gap-6">
                        {/* User Profile */}
                        <div className="flex items-center gap-3 p-2 rounded-xl bg-primary/10">
                            <div
                                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border-2 border-primary/30"
                                style={{
                                    backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCb68lKwzFUVFNuXTa3pfqECCpbhl8kND_ezmOYt0fVNo5N_r3Ir5Xu_q2FoKzZPWv_-_NYlf_gXKzSln2s4DrwpBGUsXUqukxqk5AMd-PghSQWp2PxqMtLZDrqqa97OtEISAnCLf3-K09o3LHrGK4bngrEKXFYbMJQE4O_xPmP1Ehhs4Ycv4sGsaNOJxi_anUXMgKG6EAEPBvn2m0n5HLJ6aq2CY-GxEm92YJ4wCJdNVotlqunMZKdvXF7XYMSTcadNQHpHmKBclc')`
                                }}
                            />
                            {sidebarOpen && (
                                <div className="flex flex-col overflow-hidden">
                                    <h3 className="text-slate-900 dark:text-slate-100 text-sm font-semibold truncate">{t('farmer')}</h3>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs truncate">{t('premium_plan')}</p>
                                </div>
                            )}
                        </div>

                        {/* Navigation */}
                        <nav className="flex flex-col gap-1">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive
                                            ? 'bg-primary text-slate-900 font-medium'
                                            : item.highlight
                                                ? 'bg-primary/5 text-primary font-bold border border-primary/20 hover:bg-primary/10'
                                                : 'text-slate-600 dark:text-slate-300 hover:bg-primary/10 hover:text-slate-900 dark:hover:text-slate-100'
                                        }`
                                    }
                                >
                                    <span className={`material-symbols-outlined ${item.icon === 'bug_report' && location.pathname !== item.path ? 'text-rose-500' : ''}`}>
                                        {item.icon}
                                    </span>
                                    {sidebarOpen && <span className="text-sm">{item.label}</span>}
                                    {sidebarOpen && item.badge && location.pathname !== item.path && (
                                        <span className="ml-auto bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                            {item.badge}
                                        </span>
                                    )}
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    {/* Bottom section */}
                    <div className="flex flex-col gap-4 mt-8 border-t border-primary/20 pt-4">
                        <NavLink
                            to="/dashboard"
                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg h-10 bg-primary text-slate-900 text-sm font-bold shadow-sm hover:bg-primary/90 transition-colors"
                        >
                            <span className="material-symbols-outlined text-[20px]">add</span>
                            {sidebarOpen && <span>{t('add_new_field')}</span>}
                        </NavLink>
                        <nav className="flex flex-col gap-1">
                            {bottomNav.map((item, idx) => (
                                <a
                                    key={idx}
                                    href={item.path}
                                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-primary/10 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                                    {sidebarOpen && <span className="text-sm">{item.label}</span>}
                                </a>
                            ))}
                        </nav>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Top Header */}
                <header className="flex items-center justify-between border-b border-primary/20 px-8 py-4 bg-background-light dark:bg-background-dark/95 backdrop-blur-sm z-10 shrink-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 rounded-lg hover:bg-primary/10 transition-colors"
                        >
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <div className="flex-1 max-w-md">
                            <div className="flex items-center h-10 px-4 rounded-xl bg-primary/10 border border-primary/20 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all">
                                <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 mr-2">search</span>
                                <input
                                    className="w-full bg-transparent border-none focus:ring-0 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 p-0"
                                    placeholder={t('search_placeholder')}
                                    type="text"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 ml-4">
                        <button className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-slate-700 dark:text-slate-300 hover:bg-primary/20 transition-colors relative">
                            <span className="material-symbols-outlined">notifications</span>
                            <span className="absolute top-2 right-2 size-2 bg-rose-500 rounded-full border border-background-light dark:border-background-dark" />
                        </button>
                        <button className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-slate-700 dark:text-slate-300 hover:bg-primary/20 transition-colors">
                            <span className="material-symbols-outlined">download</span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark custom-scrollbar">
                    <Outlet />
                </div>

                {/* Global Bottom Action Bar (One-Handed Operation) */}
                <div className="bg-white dark:bg-slate-900 border-t-2 border-slate-200 dark:border-slate-800 px-4 py-3 shadow-2xl shrink-0 z-50">
                    <div className="grid grid-cols-4 gap-2 max-w-4xl mx-auto w-full">
                        <button onClick={handleSpeakAll}
                            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-bold active:scale-90 transition-transform ${speaking ? 'bg-red-500 text-white animate-pulse' : 'bg-primary/10 text-primary'}`}>
                            <span className="material-symbols-outlined text-xl">{speaking ? 'stop' : 'record_voice_over'}</span>
                            {speaking ? t('stop_speaking') : t('speak')}
                        </button>
                        <div className="relative flex justify-center">
                            <button onClick={() => setShowLangPicker(!showLangPicker)}
                                className="w-full min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-0.5 text-xs font-bold text-slate-600 dark:text-slate-300 active:scale-90 transition-transform">
                                <span className="text-xl">{LANGUAGES.find(l => l.code === lang)?.flag || '🌐'}</span>
                                {t('language')}
                            </button>
                            {showLangPicker && (
                                <div className="absolute bottom-[110%] left-0 sm:left-auto sm:right-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-[100] py-2 w-56 max-h-80 overflow-y-auto">
                                    {LANGUAGES.map(l => (
                                        <button key={l.code} onClick={() => changeLang(l.code)}
                                            className={`w-full text-left px-4 py-3 text-sm flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700 min-h-[44px] ${lang === l.code ? 'bg-primary/10 font-bold' : ''}`}>
                                            <span className="text-lg">{l.flag}</span>
                                            <span>{l.label}</span>
                                            {lang === l.code && <span className="ml-auto text-primary">✓</span>}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button onClick={() => window.location.reload()}
                            className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-0.5 text-xs font-bold text-slate-600 dark:text-slate-300 active:scale-90 transition-transform">
                            <span className="material-symbols-outlined text-xl">refresh</span>
                            {t('refresh')}
                        </button>
                        <button className="min-h-[52px] rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-0.5 text-xs font-bold text-slate-600 dark:text-slate-300 active:scale-90 transition-transform relative">
                            <span className="material-symbols-outlined text-xl">{online ? 'wifi' : 'wifi_off'}</span>
                            {online ? t('online') : t('offline')}
                            <span className={`absolute top-1 right-1 w-2 h-2 rounded-full ${online ? 'bg-green-500' : 'bg-red-500'}`} />
                        </button>
                    </div>
                </div>
            </main>
        </div>
    )
}
