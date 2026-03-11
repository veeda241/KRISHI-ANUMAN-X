import { Link } from 'react-router-dom'
import { useState } from 'react'

export default function SignUpPage() {
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        window.location.href = '/dashboard'
    }

    return (
        <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark">
            {/* Navigation Header */}
            <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-primary/10 px-6 md:px-20 py-4 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-50">
                <Link to="/" className="flex items-center gap-3 text-slate-900 dark:text-slate-100">
                    <div className="flex items-center justify-center p-2 bg-primary rounded-lg">
                        <span className="material-symbols-outlined text-background-dark" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
                    </div>
                    <h2 className="text-xl font-bold leading-tight tracking-tight">AgriPulse</h2>
                </Link>
                <div className="hidden md:flex gap-6 items-center">
                    <a className="text-sm font-medium hover:text-primary transition-colors" href="#">Pricing</a>
                    <a className="text-sm font-medium hover:text-primary transition-colors" href="#">Resources</a>
                    <a className="px-4 py-2 border border-primary/20 rounded-lg text-sm font-medium hover:bg-primary/5" href="#">Help Center</a>
                </div>
            </header>

            <main className="flex-1 flex items-center justify-center p-4 md:p-8">
                <div className="w-full max-w-[1100px] grid md:grid-cols-2 gap-8 items-center">
                    {/* Left Column */}
                    <div className="hidden md:flex flex-col gap-6 pr-12">
                        <div className="rounded-2xl bg-primary/10 p-8 border border-primary/20">
                            <h1 className="text-5xl font-black leading-tight tracking-tighter mb-4 text-slate-900 dark:text-slate-100">
                                Empower your <span className="text-primary">agricultural</span> future.
                            </h1>
                            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
                                Join thousands of farmers and organizations using AgriPulse to optimize yields and streamline operations.
                            </p>
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-primary">check_circle</span>
                                    <span className="text-sm font-medium">Real-time crop monitoring</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-primary">check_circle</span>
                                    <span className="text-sm font-medium">Advanced resource planning</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-primary">check_circle</span>
                                    <span className="text-sm font-medium">Predictive weather analytics</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Sign Up Form */}
                    <div className="bg-white dark:bg-slate-900/50 p-8 md:p-10 rounded-3xl shadow-xl shadow-primary/5 border border-primary/10">
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold tracking-tight mb-2">Create Account</h2>
                            <p className="text-slate-500 dark:text-slate-400">Join the AgriPulse community today</p>
                        </div>

                        <form className="space-y-5" onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                                    <div className="relative">
                                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">person</span>
                                        <input
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-primary/20 bg-background-light dark:bg-background-dark/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                                            placeholder="John Doe"
                                            type="text"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Farm / Organization</label>
                                    <div className="relative">
                                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">potted_plant</span>
                                        <input
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-primary/20 bg-background-light dark:bg-background-dark/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                                            placeholder="Green Valley Farms"
                                            type="text"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">mail</span>
                                    <input
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-primary/20 bg-background-light dark:bg-background-dark/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                                        placeholder="name@example.com"
                                        type="email"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">lock</span>
                                    <input
                                        className="w-full pl-10 pr-12 py-3 rounded-xl border border-primary/20 bg-background-light dark:bg-background-dark/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                                        placeholder="••••••••"
                                        type={showPassword ? 'text' : 'password'}
                                    />
                                    <button
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary"
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        <span className="material-symbols-outlined text-xl">
                                            {showPassword ? 'visibility_off' : 'visibility'}
                                        </span>
                                    </button>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">Must be at least 8 characters with a number.</p>
                            </div>

                            <div className="flex items-start gap-3 py-2">
                                <input className="mt-1 rounded border-primary/30 text-primary focus:ring-primary bg-background-light dark:bg-background-dark" id="terms" type="checkbox" />
                                <label className="text-sm text-slate-600 dark:text-slate-400" htmlFor="terms">
                                    I agree to the <a className="text-primary font-medium hover:underline" href="#">Terms of Service</a> and{' '}
                                    <a className="text-primary font-medium hover:underline" href="#">Privacy Policy</a>.
                                </label>
                            </div>

                            <button className="w-full bg-primary hover:bg-primary/90 text-background-dark font-bold py-4 rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2" type="submit">
                                <span>Create Account</span>
                                <span className="material-symbols-outlined">arrow_forward</span>
                            </button>

                            <div className="flex items-center gap-4 py-2">
                                <div className="h-px flex-1 bg-primary/10" />
                                <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">or sign up with</span>
                                <div className="h-px flex-1 bg-primary/10" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <button className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-primary/10 hover:bg-primary/5 transition-colors text-sm font-medium" type="button">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="currentColor" />
                                    </svg>
                                    Google
                                </button>
                                <button className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-primary/10 hover:bg-primary/5 transition-colors text-sm font-medium" type="button">
                                    <span className="material-symbols-outlined text-xl">desktop_windows</span>
                                    Apple
                                </button>
                            </div>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Already have an account?{' '}
                                <Link className="text-primary font-bold hover:underline ml-1" to="/login">Log In</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="p-6 text-center text-xs text-slate-400 dark:text-slate-600">
                © 2024 AgriPulse Inc. All rights reserved. Precise agriculture for a sustainable world.
            </footer>
        </div>
    )
}
