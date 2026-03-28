import { useState } from 'react'
import { Check, Clock, Trash2, Pencil, X, Save } from 'lucide-react'
import type { Task } from '../types/database'

interface TaskItemProps {
  task: Task
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Pick<Task, 'name' | 'time_note'>>) => void
}

export function TaskItem({ task, onToggle, onDelete, onUpdate }: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(task.name)
  const [editTimeNote, setEditTimeNote] = useState(task.time_note ?? '')
  const [swiped, setSwiped] = useState(false)

  const handleSave = () => {
    if (editName.trim()) {
      onUpdate(task.id, { name: editName.trim(), time_note: editTimeNote.trim() || null })
    }
    setEditing(false)
  }

  if (editing) {
    return (
      <div className="flex items-center gap-2 py-3 px-3 bg-united-card rounded-lg border border-united-border">
        <div className="flex-1 space-y-2">
          <input
            type="text"
            value={editName}
            onChange={e => setEditName(e.target.value)}
            className="w-full bg-united-bg text-united-text rounded px-2 py-1 text-sm border border-united-border focus:border-united-red focus:outline-none"
            autoFocus
            onKeyDown={e => e.key === 'Enter' && handleSave()}
          />
          <input
            type="text"
            value={editTimeNote}
            onChange={e => setEditTimeNote(e.target.value)}
            placeholder="Time note (e.g. 2 hours before KO)"
            className="w-full bg-united-bg text-united-text-muted rounded px-2 py-1 text-xs border border-united-border focus:border-united-red focus:outline-none"
            onKeyDown={e => e.key === 'Enter' && handleSave()}
          />
        </div>
        <button onClick={handleSave} className="p-1.5 text-green-500 hover:text-green-400">
          <Save size={16} />
        </button>
        <button onClick={() => setEditing(false)} className="p-1.5 text-united-text-muted hover:text-united-text">
          <X size={16} />
        </button>
      </div>
    )
  }

  return (
    <div
      className="group relative flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-united-card-hover transition-colors"
      onTouchStart={e => {
        const touch = e.touches[0]
        const startX = touch.clientX
        const handleMove = (ev: TouchEvent) => {
          if (startX - ev.touches[0].clientX > 80) setSwiped(true)
          if (ev.touches[0].clientX - startX > 40) setSwiped(false)
        }
        const handleEnd = () => {
          document.removeEventListener('touchmove', handleMove)
          document.removeEventListener('touchend', handleEnd)
        }
        document.addEventListener('touchmove', handleMove)
        document.addEventListener('touchend', handleEnd)
      }}
    >
      <button
        onClick={() => onToggle(task.id)}
        className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
          task.is_completed
            ? 'bg-united-red border-united-red scale-110'
            : 'border-united-text-muted hover:border-united-red'
        }`}
      >
        {task.is_completed && <Check size={14} className="text-white" strokeWidth={3} />}
      </button>

      <div className="flex-1 min-w-0">
        <span className={`text-sm transition-all duration-300 ${
          task.is_completed ? 'line-through text-united-text-muted' : 'text-united-text'
        }`}>
          {task.name}
        </span>
        {task.time_note && (
          <div className="flex items-center gap-1 mt-0.5">
            <Clock size={10} className="text-united-text-muted" />
            <span className="text-xs text-united-text-muted">{task.time_note}</span>
          </div>
        )}
      </div>

      <div className={`flex items-center gap-1 ${swiped ? 'flex' : 'hidden group-hover:flex'}`}>
        <button
          onClick={() => setEditing(true)}
          className="p-1.5 text-united-text-muted hover:text-united-gold transition-colors"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="p-1.5 text-united-text-muted hover:text-united-red transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}
