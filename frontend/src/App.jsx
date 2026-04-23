import React, { Component } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'
import Sidebar       from './components/layout/Sidebar'
import { useActivityTracker } from './hooks/useActivityTracker'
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

// --- Simple Error Boundary ---
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("App Crash:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', textAlign: 'center', background: '#0a0a0a', color: '#ff4444', height: '100vh' }}>
          <h1>Something went wrong.</h1>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()} style={{ padding: '0.5rem 1rem', marginTop: '1rem', cursor: 'pointer' }}>
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Moved outside to avoid re-declaration
function ProtectedLayout() {
  const { token } = useAuth()
  useActivityTracker() // Track page views
  
  if (!token) return <Navigate to="/" replace />

  return (
    <div className="app-shell relative overflow-hidden">
      <NeuralNoise opacity={0.15} />
      <Sidebar />
      <main className="main-content relative z-10">
        <Routes>
          <Route path="/dashboard"         element={<DashboardPage />} />
          <Route path="/chat"             element={<ChatPage />} />
          <Route path="/journal"          element={<JournalPage />} />
          <Route path="/report"           element={<WeeklyReportPage />} />
          <Route path="/tools/breathing"  element={<BreathingPage />} />
          <Route path="/play"             element={<PlayPage />} />
          <Route path="/crisis"           element={<CrisisPage />} />
          <Route path="*"                 element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}

function AuthPageWrapper() {
  const { token } = useAuth()
  if (token) return <Navigate to="/dashboard" replace />
  return <AuthPage />
}

export default function App() {
  console.log('App Rendering');
  
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999 }}>
            <ThemeToggle />
          </div>
          <Routes>
            <Route path="/"        element={<LandingPage />} />
            <Route path="/auth"    element={<AuthPageWrapper />} />
            <Route path="/*"       element={<ProtectedLayout />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
