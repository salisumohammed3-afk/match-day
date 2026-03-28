import { Home, BookTemplate, Clock } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

const tabs = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/templates', icon: BookTemplate, label: 'Templates' },
  { path: '/history', icon: Clock, label: 'History' },
]

export function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-united-bg/90 backdrop-blur-md border-t border-united-border">
      <div className="max-w-lg mx-auto flex items-center justify-around py-2">
        {tabs.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-colors ${
                active ? 'text-united-red' : 'text-united-text-muted hover:text-united-text'
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
