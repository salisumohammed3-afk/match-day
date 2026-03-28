import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Checklist, Task } from '../types/database'
import { DEFAULT_CATEGORIES, DEFAULT_TASKS, type DefaultCategory } from '../types/database'

export function useChecklist() {
  const { user } = useAuth()
  const [checklist, setChecklist] = useState<Checklist | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const fetchOrCreateChecklist = useCallback(async () => {
    if (!user) return
    setLoading(true)

    // Get or create today's checklist
    const today = new Date().toISOString().split('T')[0]
    const { data: existing } = await supabase
      .from('checklists')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', `${today}T00:00:00`)
      .lte('created_at', `${today}T23:59:59`)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (existing) {
      setChecklist(existing)
      const { data: taskData } = await supabase
        .from('tasks')
        .select('*')
        .eq('checklist_id', existing.id)
        .order('sort_order')
      setTasks(taskData ?? [])
    } else {
      // Create new checklist with default tasks
      const { data: newChecklist } = await supabase
        .from('checklists')
        .insert({ user_id: user.id, fixture_label: 'Match Day' })
        .select()
        .single()

      if (newChecklist) {
        setChecklist(newChecklist)
        const defaultTasks = DEFAULT_CATEGORIES.flatMap((category, catIndex) =>
          DEFAULT_TASKS[category as DefaultCategory].map((task, taskIndex) => ({
            checklist_id: newChecklist.id,
            category,
            name: task.name,
            time_note: task.time_note,
            is_completed: false,
            sort_order: catIndex * 100 + taskIndex,
          }))
        )
        const { data: insertedTasks } = await supabase
          .from('tasks')
          .insert(defaultTasks)
          .select()
        setTasks(insertedTasks ?? [])
      }
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchOrCreateChecklist()
  }, [fetchOrCreateChecklist])

  const toggleTask = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task) return

    const updated = !task.is_completed
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, is_completed: updated } : t))

    await supabase
      .from('tasks')
      .update({ is_completed: updated })
      .eq('id', taskId)
  }

  const addTask = async (category: string, name: string, timeNote?: string) => {
    if (!checklist) return
    const maxOrder = tasks
      .filter(t => t.category === category)
      .reduce((max, t) => Math.max(max, t.sort_order), 0)

    const { data } = await supabase
      .from('tasks')
      .insert({
        checklist_id: checklist.id,
        category,
        name,
        time_note: timeNote || null,
        is_completed: false,
        sort_order: maxOrder + 1,
      })
      .select()
      .single()

    if (data) setTasks(prev => [...prev, data])
  }

  const updateTask = async (taskId: string, updates: Partial<Pick<Task, 'name' | 'time_note' | 'category'>>) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t))
    await supabase.from('tasks').update(updates).eq('id', taskId)
  }

  const deleteTask = async (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId))
    await supabase.from('tasks').delete().eq('id', taskId)
  }

  const categories = [...new Set(tasks.map(t => t.category))]
  const completedCount = tasks.filter(t => t.is_completed).length
  const totalCount = tasks.length
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return {
    checklist,
    tasks,
    categories,
    loading,
    progress,
    completedCount,
    totalCount,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
    refetch: fetchOrCreateChecklist,
  }
}
