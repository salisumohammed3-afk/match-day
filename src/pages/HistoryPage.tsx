import { useEffect, useState } from 'react'
import { Calendar, CheckCircle2, Circle } from 'lucide-react'
import { Header } from '../components/Header'
import { BottomNav } from '../components/BottomNav'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Checklist, Task } from '../types/database'

interface HistoryEntry extends Checklist {
  tasks: Task[]
}

export function HistoryPage() {
  const { user } = useAuth()
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    async function fetch() {
      setLoading(true)
      const { data: checklists } = await supabase
        .from('checklists')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(20)

      if (checklists) {
        const withTasks = await Promise.all(
          checklists.map(async (cl) => {
            const { data: tasks } = await supabase
              .from('tasks')
              .select('*')
              .eq('checklist_id', cl.id)
              .order('sort_order')
            return { ...cl, tasks: tasks ?? [] }
          })
        )
        setEntries(withTasks)
      }
      setLoading(false)
    }
    fetch()
  }, [user])

  return (
    <div className="min-h-screen bg-united-bg pb-20">
      <Header />

      <div className="px-4 mt-4">
        <h2 className="text-lg font-bold text-white mb-4">Match History</h2>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-united-red border-t-transparent rounded-full animate-spin" />
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-united-text-muted text-sm">No match history yet</p>
            <p className="text-united-text-muted text-xs mt-1">Complete a match day checklist to see it here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map(entry => {
              const completed = entry.tasks.filter(t => t.is_completed).length
              const total = entry.tasks.length
              const percent = total > 0 ? Math.round((completed / total) * 100) : 0
              const date = new Date(entry.created_at)

              return (
                <div key={entry.id} className="bg-united-card rounded-xl border border-united-border p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-united-text-muted" />
                      <span className="text-sm font-medium text-white">
                        {date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      percent === 100 ? 'bg-united-red/20 text-united-red' : 'bg-united-border text-united-text-muted'
                    }`}>
                      {percent}%
                    </span>
                  </div>

                  <p className="text-xs text-united-text-muted mb-3">{entry.fixture_label}</p>

                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 h-1.5 bg-united-bg rounded-full overflow-hidden">
                      <div
                        className="h-full bg-united-red rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="text-xs text-united-text-muted">{completed}/{total}</span>
                  </div>

                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                    {entry.tasks.slice(0, 8).map(task => (
                      <div key={task.id} className="flex items-center gap-1">
                        {task.is_completed ? (
                          <CheckCircle2 size={10} className="text-united-red" />
                        ) : (
                          <Circle size={10} className="text-united-text-muted" />
                        )}
                        <span className={`text-[10px] ${task.is_completed ? 'text-united-text-muted line-through' : 'text-united-text'}`}>
                          {task.name}
                        </span>
                      </div>
                    ))}
                    {entry.tasks.length > 8 && (
                      <span className="text-[10px] text-united-text-muted">+{entry.tasks.length - 8} more</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
