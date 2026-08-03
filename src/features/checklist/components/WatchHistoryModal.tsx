import { Star, Trash2, X } from 'lucide-react'
import type { WatchLogEntry } from '../hooks/useChecklist'

type WatchHistoryModalProps = {
  name: string
  entries: WatchLogEntry[]
  onDelete: (logId: string) => void
  onClose: () => void
}

function WatchHistoryModal({ name, entries, onDelete, onClose }: WatchHistoryModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[85vh] w-full max-w-sm flex-col rounded-lg bg-(--bg) p-6 shadow-[var(--shadow)]">
        <div className="mb-4 flex shrink-0 items-center justify-between gap-2">
          <h2 className="text-lg">{name} 시청 기록</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        {entries.length === 0 && <p className="text-sm opacity-70">아직 기록이 없어요</p>}

        <ul className="flex flex-col gap-3 overflow-y-auto">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start justify-between gap-2 border-b border-(--border) pb-2 text-sm last:border-none"
            >
              <div>
                <p className="flex items-center gap-1">
                  {entry.watched_at.slice(0, 10)}
                  {entry.rating && (
                    <span className="flex items-center text-(--accent)">
                      {Array.from({ length: entry.rating }).map((_, index) => (
                        <Star key={index} size={12} fill="currentColor" />
                      ))}
                    </span>
                  )}
                </p>
                {entry.comment && <p className="opacity-70">{entry.comment}</p>}
              </div>
              <button
                type="button"
                onClick={() => onDelete(entry.id)}
                aria-label="기록 삭제"
                className="opacity-60"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default WatchHistoryModal
