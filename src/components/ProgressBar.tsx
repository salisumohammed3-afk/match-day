interface ProgressBarProps {
  progress: number
  completedCount: number
  totalCount: number
}

export function ProgressBar({ progress, completedCount, totalCount }: ProgressBarProps) {
  return (
    <div className="px-4 py-3">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-united-text-muted font-medium">Match Day Prep</span>
        <span className="text-sm font-bold text-united-gold">
          {completedCount}/{totalCount} tasks
        </span>
      </div>
      <div className="w-full h-3 bg-united-black rounded-full overflow-hidden border border-united-border">
        <div
          className="h-full bg-united-red rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-right mt-1">
        <span className="text-xs font-bold text-united-red">{progress}%</span>
      </div>
    </div>
  )
}
