import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import DashboardPage from './pages/DashboardPage'
import CropHealthPage from './pages/CropHealthPage'
import PestControlPage from './pages/PestControlPage'
import SensorNetworkPage from './pages/SensorNetworkPage'
import YieldPredictionPage from './pages/YieldPredictionPage'
import DiseaseDetectionPage from './pages/DiseaseDetectionPage'
import CropRecommendationPage from './pages/CropRecommendationPage'
import DashboardLayout from './components/DashboardLayout'

function App() {
    return (
        <Routes>
            {/* Public pages */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />

            {/* Dashboard pages with sidebar layout */}
            <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/crop-health" element={<CropHealthPage />} />
                <Route path="/pest-control" element={<PestControlPage />} />
                <Route path="/sensors" element={<SensorNetworkPage />} />
                <Route path="/yield-prediction" element={<YieldPredictionPage />} />
                <Route path="/disease-detection" element={<DiseaseDetectionPage />} />
                <Route path="/crop-recommendation" element={<CropRecommendationPage />} />
            </Route>

            {/* Redirect unknown routes */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App
