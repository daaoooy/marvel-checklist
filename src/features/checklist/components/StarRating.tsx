import { useRef } from 'react'
import { Star } from 'lucide-react'

const STAR_COUNT = 5

type StarRatingProps = {
  value: number
  onChange?: (value: number) => void
  size?: number
  readOnly?: boolean
}

function StarRating({ value, onChange, size = 24, readOnly = false }: StarRatingProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const clamped = Math.min(STAR_COUNT, Math.max(0, value))
  const percent = (clamped / STAR_COUNT) * 100

  function valueFromClientX(clientX: number) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return clamped
    const ratio = (clientX - rect.left) / rect.width
    const raw = Math.min(STAR_COUNT, Math.max(0, ratio * STAR_COUNT))
    return Math.round(raw * 10) / 10
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (readOnly || !onChange) return
    event.currentTarget.setPointerCapture(event.pointerId)
    onChange(valueFromClientX(event.clientX))
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (readOnly || !onChange) return
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    onChange(valueFromClientX(event.clientX))
  }

  const stars = Array.from({ length: STAR_COUNT })

  return (
    <div className="inline-flex items-center gap-2">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className="relative inline-flex touch-none"
        style={{ cursor: readOnly ? 'default' : 'pointer' }}
      >
        <div className="flex gap-1 text-(--border)">
          {stars.map((_, index) => (
            <Star key={index} size={size} fill="currentColor" />
          ))}
        </div>
        <div
          className="absolute inset-0 flex gap-1 overflow-hidden text-(--accent)"
          style={{ width: `${percent}%` }}
        >
          {stars.map((_, index) => (
            <Star key={index} size={size} fill="currentColor" className="shrink-0" />
          ))}
        </div>
      </div>
      {clamped > 0 && <span className="text-xs opacity-70">{clamped.toFixed(1)}</span>}
    </div>
  )
}

export default StarRating
