// import { useState } from 'react'
// import { NavLink } from 'react-router-dom'
// import {
//   Home,
//   Calendar,
//   Clock,
//   BookOpen,
//   Heart,
//   AlertCircle,
//   Quote,
//   Sparkles,
//   Menu,
//   X
// } from 'lucide-react'

// const navItems = [
//   { path: '/', label: 'Home', icon: Home },
//   { path: '/tracker', label: 'Cycle', icon: Calendar },
//   { path: '/schedule', label: 'Schedule', icon: Clock },
//   { path: '/journal', label: 'Journal', icon: BookOpen },
//   { path: '/education', label: 'Learn', icon: Heart },
//   { path: '/quotes', label: 'Quotes', icon: Quote },
//   { path: '/ai-companion', label: 'AI Companion', icon: Sparkles },
//   { path: '/crisis', label: 'Need Help?', icon: AlertCircle },
// ]

// export default function Navbar() {
//   const [menuOpen, setMenuOpen] = useState(false)

//   return (
//     <>
//       {/* DESKTOP NAVBAR */}
//       <nav className="hidden md:flex items-center justify-between px-8 py-4 bg-white border-b border-pink-100 sticky top-0 z-50 shadow-sm">
        
//         {/* LOGO */}
//         <div className="flex items-center gap-2">
//           <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E8365D] to-[#7B3FA0] flex items-center justify-center text-white text-lg">
//             🌸
//           </div>
//           <span className="font-serif text-xl text-[#2D1F2E]">
//             Bloom<span className="text-[#E8365D]">Cycle</span>
//           </span>
//         </div>

//         {/* NAV LINKS */}
//         <div className="flex items-center gap-1">
//           {navItems.map(({ path, label, icon: Icon }) => (
//             path === '/crisis' ? null : (
//               <NavLink
//                 key={path}
//                 to={path}
//                 className={({ isActive }) =>
//                   `flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
//                     isActive
//                       ? 'bg-[#FFE4EC] text-[#E8365D]'
//                       : 'text-[#6B4F72] hover:bg-[#FFF0F4] hover:text-[#E8365D]'
//                   }`
//                 }
//               >
//                 <Icon size={15} />
//                 {label}
//               </NavLink>
//             )
//           ))}
//         </div>

//         {/* CRISIS BUTTON — always visible */}
//         <NavLink
//           to="/crisis"
//           className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#7B3FA0] text-white text-sm font-semibold hover:bg-[#5A2275] transition-all duration-200"
//         >
//           <AlertCircle size={15} />
//           Need Help?
//         </NavLink>
//       </nav>

//       {/* MOBILE NAVBAR */}
//       <nav className="md:hidden flex items-center justify-between px-5 py-4 bg-white border-b border-pink-100 sticky top-0 z-50 shadow-sm">
        
//         {/* LOGO */}
//         <div className="flex items-center gap-2">
//           <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E8365D] to-[#7B3FA0] flex items-center justify-center text-white">
//             🌸
//           </div>
//           <span className="font-serif text-lg text-[#2D1F2E]">
//             Bloom<span className="text-[#E8365D]">Cycle</span>
//           </span>
//         </div>

//         {/* HAMBURGER */}
//         <button
//           onClick={() => setMenuOpen(!menuOpen)}
//           className="p-2 rounded-full hover:bg-[#FFF0F4] text-[#E8365D] transition-all"
//         >
//           {menuOpen ? <X size={22} /> : <Menu size={22} />}
//         </button>
//       </nav>

//       {/* MOBILE MENU DROPDOWN */}
//       {menuOpen && (
//         <div className="md:hidden fixed top-[65px] left-0 right-0 bg-white border-b border-pink-100 z-40 shadow-lg px-5 py-4 flex flex-col gap-1">
//           {navItems.map(({ path, label, icon: Icon }) => (
//             <NavLink
//               key={path}
//               to={path}
//               onClick={() => setMenuOpen(false)}
//               className={({ isActive }) =>
//                 `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 ${
//                   path === '/crisis'
//                     ? 'bg-[#7B3FA0] text-white'
//                     : isActive
//                     ? 'bg-[#FFE4EC] text-[#E8365D]'
//                     : 'text-[#6B4F72] hover:bg-[#FFF0F4] hover:text-[#E8365D]'
//                 }`
//               }
//             >
//               <Icon size={18} />
//               {label}
//             </NavLink>
//           ))}
//         </div>
//       )}
//     </>
//   )
// }



