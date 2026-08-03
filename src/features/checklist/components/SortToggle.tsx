export type SortOrder = 'release' | 'timeline'

type SortToggleProps = {
  sortOrder: SortOrder
  onChange: (sortOrder: SortOrder) => void
}

function SortToggle({ sortOrder, onChange }: SortToggleProps) {
  return (
    <div className="flex shrink-0 rounded-full bg-(--code-bg) p-0.5 text-xs font-medium whitespace-nowrap">
      <button
        type="button"
        onClick={() => onChange('release')}
        className={
          sortOrder === 'release'
            ? 'rounded-full bg-(--accent) px-2.5 py-1 text-white shadow-sm transition-colors'
            : 'rounded-full px-2.5 py-1 text-(--text) opacity-70 transition-colors hover:opacity-100'
        }
      >
        개봉순
      </button>
      <button
        type="button"
        onClick={() => onChange('timeline')}
        className={
          sortOrder === 'timeline'
            ? 'rounded-full bg-(--accent) px-2.5 py-1 text-white shadow-sm transition-colors'
            : 'rounded-full px-2.5 py-1 text-(--text) opacity-70 transition-colors hover:opacity-100'
        }
      >
        내용순
      </button>
    </div>
  )
}

export default SortToggle
