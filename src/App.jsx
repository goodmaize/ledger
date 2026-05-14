import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Add from './pages/Add'
import Stats from './pages/Stats'
import History from './pages/History'

const tabs = [
  { path: '/', label: '首页', icon: HomeIcon },
  { path: '/add', label: '记账', icon: AddIcon },
  { path: '/stats', label: '统计', icon: StatsIcon },
]

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const activeTab = tabs.findIndex((t) => t.path === location.pathname)

  return (
    <div className="min-h-screen pb-20">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/add" element={<Add />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/history" element={<History />} />
      </Routes>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-800/95 backdrop-blur border-t border-slate-700 z-50 safe-area-bottom">
        <div className="flex max-w-lg mx-auto">
          {tabs.map((tab, i) => (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex-1 flex flex-col items-center py-2 text-xs gap-0.5 transition-colors ${
                i === activeTab ? 'text-primary' : 'text-slate-500'
              }`}
            >
              <tab.icon active={i === activeTab} />
              {tab.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

function HomeIcon({ active }) {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke={active ? '#6366f1' : '#64748b'} strokeWidth={1.5}>
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 21V12h6v9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function AddIcon({ active }) {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke={active ? '#6366f1' : '#64748b'} strokeWidth={1.5}>
      <circle cx="12" cy="12" r="9" strokeLinecap="round" />
      <path d="M12 8v8M8 12h8" strokeLinecap="round" />
    </svg>
  )
}

function StatsIcon({ active }) {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke={active ? '#6366f1' : '#64748b'} strokeWidth={1.5}>
      <path d="M3 17l4-5 4 3 5-7 5 3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="3" y="17" width="18" height="3" rx="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
