import { useState } from 'react'
import { Star, X } from 'lucide-react'

type RatingModalProps = {
  name: string
  onSave: (rating: number | null, comment: string | null) => void
  onClose: () => void
}

function RatingModal({ name, onSave, onClose }: RatingModalProps) {
  const [rating, setRating] = useState<number | null>(null)
  const [comment, setComment] = useState('')

  function handleSave() {
    onSave(rating, comment.trim() === '' ? null : comment.trim())
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-lg bg-(--bg) p-6 shadow-[var(--shadow)]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg">{name}</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <p className="mb-2 text-sm opacity-70">평점 (선택)</p>
        <div className="mb-4 flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value === rating ? null : value)}
              aria-label={`${value}점`}
            >
              <Star
                size={24}
                fill={rating !== null && value <= rating ? 'currentColor' : 'none'}
                className="text-(--accent)"
              />
            </button>
          ))}
        </div>

        <p className="mb-2 text-sm opacity-70">코멘트 (선택)</p>
        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          className="mb-4 w-full rounded border border-(--border) p-2 text-sm"
        />

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded px-3 py-1.5 text-sm opacity-70">
            건너뛰기
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded bg-(--accent) px-3 py-1.5 text-sm text-white"
          >
            저장
          </button>
        </div>
      </div>
    </div>
  )
}

export default RatingModal
