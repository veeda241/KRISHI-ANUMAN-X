import { Link } from 'react-router-dom'

export default function LandingPage() {
    return (
        <div className="bg-white text-slate-900 overflow-x-hidden">
            {/* Header */}
            <header className="w-full bg-white/90 backdrop-blur-md sticky top-0 z-50 py-4 px-6 md:px-12 flex justify-between items-center border-b border-slate-100">
                <div className="flex items-center gap-2">
                    <svg className="w-8 h-8 text-primary" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19,15C19,13.34 17.66,12 16,12H13V11H16V9H13V8H11V11H8C6.34,11 5,12.34 5,14V17H19V15M3,17H21V19H3V17M12,2C6.48,2 2,6.48 2,12V15H4V12C4,7.58 7.58,4 12,4C16.42,4 20,7.58 20,12V15H22V12C22,6.48 17.52,2 12,2Z" />
                    </svg>
                    <span className="text-xl font-bold tracking-tight">AgriPulse AI</span>
                </div>
                <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
                    <a className="hover:text-primary transition-colors" href="#features">Features</a>
                    <a className="hover:text-primary transition-colors" href="#how">How it Works</a>
                    <a className="hover:text-primary transition-colors" href="#pricing">Pricing</a>
                    <a className="hover:text-primary transition-colors" href="#contact">Contact</a>
                </nav>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors hidden md:block">
                        Log In
                    </Link>
                    <Link
                        to="/signup"
                        className="bg-primary hover:bg-primary/90 text-black font-bold py-2 px-6 rounded-lg text-sm transition-all shadow-sm"
                    >
                        Get Started
                    </Link>
                </div>
            </header>

            {/* Hero Section */}
            <section className="max-w-7xl mx-auto px-4 py-8 md:py-12">
                <div className="hero-bg min-h-[500px] md:min-h-[600px] rounded-[32px] flex flex-col items-center justify-center text-center p-8 md:p-16 text-white relative overflow-hidden">
                    <div className="max-w-3xl z-10">
                        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                            AI-Powered Agricultural Monitoring
                        </h1>
                        <p className="text-lg md:text-xl text-slate-200 mb-10 font-light max-w-2xl mx-auto leading-relaxed">
                            Empowering farmers and agronomists with real-time insights for healthier crops, optimized resources, and higher yields.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                to="/signup"
                                className="bg-primary hover:bg-primary/90 text-black font-bold py-4 px-8 rounded-lg text-base w-full sm:w-auto shadow-lg transition-transform hover:scale-105"
                            >
                                Start Free Trial
                            </Link>
                            <Link
                                to="/dashboard"
                                className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold py-4 px-8 rounded-lg text-base w-full sm:w-auto border border-white/20 transition-all"
                            >
                                View Demo
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Intro */}
            <section className="max-w-4xl mx-auto px-6 py-16 text-center" id="features">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                    Actionable Insights from the Sky to the Soil
                </h2>
                <p className="text-slate-500 text-lg leading-relaxed">
                    Discover how AgriPulse AI transforms agricultural monitoring with cutting-edge machine learning and satellite imagery.
                </p>
            </section>

            {/* Features Grid */}
            <section className="max-w-7xl mx-auto px-6 pb-24">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Card 1: Crop Health */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="rounded-xl overflow-hidden mb-6 h-48">
                            <img
                                alt="Real-time Crop Health Map"
                                className="w-full h-full object-cover"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD18O_4gRBA4C4uBwcMwv9cuWTjxDDowCfRPNmCrVOdc25EfjQC9b6jf0bXxJMB4xuts8UH01A1OyCT5MTkza2BlJVqxv9izLcXSKFoSQCd0Po2nzvDFoJ1ypKTwnEew8jtCt-QDZ3jnGq3oiGOHibJnRWB_mMl_pjZLA978F4q_56Zr8WPUyDs0egaBOAmLmP0imxEphDayy3bmLwBGCzNdbZoyaGj6SnmItZu9vOJVsckV7NRmBYW67o5oQPBJ99SpJHpEusXM14"
                            />
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-primary">eco</span>
                            <h3 className="font-bold text-xl">Real-time Crop Health</h3>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            Monitor crop vitality continuously using advanced NDVI mapping technology. Identify stress early and intervene precisely where needed.
                        </p>
                    </div>

                    {/* Card 2: Soil Analysis */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="rounded-xl overflow-hidden mb-6 h-48">
                            <img
                                alt="Soil Condition Analysis"
                                className="w-full h-full object-cover"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCl32PIOa5g_Lky3p5X9oQqROKeVgtZf7i7OIjdcAXSumMBudGOTbW3NQyo7vt0p-XnJqxwY395fw2qRth0kv99_WIidTyCQ3X_C62t-XT6ynlFjPxpB76qjMfy1ddOS5LhFTZfrnRC2FDUenzPjItNsMS_1ZAygqMXfWu0h3KstbcYxo6xBlHb4TdOj-4L_Meu_gr2emQT4AoEF_j_LBNCmiVtdbZOODMlRwKrraPKaOVbnRTge00qeMzTsY9atNxwNajAPfO_R14"
                            />
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-primary">science</span>
                            <h3 className="font-bold text-xl">Soil Condition Analysis</h3>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            Analyze moisture levels, nutrient content, and overall soil health indicators to optimize your fertilization and irrigation schedules.
                        </p>
                    </div>

                    {/* Card 3: Pest Risk */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="rounded-xl overflow-hidden mb-6 h-48">
                            <img
                                alt="Pest Risk Prediction"
                                className="w-full h-full object-cover"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVNe24tV2HPVACrHmgIKdoPY6RCbd3PvSCK7NR2YeTNebI-ocm6dqlXQ95MFtQugKU0DgggZSgVjkmth6pLfLiRnldkXq_NWR_o_p_7GWR4xERaW3rm6q7mhI5ECsyBqK2CDQxkI347Y1fG1qz1rNigNCaMBrxrg5PvnEW10xzKd1Tm7TAug5VyYCPolQ0eT7_2oZpB0Ak5jdguC7s9YKrtdZVOWnoUMBPzkeSYIOaO_ZPJTbhtILhhKJ4VkedJ_BSQqheKlHximY"
                            />
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-primary">pest_control</span>
                            <h3 className="font-bold text-xl">AI Pest Risk Prediction</h3>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            Predict and prevent pest outbreaks before they happen. Our machine learning models analyze weather and historical data to forecast risks.
                        </p>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="max-w-7xl mx-auto px-6 pb-24">
                <div className="bg-green-50 rounded-3xl p-12 md:p-20 text-center flex flex-col items-center">
                    <div className="bg-primary text-black p-3 rounded-xl mb-8">
                        <span className="material-symbols-outlined text-3xl">agriculture</span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 max-w-2xl">
                        Ready to transform your farming operations?
                    </h2>
                    <p className="text-slate-600 text-lg md:text-xl mb-10 max-w-3xl leading-relaxed">
                        Join thousands of forward-thinking farmers and agronomists using AgriPulse AI to maximize their yields, reduce costs, and minimize environmental risks.
                    </p>
                    <Link
                        to="/signup"
                        className="bg-primary hover:bg-primary/90 text-black font-bold py-4 px-12 rounded-lg text-lg shadow-md hover:shadow-lg transition-all"
                    >
                        Sign Up Now
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-100 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col items-center">
                    <div className="flex flex-wrap justify-center gap-6 md:gap-12 mb-8 text-sm font-medium text-slate-500">
                        <a className="hover:text-primary" href="#">Privacy Policy</a>
                        <a className="hover:text-primary" href="#">Terms of Service</a>
                        <a className="hover:text-primary" href="#">Support</a>
                        <a className="hover:text-primary" href="#">Documentation</a>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <span className="material-symbols-outlined text-primary">agriculture</span>
                        <span>© 2024 AgriPulse AI. All rights reserved.</span>
                    </div>
                </div>
            </footer>
        </div>
    )
}
