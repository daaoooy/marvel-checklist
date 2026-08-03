export type SortOrder = 'release' | 'timeline'

type SortToggleProps = {
  sortOrder: SortOrder
  onChange: (sortOrder: SortOrder) => void
}

function SortToggle({ sortOrder, onChange }: SortToggleProps) {
  return (
    <div className="flex rounded-full bg-(--code-bg) p-1 text-sm font-medium">
      <button
        type="button"
        onClick={() => onChange('release')}
        className={
          sortOrder === 'release'
            ? 'rounded-full bg-(--accent) px-3.5 py-1.5 text-white shadow-sm transition-colors'
            : 'rounded-full px-3.5 py-1.5 text-(--text) opacity-70 transition-colors hover:opacity-100'
        }
      >
        개봉순
      </button>
      <button
        type="button"
        onClick={() => onChange('timeline')}
        className={
          sortOrder === 'timeline'
            ? 'rounded-full bg-(--accent) px-3.5 py-1.5 text-white shadow-sm transition-colors'
            : 'rounded-full px-3.5 py-1.5 text-(--text) opacity-70 transition-colors hover:opacity-100'
        }
      >
        내용순
      </button>
    </div>
  )
}

export default SortToggle
