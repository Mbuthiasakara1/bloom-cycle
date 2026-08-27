import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home          from './pages/Home'
import Login         from './pages/Login'
import Register      from './pages/Register'
import CycleTracker  from './pages/CycleTracker'
import Schedule      from './pages/Schedule'
import Journal       from './pages/Journal'
import Education     from './pages/Education'
import Crisis        from './pages/Crisis'
import Quotes        from './pages/Quotes'
import AICompanion   from './pages/AICompanion'

function Layout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  )
}

export default function App() {
  const { isAuthenticated } = useAuth()

  return (
    <BrowserRouter>
      <Routes>

        {/* Public routes — no login needed */}
        <Route path="/login"    element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <Register />} />

        {/* Protected routes — redirects to login if not authenticated */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout><Home /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/tracker" element={
          <ProtectedRoute>
            <Layout><CycleTracker /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/schedule" element={
          <ProtectedRoute>
            <Layout><Schedule /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/journal" element={
          <ProtectedRoute>
            <Layout><Journal /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/education" element={
          <ProtectedRoute>
            <Layout><Education /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/crisis" element={
          <ProtectedRoute>
            <Layout><Crisis /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/quotes" element={
          <ProtectedRoute>
            <Layout><Quotes /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/ai-companion" element={
          <ProtectedRoute>
            <Layout><AICompanion /></Layout>
          </ProtectedRoute>
        }/>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  )
}