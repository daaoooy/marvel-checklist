function ProgressBar({ watched, total }: { watched: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((watched / total) * 100)

  return (
    <div className="flex w-full flex-col gap-1">
      <div className="flex justify-between text-sm opacity-70">
        <span>
          {watched} / {total}
        </span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-(--border)">
        <div
          className="h-full rounded-full bg-(--accent) transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
