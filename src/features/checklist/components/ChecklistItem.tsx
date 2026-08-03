import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { getTmdbPosterUrl } from '@/lib/tmdb'
import type { Episode, Title } from '../types'

type ChecklistItemProps = {
  title: Title
  watched: boolean
  onToggleMovie: (titleId: string, watched: boolean) => void
  episodes: Episode[]
  watchedEpisodes: Record<string, boolean>
  onToggleEpisode: (episodeId: string, watched: boolean) => void
}

function ChecklistItem({
  title,
  watched,
  onToggleMovie,
  episodes,
  watchedEpisodes,
  onToggleEpisode,
}: ChecklistItemProps) {
  const [expanded, setExpanded] = useState(false)
  const name = title.name_ko ?? title.name_en

  const poster = title.poster_path ? (
    <img
      src={getTmdbPosterUrl(title.poster_path)}
      alt={name}
      className="h-16 w-11 rounded object-cover"
    />
  ) : (
    <div className="h-16 w-11 rounded bg-black/10" />
  )

  if (title.type === 'movie') {
    return (
      <li className="flex items-center gap-3 border-b border-(--border) py-3">
        {poster}
        <label className="flex flex-1 items-center gap-2">
          <input
            type="checkbox"
            checked={watched}
            onChange={(event) => onToggleMovie(title.id, event.target.checked)}
          />
          <span>{name}</span>
        </label>
        <span className="text-xs opacity-60">{title.release_date}</span>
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
        <span className="flex-1">{name}</span>
        <span className="text-xs opacity-60">
          {watchedCount} / {episodes.length}화
        </span>
        {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>

      {expanded && (
        <ul className="mt-2 flex flex-col gap-1 pl-14">
          {episodes.map((episode) => (
            <li key={episode.id}>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!watchedEpisodes[episode.id]}
                  onChange={(event) => onToggleEpisode(episode.id, event.target.checked)}
                />
                <span>
                  S{episode.season_number}E{episode.episode_number}{' '}
                  {episode.name_ko ?? episode.name_en}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

export default ChecklistItem
