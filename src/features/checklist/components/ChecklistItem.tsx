import { useState } from 'react'
import { ChevronDown, ChevronRight, RotateCcw, Square, SquareCheck } from 'lucide-react'
import { getTmdbPosterUrl } from '@/lib/tmdb'
import { getDisplayName, type Episode, type Language, type Title } from '../types'

type ChecklistItemProps = {
  title: Title
  language: Language
  watched: boolean
  movieWatchCount: number
  onRecordMovieWatch: (titleId: string, name: string) => void
  onOpenMovieHistory: (titleId: string, name: string) => void
  episodes: Episode[]
  watchedEpisodes: Record<string, boolean>
  episodeWatchCounts: Record<string, number>
  onRecordEpisodeWatch: (episodeId: string, name: string) => void
  onOpenEpisodeHistory: (episodeId: string, name: string) => void
}

function ChecklistItem({
  title,
  language,
  watched,
  movieWatchCount,
  onRecordMovieWatch,
  onOpenMovieHistory,
  episodes,
  watchedEpisodes,
  episodeWatchCounts,
  onRecordEpisodeWatch,
  onOpenEpisodeHistory,
}: ChecklistItemProps) {
  const [expanded, setExpanded] = useState(false)
  const name = getDisplayName(title, language)

  const poster = title.poster_path ? (
    <img
      src={getTmdbPosterUrl(title.poster_path)}
      alt={name}
      className="h-16 w-11 shrink-0 rounded object-cover"
    />
  ) : (
    <div className="h-16 w-11 shrink-0 rounded bg-black/10" />
  )

  if (title.type === 'movie') {
    return (
      <li className="flex items-center gap-3 border-b border-(--border) py-3">
        {poster}
        <span className="min-w-0 flex-1 truncate">{name}</span>
        {watched ? (
          <>
            <button
              type="button"
              onClick={() => onOpenMovieHistory(title.id, name)}
              className="shrink-0 text-xs whitespace-nowrap opacity-70 underline"
            >
              {movieWatchCount}회 시청
            </button>
            <button
              type="button"
              onClick={() => onRecordMovieWatch(title.id, name)}
              className="flex shrink-0 items-center gap-1 text-xs whitespace-nowrap text-(--accent)"
            >
              <RotateCcw size={12} />
              <span className="hidden sm:inline">다시 봤어요</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onRecordMovieWatch(title.id, name)}
            className="flex shrink-0 items-center gap-1 text-sm whitespace-nowrap opacity-70"
          >
            <Square size={16} />
            시청 체크
          </button>
        )}
        <span className="hidden shrink-0 text-xs opacity-60 sm:inline">{title.release_date}</span>
      </li>
    )
  }

  const watchedCount = episodes.filter((episode) => watchedEpisodes[episode.id]).length

  return (
    <li className="border-b border-(--border) py-3">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className="flex w-full items-center gap-3 text-left"
      >
        {poster}
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <span className="shrink-0 text-xs whitespace-nowrap opacity-60">
          {watchedCount} / {episodes.length}화
        </span>
        <span className="shrink-0">{expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</span>
      </button>

      {expanded && (
        <ul className="mt-2 flex flex-col gap-2 pl-10 sm:pl-14">
          {episodes.map((episode) => {
            const episodeName = getDisplayName(episode, language)
            const episodeWatched = !!watchedEpisodes[episode.id]
            const episodeWatchCount = episodeWatchCounts[episode.id] ?? 0

            return (
              <li key={episode.id} className="flex items-center gap-2 text-sm">
                {episodeWatched ? (
                  <SquareCheck size={14} className="shrink-0 text-(--accent)" />
                ) : null}
                <span className="min-w-0 flex-1 truncate">
                  S{episode.season_number}E{episode.episode_number} {episodeName}
                </span>
                {episodeWatched ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenEpisodeHistory(episode.id, episodeName)}
                      className="shrink-0 text-xs whitespace-nowrap opacity-70 underline"
                    >
                      {episodeWatchCount}회 시청
                    </button>
                    <button
                      type="button"
                      onClick={() => onRecordEpisodeWatch(episode.id, episodeName)}
                      className="flex shrink-0 items-center gap-1 text-xs whitespace-nowrap text-(--accent)"
                    >
                      <RotateCcw size={12} />
                      <span className="hidden sm:inline">다시 봤어요</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRecordEpisodeWatch(episode.id, episodeName)}
                    className="flex shrink-0 items-center gap-1 text-xs whitespace-nowrap opacity-70"
                  >
                    <Square size={14} />
                    시청 체크
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}

export default ChecklistItem
