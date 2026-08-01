import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { getTmdbPosterUrl } from '@/lib/tmdb'

type TmdbTitle = {
  tmdb_id: number
  type: 'movie' | 'series'
  name: string
  release_date: string
  poster_path: string | null
}

function TmdbTitlesPreview({ onBack }: { onBack: () => void }) {
  const [titles, setTitles] = useState<TmdbTitle[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/tmdb-titles.json')
      .then((res) => res.json())
      .then(setTitles)
      .catch(() => setError('목록을 불러오지 못했습니다.'))
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-4 p-6">
      <button
        onClick={onBack}
        className="flex w-fit items-center gap-1 text-sm text-(--accent)"
      >
        <ArrowLeft size={16} />
        돌아가기
      </button>

      {error && <p className="status">{error}</p>}
      {!error && !titles && <p className="status">불러오는 중...</p>}

      {titles && (
        <>
          <p className="status">
            영화 {titles.filter((t) => t.type === 'movie').length}개 · 드라마{' '}
            {titles.filter((t) => t.type === 'series').length}개
          </p>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6">
            {titles.map((title) => (
              <li key={title.tmdb_id} className="flex flex-col gap-1 text-sm">
                {title.poster_path ? (
                  <img
                    src={getTmdbPosterUrl(title.poster_path)}
                    alt={title.name}
                    className="aspect-2/3 w-full rounded object-cover"
                  />
                ) : (
                  <div className="aspect-2/3 w-full rounded bg-black/10" />
                )}
                <span className="font-medium">{title.name}</span>
                <span className="text-xs opacity-70">{title.release_date}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export default TmdbTitlesPreview
