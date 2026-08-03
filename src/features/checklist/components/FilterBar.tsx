type TypeFilter = 'all' | 'movie' | 'series'

type FilterBarProps = {
  typeFilter: TypeFilter
  onTypeFilterChange: (value: TypeFilter) => void
  unwatchedOnly: boolean
  onUnwatchedOnlyChange: (value: boolean) => void
}

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'movie', label: '영화' },
  { value: 'series', label: '드라마' },
]

function FilterBar({
  typeFilter,
  onTypeFilterChange,
  unwatchedOnly,
  onUnwatchedOnlyChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      <div className="flex gap-1">
        {TYPE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onTypeFilterChange(option.value)}
            className={
              typeFilter === option.value
                ? 'rounded-full border border-(--accent) bg-(--accent) px-2.5 py-1 text-white'
                : 'rounded-full border border-(--border) px-2.5 py-1'
            }
          >
            {option.label}
          </button>
        ))}
      </div>
      <span className="h-5 w-px bg-(--border)" />
      <button
        type="button"
        onClick={() => onUnwatchedOnlyChange(!unwatchedOnly)}
        className={
          unwatchedOnly
            ? 'rounded-full border border-(--accent) bg-(--accent) px-2.5 py-1 text-white'
            : 'rounded-full border border-(--border) px-2.5 py-1'
        }
      >
        안 본 것만 보기
      </button>
    </div>
  )
}

export type { TypeFilter }
export default FilterBar
