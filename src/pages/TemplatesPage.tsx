import { useEffect, useState } from 'react'
import { Plus, Trash2, Download, Loader2 } from 'lucide-react'
import { Header } from '../components/Header'
import { BottomNav } from '../components/BottomNav'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useChecklist } from '../hooks/useChecklist'
import type { Template, TemplateTask } from '../types/database'

export function TemplatesPage() {
  const { user } = useAuth()
  const { tasks, refetch } = useChecklist()
  const [templates, setTemplates] = useState<(Template & { tasks: TemplateTask[] })[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newName, setNewName] = useState('')
  const [showSave, setShowSave] = useState(false)

  useEffect(() => {
    if (!user) return
    fetchTemplates()
  }, [user])

  async function fetchTemplates() {
    if (!user) return
    setLoading(true)
    const { data: tmpl } = await supabase
      .from('templates')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (tmpl) {
      const withTasks = await Promise.all(
        tmpl.map(async (t) => {
          const { data: tt } = await supabase
            .from('template_tasks')
            .select('*')
            .eq('template_id', t.id)
            .order('sort_order')
          return { ...t, tasks: tt ?? [] }
        })
      )
      setTemplates(withTasks)
    }
    setLoading(false)
  }

  async function saveAsTemplate() {
    if (!user || !newName.trim()) return
    setSaving(true)

    const { data: template } = await supabase
      .from('templates')
      .insert({ user_id: user.id, name: newName.trim() })
      .select()
      .single()

    if (template) {
      const templateTasks = tasks.map((t, i) => ({
        template_id: template.id,
        category: t.category,
        name: t.name,
        time_note: t.time_note,
        sort_order: i,
      }))
      await supabase.from('template_tasks').insert(templateTasks)
    }

    setNewName('')
    setShowSave(false)
    setSaving(false)
    fetchTemplates()
  }

  async function loadTemplate(templateId: string) {
    const template = templates.find(t => t.id === templateId)
    if (!template || !user) return

    // Create a new checklist from the template
    const { data: checklist } = await supabase
      .from('checklists')
      .insert({ user_id: user.id, fixture_label: `From: ${template.name}` })
      .select()
      .single()

    if (checklist) {
      const newTasks = template.tasks.map(tt => ({
        checklist_id: checklist.id,
        category: tt.category,
        name: tt.name,
        time_note: tt.time_note,
        is_completed: false,
        sort_order: tt.sort_order,
      }))
      await supabase.from('tasks').insert(newTasks)
    }
    refetch()
  }

  async function deleteTemplate(templateId: string) {
    await supabase.from('template_tasks').delete().eq('template_id', templateId)
    await supabase.from('templates').delete().eq('id', templateId)
    setTemplates(prev => prev.filter(t => t.id !== templateId))
  }

  return (
    <div className="min-h-screen bg-united-bg pb-20">
      <Header />

      <div className="px-4 mt-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Templates</h2>
          <button
            onClick={() => setShowSave(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-united-red text-white rounded-lg hover:bg-united-red-dark transition-colors"
          >
            <Plus size={14} />
            Save Current
          </button>
        </div>

        {showSave && (
          <div className="mb-4 p-4 bg-united-card rounded-xl border border-united-border space-y-3">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Template name (e.g. Big Game, Midweek Quick)"
              className="w-full bg-united-bg text-united-text rounded-lg px-3 py-2 text-sm border border-united-border focus:border-united-red focus:outline-none"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && saveAsTemplate()}
            />
            <div className="flex gap-2">
              <button
                onClick={saveAsTemplate}
                disabled={saving}
                className="px-4 py-2 text-xs font-medium bg-united-red text-white rounded-lg hover:bg-united-red-dark transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                {saving && <Loader2 size={12} className="animate-spin" />}
                Save Template
              </button>
              <button
                onClick={() => { setShowSave(false); setNewName('') }}
                className="px-4 py-2 text-xs text-united-text-muted hover:text-united-text"
              >
                Cancel
              </button>
            </div>
            <p className="text-xs text-united-text-muted">
              Saves all {tasks.length} current tasks as a reusable template
            </p>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-united-red border-t-transparent rounded-full animate-spin" />
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-united-text-muted text-sm">No templates yet</p>
            <p className="text-united-text-muted text-xs mt-1">Save your current checklist as a template to reuse it</p>
          </div>
        ) : (
          <div className="space-y-3">
            {templates.map(template => (
              <div key={template.id} className="bg-united-card rounded-xl border border-united-border p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm text-white">{template.name}</h3>
                  <span className="text-xs text-united-text-muted">
                    {template.tasks.length} tasks
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {[...new Set(template.tasks.map(t => t.category))].map(cat => (
                    <span key={cat} className="text-[10px] px-2 py-0.5 bg-united-border rounded-full text-united-text-muted">
                      {cat}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => loadTemplate(template.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-united-red/10 text-united-red rounded-lg hover:bg-united-red/20 transition-colors"
                  >
                    <Download size={12} />
                    Load
                  </button>
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-united-text-muted hover:text-united-red rounded-lg hover:bg-united-card-hover transition-colors"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
