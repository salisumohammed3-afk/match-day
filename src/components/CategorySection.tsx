import { useState } from 'react'
import { ChevronDown, ChevronRight, Plus } from 'lucide-react'
import type { Task } from '../types/database'
import { TaskItem } from './TaskItem'

interface CategorySectionProps {
  category: string
  tasks: Task[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Pick<Task, 'name' | 'time_note'>>) => void
  onAdd: (category: string, name: string, timeNote?: string) => void
}

export function CategorySection({ category, tasks, onToggle, onDelete, onUpdate, onAdd }: CategorySectionProps) {
  const [expanded, setExpanded] = useState(true)
  const [adding, setAdding] = useState(false)
  const [newTaskName, setNewTaskName] = useState('')
  const [newTimeNote, setNewTimeNote] = useState('')

  const completedCount = tasks.filter(t => t.is_completed).length
  const totalCount = tasks.length

  const handleAdd = () => {
    if (newTaskName.trim()) {
      onAdd(category, newTaskName.trim(), newTimeNote.trim() || undefined)
      setNewTaskName('')
      setNewTimeNote('')
      setAdding(false)
    }
  }

  return (
    <div className="mb-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 bg-united-card rounded-xl border border-united-border hover:bg-united-card-hover transition-colors"
      >
        <div className="flex items-center gap-2">
          {expanded ? (
            <ChevronDown size={18} className="text-united-red" />
          ) : (
            <ChevronRight size={18} className="text-united-text-muted" />
          )}
          <span className="font-semibold text-sm text-united-text">{category}</span>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          completedCount === totalCount && totalCount > 0
            ? 'bg-united-red/20 text-united-red'
            : 'bg-united-border text-united-text-muted'
        }`}>
          {completedCount}/{totalCount}
        </span>
      </button>

      {expanded && (
        <div className="mt-1 ml-2 space-y-0.5">
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={onToggle}
              onDelete={onDelete}
              onUpdate={onUpdate}
            />
          ))}

          {adding ? (
            <div className="py-2 px-3 space-y-2">
              <input
                type="text"
                value={newTaskName}
                onChange={e => setNewTaskName(e.target.value)}
                placeholder="Task name"
                className="w-full bg-united-bg text-united-text rounded-lg px-3 py-2 text-sm border border-united-border focus:border-united-red focus:outline-none"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
              />
              <input
                type="text"
                value={newTimeNote}
                onChange={e => setNewTimeNote(e.target.value)}
                placeholder="Time note (optional)"
                className="w-full bg-united-bg text-united-text-muted rounded-lg px-3 py-2 text-xs border border-united-border focus:border-united-red focus:outline-none"
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAdd}
                  className="px-3 py-1.5 text-xs font-medium bg-united-red text-white rounded-lg hover:bg-united-red-dark transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => { setAdding(false); setNewTaskName(''); setNewTimeNote('') }}
                  className="px-3 py-1.5 text-xs font-medium text-united-text-muted hover:text-united-text transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs text-united-text-muted hover:text-united-red transition-colors"
            >
              <Plus size={14} />
              Add task
            </button>
          )}
        </div>
      )}
    </div>
  )
}
