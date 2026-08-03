import { getTmdbPosterUrl } from '@/lib/tmdb'
import { getDisplayName, type Language, type Title } from '../types'

type NextUpCardProps = {
  lastWatched: Title | null
  releaseNext: Title | null
  timelineNext: Title | null
  language: Language
}

function NextUpEntry({ label, title, language }: { label: string; title: Title; language: Language }) {
  const name = getDisplayName(title, language)
  return (
    <div className="flex items-center gap-3">
      {title.poster_path ? (
        <img
          src={getTmdbPosterUrl(title.poster_path)}
          alt={name}
          className="h-16 w-11 shrink-0 rounded object-cover"
        />
      ) : (
        <div className="h-16 w-11 shrink-0 rounded bg-black/10" />
      )}
      <div className="min-w-0">
        <p className="text-xs opacity-70">{label}</p>
        <p className="truncate font-medium">{name}</p>
      </div>
    </div>
  )
}

function NextUpCard({ lastWatched, releaseNext, timelineNext, language }: NextUpCardProps) {
  if (!releaseNext && !timelineNext) {
    return (
      <div className="rounded-lg border border-(--border) p-4 text-sm">
        <p className="status">다 봤어요!</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-(--border) p-4 shadow-[var(--shadow)]">
      {lastWatched && (
        <p className="truncate text-xs opacity-70">
          최근 본 작품:{' '}
          <span className="font-medium">{getDisplayName(lastWatched, language)}</span>
        </p>
      )}
      <div className="flex flex-wrap gap-4 sm:gap-6">
        {releaseNext && (
          <NextUpEntry label="다음 볼 작품 (개봉순)" title={releaseNext} language={language} />
        )}
        {timelineNext && (
          <NextUpEntry label="다음 볼 작품 (내용순)" title={timelineNext} language={language} />
        )}
      </div>
    </div>
  )
}

export default NextUpCard
