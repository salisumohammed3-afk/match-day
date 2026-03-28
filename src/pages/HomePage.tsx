import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Header } from '../components/Header'
import { FixtureBanner } from '../components/FixtureBanner'
import { ProgressBar } from '../components/ProgressBar'
import { CategorySection } from '../components/CategorySection'
import { BottomNav } from '../components/BottomNav'
import { useChecklist } from '../hooks/useChecklist'
import { useFixture } from '../hooks/useFixture'

export function HomePage() {
  const { tasks, categories, loading, progress, completedCount, totalCount, toggleTask, addTask, updateTask, deleteTask } = useChecklist()
  const { fixture, loading: fixtureLoading } = useFixture()
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [newCategory, setNewCategory] = useState('')

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      addTask(newCategory.trim(), 'New task')
      setNewCategory('')
      setShowAddCategory(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-united-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-united-red border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-united-bg pb-20">
      <Header />
      <FixtureBanner fixture={fixture} loading={fixtureLoading} />
      <ProgressBar progress={progress} completedCount={completedCount} totalCount={totalCount} />

      <div className="px-4 mt-2">
        {categories.map(category => (
          <CategorySection
            key={category}
            category={category}
            tasks={tasks.filter(t => t.category === category)}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onUpdate={updateTask}
            onAdd={addTask}
          />
        ))}

        {showAddCategory ? (
          <div className="flex items-center gap-2 mt-2">
            <input
              type="text"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              placeholder="New category name"
              className="flex-1 bg-united-card text-united-text rounded-xl px-4 py-3 text-sm border border-united-border focus:border-united-red focus:outline-none"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
            />
            <button
              onClick={handleAddCategory}
              className="px-4 py-3 text-sm font-medium bg-united-red text-white rounded-xl hover:bg-united-red-dark transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => { setShowAddCategory(false); setNewCategory('') }}
              className="px-4 py-3 text-sm text-united-text-muted hover:text-united-text"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAddCategory(true)}
            className="w-full mt-2 flex items-center justify-center gap-2 py-3 text-sm text-united-text-muted hover:text-united-red border border-dashed border-united-border rounded-xl hover:border-united-red transition-colors"
          >
            <Plus size={16} />
            Add Category
          </button>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
