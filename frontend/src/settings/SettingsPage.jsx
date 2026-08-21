import { useState, useEffect } from 'react'
import { useLang } from '../services/LanguageContext'
import { savePreference, getPreference } from '../services/offline'
import { LANGUAGES } from '../services/voice'

const SECTIONS = [
    { id: 'profile', icon: 'person', label: 'Profile' },
    { id: 'notifications', icon: 'notifications', label: 'Notifications' },
    { id: 'display', icon: 'display_settings', label: 'Display' },
    { id: 'language', icon: 'translate', label: 'Language' },
    { id: 'data', icon: 'cloud_sync', label: 'Data & Storage' },
    { id: 'about', icon: 'info', label: 'About' },
]

function Toggle({ enabled, onChange }) {
    return (
        <button
            onClick={() => onChange(!enabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                enabled ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'
            }`}
        >
            <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
        </button>
    )
}

function SectionCard({ icon, title, children }) {
    return (
        <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-primary/10 shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 px-6 py-4 border-b border-primary/10">
                <span className="material-symbols-outlined text-primary text-xl">{icon}</span>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h2>
            </div>
            <div className="px-6 py-4 space-y-4">{children}</div>
        </div>
    )
}

function SettingRow({ label, description, children }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2">
            <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</p>
                {description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
                )}
            </div>
            <div className="shrink-0">{children}</div>
        </div>
    )
}

function TextInput({ value, onChange, placeholder, type = 'text' }) {
    return (
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition"
        />
    )
}

export default function SettingsPage() {
    const { lang, setLang, t } = useLang()
    const [activeSection, setActiveSection] = useState('profile')

    // Profile
    const [profile, setProfile] = useState(() => ({
        name: getPreference('profile_name', ''),
        phone: getPreference('profile_phone', ''),
        farmName: getPreference('profile_farm_name', ''),
        location: getPreference('profile_location', ''),
    }))

    // Notifications
    const [notifications, setNotifications] = useState(() => ({
        soilAlerts: getPreference('notif_soil_alerts', true),
        weatherAlerts: getPreference('notif_weather_alerts', true),
        pestAlerts: getPreference('notif_pest_alerts', true),
        advisoryAlerts: getPreference('notif_advisory_alerts', true),
        smsAlerts: getPreference('notif_sms_alerts', false),
    }))

    // Display
    const [display, setDisplay] = useState(() => ({
        darkMode: getPreference('dark_mode', false),
        units: getPreference('units', 'metric'),
        compactView: getPreference('compact_view', false),
    }))

    // Data
    const [cacheInfo, setCacheInfo] = useState({ count: 0, size: '0 KB' })

    useEffect(() => {
        // Calculate cache size
        let count = 0
        let totalSize = 0
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)
            if (key?.startsWith('agripulse_')) {
                count++
                totalSize += localStorage.getItem(key)?.length || 0
            }
        }
        const sizeStr = totalSize > 1024 * 1024
            ? `${(totalSize / (1024 * 1024)).toFixed(1)} MB`
            : totalSize > 1024
                ? `${(totalSize / 1024).toFixed(1)} KB`
                : `${totalSize} B`
        setCacheInfo({ count, size: sizeStr })
    }, [])

    const updateProfile = (key, value) => {
        const updated = { ...profile, [key]: value }
        setProfile(updated)
        savePreference(`profile_${key === 'farmName' ? 'farm_name' : key}`, value)
    }

    const updateNotification = (key, value) => {
        const updated = { ...notifications, [key]: value }
        setNotifications(updated)
        const prefKey = `notif_${key.replace(/([A-Z])/g, '_$1').toLowerCase()}`
        savePreference(prefKey, value)
    }

    const updateDisplay = (key, value) => {
        const updated = { ...display, [key]: value }
        setDisplay(updated)
        savePreference(`dark_mode`, updated.darkMode)
        savePreference(`units`, updated.units)
        savePreference(`compact_view`, updated.compactView)

        if (key === 'darkMode') {
            document.documentElement.classList.toggle('dark', value)
        }
    }

    const clearCache = () => {
        const keys = []
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)
            if (key?.startsWith('agripulse_cache_')) keys.push(key)
        }
        keys.forEach((k) => localStorage.removeItem(k))
        setCacheInfo({ count: 0, size: '0 B' })
    }

    return (
        <div className="p-6 lg:p-8">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary">settings</span>
                        {t('settings')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        Manage your account, preferences, and app settings
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Section Tabs (mobile: horizontal scroll, desktop: sidebar) */}
                    <nav className="flex lg:flex-col gap-2 overflow-x-auto lg:w-56 shrink-0 pb-2 lg:pb-0">
                        {SECTIONS.map((s) => (
                            <button
                                key={s.id}
                                onClick={() => setActiveSection(s.id)}
                                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                                    activeSection === s.id
                                        ? 'bg-primary text-white shadow-sm shadow-emerald-700/20'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-slate-800'
                                }`}
                            >
                                <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
                                {s.label}
                            </button>
                        ))}
                    </nav>

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-6">
                        {/* Profile */}
                        {activeSection === 'profile' && (
                            <>
                                <SectionCard icon="person" title="Profile Information">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block">Full Name</label>
                                            <TextInput
                                                value={profile.name}
                                                onChange={(v) => updateProfile('name', v)}
                                                placeholder="e.g. Ramesh Kumar"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block">Phone Number</label>
                                            <TextInput
                                                value={profile.phone}
                                                onChange={(v) => updateProfile('phone', v)}
                                                placeholder="+91 98765 43210"
                                                type="tel"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block">Farm Name</label>
                                            <TextInput
                                                value={profile.farmName}
                                                onChange={(v) => updateProfile('farmName', v)}
                                                placeholder="e.g. Green Valley Farm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block">Location</label>
                                            <TextInput
                                                value={profile.location}
                                                onChange={(v) => updateProfile('location', v)}
                                                placeholder="e.g. Nashik, Maharashtra"
                                            />
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
                                        <span className="material-symbols-outlined text-[14px]">lock</span>
                                        Profile data is stored locally on your device and never sent to external servers.
                                    </p>
                                </SectionCard>

                                <SectionCard icon="account_circle" title="Plan & Subscription">
                                    <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200/50">
                                        <div className="size-12 rounded-full bg-primary flex items-center justify-center">
                                            <span className="material-symbols-outlined text-white text-xl">workspace_premium</span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">KRISHI-ANUMAN-X Premium</p>
                                            <p className="text-xs text-slate-500">Full access to all AI models, unlimited scans, and real-time advisories</p>
                                        </div>
                                        <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">Active</span>
                                    </div>
                                </SectionCard>
                            </>
                        )}

                        {/* Notifications */}
                        {activeSection === 'notifications' && (
                            <SectionCard icon="notifications" title="Notification Preferences">
                                <p className="text-xs text-slate-500 mb-2">Choose which alerts you want to receive.</p>
                                <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                    <SettingRow
                                        label="Soil Moisture Alerts"
                                        description="Get notified when soil moisture drops below optimal levels"
                                    >
                                        <Toggle
                                            enabled={notifications.soilAlerts}
                                            onChange={(v) => updateNotification('soilAlerts', v)}
                                        />
                                    </SettingRow>
                                    <SettingRow
                                        label="Weather Alerts"
                                        description="Frost, heat waves, and extreme weather warnings"
                                    >
                                        <Toggle
                                            enabled={notifications.weatherAlerts}
                                            onChange={(v) => updateNotification('weatherAlerts', v)}
                                        />
                                    </SettingRow>
                                    <SettingRow
                                        label="Pest & Disease Alerts"
                                        description="AI-detected pest and disease risk notifications"
                                    >
                                        <Toggle
                                            enabled={notifications.pestAlerts}
                                            onChange={(v) => updateNotification('pestAlerts', v)}
                                        />
                                    </SettingRow>
                                    <SettingRow
                                        label="Advisory Notifications"
                                        description="Receive new advisory recommendations from AI"
                                    >
                                        <Toggle
                                            enabled={notifications.advisoryAlerts}
                                            onChange={(v) => updateNotification('advisoryAlerts', v)}
                                        />
                                    </SettingRow>
                                    <SettingRow
                                        label="SMS Alerts"
                                        description="Receive critical alerts via SMS (requires phone number in profile)"
                                    >
                                        <Toggle
                                            enabled={notifications.smsAlerts}
                                            onChange={(v) => updateNotification('smsAlerts', v)}
                                        />
                                    </SettingRow>
                                </div>
                            </SectionCard>
                        )}

                        {/* Display */}
                        {activeSection === 'display' && (
                            <>
                                <SectionCard icon="display_settings" title="Appearance">
                                    <SettingRow
                                        label="Dark Mode"
                                        description="Use dark theme for easier viewing in low light"
                                    >
                                        <Toggle
                                            enabled={display.darkMode}
                                            onChange={(v) => updateDisplay('darkMode', v)}
                                        />
                                    </SettingRow>
                                    <SettingRow
                                        label="Compact View"
                                        description="Show more data on screen with tighter spacing"
                                    >
                                        <Toggle
                                            enabled={display.compactView}
                                            onChange={(v) => updateDisplay('compactView', v)}
                                        />
                                    </SettingRow>
                                </SectionCard>

                                <SectionCard icon="straighten" title="Measurement Units">
                                    <div className="space-y-2">
                                        {[
                                            { value: 'metric', label: 'Metric', desc: 'Celsius, mm, km/h, kg/ha' },
                                            { value: 'imperial', label: 'Imperial', desc: 'Fahrenheit, inches, mph, bushels/acre' },
                                        ].map((opt) => (
                                            <label
                                                key={opt.value}
                                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                                    display.units === opt.value
                                                        ? 'border-primary bg-primary/5'
                                                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="units"
                                                    value={opt.value}
                                                    checked={display.units === opt.value}
                                                    onChange={() => updateDisplay('units', opt.value)}
                                                    className="sr-only"
                                                />
                                                <div className={`size-4 rounded-full border-2 flex items-center justify-center ${
                                                    display.units === opt.value ? 'border-primary' : 'border-slate-300 dark:border-slate-600'
                                                }`}>
                                                    {display.units === opt.value && (
                                                        <div className="size-2 rounded-full bg-primary" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{opt.label}</p>
                                                    <p className="text-xs text-slate-500">{opt.desc}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </SectionCard>
                            </>
                        )}

                        {/* Language */}
                        {activeSection === 'language' && (
                            <SectionCard icon="translate" title="Language & Region">
                                <p className="text-xs text-slate-500 mb-2">
                                    Choose your preferred language for the entire app interface.
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {LANGUAGES.map((l) => (
                                        <button
                                            key={l.code}
                                            onClick={() => setLang(l.code)}
                                            className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                                                lang === l.code
                                                    ? 'border-primary bg-primary/5 shadow-sm'
                                                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                            }`}
                                        >
                                            <span className="text-xl">{l.flag}</span>
                                            <div className="min-w-0">
                                                <p className={`text-sm font-semibold truncate ${
                                                    lang === l.code ? 'text-primary' : 'text-slate-800 dark:text-slate-200'
                                                }`}>
                                                    {l.label}
                                                </p>
                                            </div>
                                            {lang === l.code && (
                                                <span className="ml-auto text-primary">
                                                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </SectionCard>
                        )}

                        {/* Data & Storage */}
                        {activeSection === 'data' && (
                            <>
                                <SectionCard icon="cloud_sync" title="Offline Cache">
                                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Cached Data</p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {cacheInfo.count} items • {cacheInfo.size} used
                                            </p>
                                        </div>
                                        <button
                                            onClick={clearCache}
                                            className="px-4 py-2 text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors"
                                        >
                                            Clear Cache
                                        </button>
                                    </div>
                                    <p className="text-xs text-slate-400">
                                        Cached data includes sensor readings and advisory history. Clearing cache does not delete your profile or preferences.
                                    </p>
                                </SectionCard>

                                <SectionCard icon="download" title="Export Data">
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        Download your farm data, advisory history, and scan results as a JSON file.
                                    </p>
                                    <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors">
                                        <span className="material-symbols-outlined text-[18px]">download</span>
                                        Export All Data
                                    </button>
                                </SectionCard>
                            </>
                        )}

                        {/* About */}
                        {activeSection === 'about' && (
                            <>
                                <SectionCard icon="info" title="About KRISHI-ANUMAN-X">
                                    <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200/50">
                                        <div className="size-14 rounded-2xl bg-primary flex items-center justify-center">
                                            <span className="material-symbols-outlined text-white text-2xl">agriculture</span>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">KRISHI-ANUMAN-X</h3>
                                            <p className="text-xs text-slate-500">Spectral super-resolution, Tabular KAN risk prediction, plot-level digital twin, and agentic RAG verification.</p>
                                            <p className="text-xs text-slate-400 mt-1">Version 1.0.0 • Built for Indian Farmers</p>
                                        </div>
                                    </div>
                                </SectionCard>

                                <SectionCard icon="smart_toy" title="AI Models">
                                    <div className="space-y-3">
                                        {[
                                            { name: 'Plant Disease Scanner', desc: 'ViT-based image classification', status: 'LIVE' },
                                            { name: 'Pest Detection', desc: 'ViT pest/insect classifier', status: 'LIVE' },
                                            { name: 'Risk Prediction', desc: 'Tabular KAN risk model', status: 'LIVE' },
                                            { name: 'Advisory RAG', desc: 'Agentic RAG verification', status: 'LIVE' },
                                        ].map((model, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{model.name}</p>
                                                    <p className="text-xs text-slate-500">{model.desc}</p>
                                                </div>
                                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                                                    {model.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </SectionCard>

                                <SectionCard icon="link" title="Links">
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { icon: 'description', label: 'Documentation' },
                                            { icon: 'policy', label: 'Privacy Policy' },
                                            { icon: 'gavel', label: 'Terms of Service' },
                                            { icon: 'support', label: 'Support Center' },
                                        ].map((link, i) => (
                                            <button
                                                key={i}
                                                className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary/30 hover:bg-primary/5 transition-all text-left"
                                            >
                                                <span className="material-symbols-outlined text-primary text-[18px]">{link.icon}</span>
                                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{link.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </SectionCard>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
