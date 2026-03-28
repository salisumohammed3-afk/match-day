import { LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export function Header() {
  const { user, signOut } = useAuth()

  return (
    <header className="sticky top-0 z-50 bg-united-bg/90 backdrop-blur-md border-b border-united-border">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-united-red flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <div>
            <h1 className="text-base font-bold text-white leading-tight">Match Day</h1>
            <p className="text-[10px] text-united-text-muted uppercase tracking-widest">Man United Edition</p>
          </div>
        </div>

        {user && (
          <button
            onClick={signOut}
            className="p-2 text-united-text-muted hover:text-united-red transition-colors rounded-lg hover:bg-united-card"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </header>
  )
}
