import { Link } from 'react-router-dom'
import { useState } from 'react'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        // Navigate to dashboard on login
        window.location.href = '/dashboard'
    }

    return (
        <div className="flex min-h-screen flex-col lg:flex-row">
            {/* Left Section: Branding */}
            <div className="relative hidden w-full lg:flex lg:w-1/2 xl:w-2/3 bg-background-dark overflow-hidden">
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-background-dark via-background-dark/40 to-transparent" />
                <div
                    className="absolute inset-0 z-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCH7ofuZvqUlSJUGpM0gRJjWATbWJttBjpcxnEci6LR3gwStSA8iuVF2O4JKA9gi2HInXD4OSxt5F96fmjWY2ZBYOiwLDtcTihSYoANKNAXIs624ks0Jw4elz5CEZIqFZHMNx9VSYBK0qxUcWYGtUzc6dcFljNk-_wOe3K7AnYgzuwI6UJcYeRU-WN4HDnLprid3mwG8c1h0GizU0aM5J6GeWsc71jijEHX-O1JVP74m4S1Ca_c0FTex3DbToIE0q0mMEvdYT8wZM4')`
                    }}
                />
                <div className="relative z-20 flex h-full w-full flex-col justify-between p-12 text-white">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-background-dark">
                            <span className="material-symbols-outlined font-bold">potted_plant</span>
                        </div>
                        <span className="text-2xl font-bold tracking-tight">KRISHI-ANUMAN-X</span>
                    </Link>
                    <div className="max-w-xl">
                        <h1 className="mb-6 text-5xl font-bold leading-tight">
                            The Future of Sustainable Farming is AI-Powered
                        </h1>
                        <p className="text-lg text-slate-200">
                            Harness real-time crop analytics, predictive soil health monitoring, and automated precision irrigation from a single dashboard.
                        </p>
                        <div className="mt-12 flex gap-8">
                            <div className="flex flex-col">
                                <span className="text-3xl font-bold text-primary">24%</span>
                                <span className="text-sm text-slate-300">Yield Increase</span>
                            </div>
                            <div className="flex flex-col border-l border-white/20 pl-8">
                                <span className="text-3xl font-bold text-primary">35%</span>
                                <span className="text-sm text-slate-300">Water Saved</span>
                            </div>
                            <div className="flex flex-col border-l border-white/20 pl-8">
                                <span className="text-3xl font-bold text-primary">12k+</span>
                                <span className="text-sm text-slate-300">Active Farms</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Section: Login Form */}
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-12 lg:w-1/2 xl:w-1/3 bg-background-light dark:bg-background-dark">
                <div className="w-full max-w-md space-y-8">
                    <div className="lg:hidden flex justify-center mb-8">
                        <Link to="/" className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-background-dark">
                                <span className="material-symbols-outlined font-bold">potted_plant</span>
                            </div>
                            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">KRISHI-ANUMAN-X</span>
                        </Link>
                    </div>

                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Welcome back</h2>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Please enter your details to access your dashboard</p>
                    </div>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="currentColor" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="currentColor" />
                                </svg>
                                Google
                            </button>
                            <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                <span className="material-symbols-outlined text-lg">desktop_windows</span>
                                Microsoft
                            </button>
                        </div>

                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-background-light dark:bg-background-dark px-2 text-slate-500">Or continue with email</span>
                            </div>
                        </div>

                        <form className="space-y-5" onSubmit={handleSubmit}>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5" htmlFor="email">
                                    Email address
                                </label>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">mail</span>
                                    <input
                                        className="block w-full rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 pl-11 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 transition-all sm:text-sm"
                                        id="email"
                                        placeholder="farmer@agripulse.ai"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="password">
                                        Password
                                    </label>
                                    <a className="text-sm font-semibold text-primary hover:text-primary/80" href="#">Forgot password?</a>
                                </div>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">lock</span>
                                    <input
                                        className="block w-full rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 pl-11 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 transition-all sm:text-sm"
                                        id="password"
                                        placeholder="••••••••"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex items-center">
                                <input
                                    className="checkbox-custom h-4 w-4 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-primary focus:ring-primary focus:ring-offset-0"
                                    id="remember-me"
                                    type="checkbox"
                                />
                                <label className="ml-2 block text-sm text-slate-600 dark:text-slate-400" htmlFor="remember-me">
                                    Remember me for 30 days
                                </label>
                            </div>

                            <button
                                className="flex w-full justify-center rounded-xl bg-primary px-4 py-3 text-sm font-bold text-background-dark shadow-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all"
                                type="submit"
                            >
                                Sign In to KRISHI-ANUMAN-X
                            </button>
                        </form>

                        <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-6">
                            New to KRISHI-ANUMAN-X?{' '}
                            <Link className="font-semibold text-primary hover:text-primary/80" to="/signup">
                                Start your 14-day free trial
                            </Link>
                        </p>
                    </div>

                    <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6">
                        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 text-xs text-slate-500 dark:text-slate-500">
                            <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-sm">verified_user</span>
                                <span>SOC2 Type II Certified</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-sm">lock</span>
                                <span>End-to-end encrypted</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