import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getFromStorage } from '../utils/storage'
import {
  Home,
  Calendar,
  Clock,
  BookOpen,
  Heart,
  AlertCircle,
  Quote,
  Sparkles,
  Menu,
  X
} from 'lucide-react'

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/tracker', label: 'Cycle', icon: Calendar },
  { path: '/schedule', label: 'Schedule', icon: Clock },
  { path: '/journal', label: 'Journal', icon: BookOpen },
  { path: '/education', label: 'Learn', icon: Heart },
  { path: '/quotes', label: 'Quotes', icon: Quote },
  { path: '/ai-companion', label: 'AI Companion', icon: Sparkles },
  { path: '/crisis', label: 'Need Help?', icon: AlertCircle },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const { isAuthenticated } = useAuth()
  const savedName = getFromStorage('bloomcycle_name') || ''

  return (
    <>
      {/* DESKTOP NAVBAR */}
      <nav className="hidden md:flex items-center justify-between px-8 py-4 bg-white border-b border-pink-100 sticky top-0 z-50 shadow-sm">

        {/* LOGO */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E8365D] to-[#7B3FA0] flex items-center justify-center text-white text-lg">
            🌸
          </div>

          <span className="font-serif text-xl text-[#2D1F2E]">
            Bloom<span className="text-[#E8365D]">Cycle</span>
          </span>
        </div>

        {/* NAV LINKS */}
        <div className="flex items-center gap-1">
          {navItems.map(({ path, label, icon: Icon }) => (
            path === '/crisis' ? null : (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#FFE4EC] text-[#E8365D]'
                      : 'text-[#6B4F72] hover:bg-[#FFF0F4] hover:text-[#E8365D]'
                  }`
                }
              >
                <Icon size={15} />
                {label}
              </NavLink>
            )
          ))}
        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center gap-3">

          {/* PROFILE */}
          {isAuthenticated && (
            <Link
              to="/profile"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #C4727A, #8B7BA8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '14px',
                fontWeight: 600,
                textDecoration: 'none',
                fontFamily: 'Georgia, serif',
                flexShrink: 0,
              }}
            >
              {savedName?.charAt(0)?.toUpperCase() || '🌸'}
            </Link>
          )}

          {/* CRISIS BUTTON */}
          <NavLink
            to="/crisis"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#7B3FA0] text-white text-sm font-semibold hover:bg-[#5A2275] transition-all duration-200"
          >
            <AlertCircle size={15} />
            Need Help?
          </NavLink>

        </div>
      </nav>

      {/* MOBILE NAVBAR */}
      <nav className="md:hidden flex items-center justify-between px-5 py-4 bg-white border-b border-pink-100 sticky top-0 z-50 shadow-sm">

        {/* LOGO */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E8365D] to-[#7B3FA0] flex items-center justify-center text-white">
            🌸
          </div>

          <span className="font-serif text-lg text-[#2D1F2E]">
            Bloom<span className="text-[#E8365D]">Cycle</span>
          </span>
        </div>

        {/* HAMBURGER */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 rounded-full hover:bg-[#FFF0F4] text-[#E8365D] transition-all"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* MOBILE MENU DROPDOWN */}
      {menuOpen && (
        <div className="md:hidden fixed top-[65px] left-0 right-0 bg-white border-b border-pink-100 z-40 shadow-lg px-5 py-4 flex flex-col gap-1">

          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 ${
                  path === '/crisis'
                    ? 'bg-[#7B3FA0] text-white'
                    : isActive
                    ? 'bg-[#FFE4EC] text-[#E8365D]'
                    : 'text-[#6B4F72] hover:bg-[#FFF0F4] hover:text-[#E8365D]'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          {/* MOBILE PROFILE */}
          {isAuthenticated && (
            <NavLink
              to="/profile"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#FFE4EC] text-[#E8365D]'
                    : 'text-[#6B4F72] hover:bg-[#FFF0F4] hover:text-[#E8365D]'
                }`
              }
            >
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #C4727A, #8B7BA8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '13px',
                  fontWeight: 600,
                  fontFamily: 'Georgia, serif',
                  flexShrink: 0,
                }}
              >
                {savedName?.charAt(0)?.toUpperCase() || '🌸'}
              </div>

              Profile
            </NavLink>
          )}

        </div>
      )}
    </>
  )
}

