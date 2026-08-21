import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import DashboardLayout from './components/DashboardLayout'
import DashboardPage from './dashboard/DashboardPage'
import FarmMapPage from './farm-map/FarmMapPage'
import ZoneMonitoringPage from './zone-monitoring/ZoneMonitoringPage'
import RiskVisualizationPage from './risk-visualization/RiskVisualizationPage'
import WhatIfPage from './what-if/WhatIfPage'
import FarmerAdvisoryPage from './advisory/FarmerAdvisoryPage'
import SettingsPage from './settings/SettingsPage'

function App() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />

            <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/farm-map" element={<FarmMapPage />} />
                <Route path="/zone-monitoring" element={<ZoneMonitoringPage />} />
                <Route path="/risk" element={<RiskVisualizationPage />} />
                <Route path="/what-if" element={<WhatIfPage />} />
                <Route path="/advisory" element={<FarmerAdvisoryPage />} />
                <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    )
}

export default App
