import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Sidebar       from './components/layout/Sidebar'
import AuthPage      from './pages/AuthPage'
import ChatPage      from './pages/ChatPage'
import DashboardPage from './pages/DashboardPage'
import JournalPage   from './pages/JournalPage'
import BreathingPage from './pages/BreathingPage'
import CrisisPage    from './pages/CrisisPage'

function ProtectedLayout() {
  const { token } = useAuth()
  if (!token) return <Navigate to="/auth" replace />
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/"                 element={<DashboardPage />} />
          <Route path="/chat"             element={<ChatPage />} />
          <Route path="/journal"          element={<JournalPage />} />
          <Route path="/tools/breathing"  element={<BreathingPage />} />
          <Route path="/crisis"           element={<CrisisPage />} />
          <Route path="*"                 element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/auth" element={<AuthPageWrapper />} />
        <Route path="/*"    element={<ProtectedLayout />} />
      </Routes>
    </AuthProvider>
  )
}

function AuthPageWrapper() {
  const { token } = useAuth()
  if (token) return <Navigate to="/" replace />
  return <AuthPage />
}
