import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-pink-100 bg-white px-6 md:px-16 py-8 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E8365D] to-[#7B3FA0] flex items-center justify-center text-white text-sm">
            🌸
          </div>
          <span className="font-serif text-lg text-[#2D1F2E]">
            Bloom<span className="text-[#E8365D]">Cycle</span>
          </span>
        </div>
        <p className="text-[#A68AB0] text-sm text-center">
          Built with 💜 for women navigating PMDD and PMS you are not alone
        </p>
        <div className="flex items-center gap-5 text-sm text-[#A68AB0]">
          <Link to="/education" className="hover:text-[#E8365D] transition-all">Learn</Link>
          <Link to="/crisis" className="hover:text-[#E8365D] transition-all">Get Help</Link>
          <Link to="/ai-companion" className="hover:text-[#E8365D] transition-all">AI Companion</Link>
        </div>
      </div>
    </footer>
  )
}