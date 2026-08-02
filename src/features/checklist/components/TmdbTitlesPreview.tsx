import { useEffect, useState } from 'react'
import { ArrowLeft, Languages } from 'lucide-react'
import { getTmdbPosterUrl } from '@/lib/tmdb'

type TmdbTitle = {
  tmdb_id: number
  type: 'movie' | 'series'
  name_ko: string | null
  name_en: string
  release_date: string
  poster_path: string | null
}

type Language = 'ko' | 'en'

function getDisplayName(title: TmdbTitle, language: Language) {
  if (language === 'ko') return title.name_ko ?? title.name_en
  return title.name_en
}

function TmdbTitlesPreview({ onBack }: { onBack: () => void }) {
  const [titles, setTitles] = useState<TmdbTitle[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [language, setLanguage] = useState<Language>('ko')

  useEffect(() => {
    fetch('/tmdb-titles.json')
      .then((res) => res.json())
      .then(setTitles)
      .catch(() => setError('목록을 불러오지 못했습니다.'))
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex w-fit items-center gap-1 text-sm text-(--accent)"
        >
          <ArrowLeft size={16} />
          돌아가기
        </button>

        <div className="flex items-center gap-1 rounded-full border border-black/10 p-1 text-sm">
          <Languages size={14} className="ml-1.5 opacity-60" />
          <button
            onClick={() => setLanguage('ko')}
            className={`rounded-full px-2.5 py-1 ${language === 'ko' ? 'bg-(--accent) text-white' : ''}`}
          >
            한국어
          </button>
          <button
            onClick={() => setLanguage('en')}
            className={`rounded-full px-2.5 py-1 ${language === 'en' ? 'bg-(--accent) text-white' : ''}`}
          >
            English
          </button>
        </div>
      </div>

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
                    alt={getDisplayName(title, language)}
                    className="aspect-2/3 w-full rounded object-cover"
                  />
                ) : (
                  <div className="aspect-2/3 w-full rounded bg-black/10" />
                )}
                <span className="font-medium">{getDisplayName(title, language)}</span>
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
