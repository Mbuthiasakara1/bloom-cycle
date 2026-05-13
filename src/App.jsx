import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import CycleTracker from './pages/CycleTracker'
import Schedule from './pages/Schedule'
import Journal from './pages/Journal'
import Education from './pages/Education'
import Crisis from './pages/Crisis'
import Quotes from './pages/Quotes'
import AICompanion from './pages/AICompanion'
import ScrollToTop from './components/ScrollToTop'

export default function App() {
  return (
    <div className="min-h-screen bg-[#FFF8F9] flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tracker" element={<CycleTracker />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/education" element={<Education />} />
          <Route path="/crisis" element={<Crisis />} />
          <Route path="/quotes" element={<Quotes />} />
          <Route path="/ai-companion" element={<AICompanion />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}