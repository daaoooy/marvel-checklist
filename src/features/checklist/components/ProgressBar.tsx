type Count = { watched: number; total: number }

function Bar({ percent }: { percent: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-(--border)">
      <div
        className="h-full rounded-full bg-(--accent) transition-[width]"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

function toPercent(count: Count) {
  return count.total === 0 ? 0 : Math.round((count.watched / count.total) * 100)
}

function ProgressBar({
  movies,
  series,
  overall,
}: {
  movies: Count
  series: Count
  overall: Count
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex justify-between text-sm opacity-70">
        <span>
          영화 {movies.watched}/{movies.total} · 드라마 {series.watched}/{series.total}
        </span>
        <span>{toPercent(overall)}%</span>
      </div>
      <Bar percent={toPercent(overall)} />
      <p className="text-xs opacity-50">
        전체 {overall.watched}/{overall.total} (드라마는 에피소드 단위로 계산)
      </p>
    </div>
  )
}

export default ProgressBar
