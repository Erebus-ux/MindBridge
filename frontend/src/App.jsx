import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'
import Sidebar       from './components/layout/Sidebar'
import AuthPage      from './pages/AuthPage'
import ChatPage      from './pages/ChatPage'
import DashboardPage from './pages/DashboardPage'
import JournalPage   from './pages/JournalPage'
import BreathingPage from './pages/BreathingPage'
import CrisisPage    from './pages/CrisisPage'
import LandingPage   from './pages/LandingPage'
import WeeklyReportPage from './pages/WeeklyReportPage'
import PlayPage         from './pages/PlayPage'
import ThemeToggle   from './components/ui/ThemeToggle'



import { NeuralNoise } from './components/ui/neural-noise'

function ProtectedLayout() {
  const { token } = useAuth()
  useActivityTracker() // Track page views
  if (!token) return <Navigate to="/welcome" replace />

  return (
    <div className="app-shell relative overflow-hidden">
      <NeuralNoise opacity={0.15} />
      <Sidebar />
      <main className="main-content relative z-10">
        <Routes>
          <Route path="/"                 element={<DashboardPage />} />
          <Route path="/chat"             element={<ChatPage />} />
          <Route path="/journal"          element={<JournalPage />} />
          <Route path="/report"           element={<WeeklyReportPage />} />
          <Route path="/tools/breathing"  element={<BreathingPage />} />
          <Route path="/play"             element={<PlayPage />} />
          <Route path="/crisis"           element={<CrisisPage />} />
          <Route path="*"                 element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999 }}>
          <ThemeToggle />
        </div>
        <Routes>

          <Route path="/welcome" element={<LandingPage />} />
          <Route path="/auth"    element={<AuthPageWrapper />} />
          <Route path="/*"       element={<ProtectedLayout />} />
        </Routes>


      </AuthProvider>
    </ThemeProvider>
  )
}

function AuthPageWrapper() {
  const { token } = useAuth()
  if (token) return <Navigate to="/" replace />
  return <AuthPage />
}
