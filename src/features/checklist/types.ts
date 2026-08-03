export type Language = 'ko' | 'en'

export function getDisplayName(
  item: { name_ko: string | null; name_en: string },
  language: Language,
) {
  if (language === 'ko') return item.name_ko ?? item.name_en
  return item.name_en
}

export type Title = {
  id: string
  tmdb_id: number
  type: 'movie' | 'series'
  name_ko: string | null
  name_en: string
  release_date: string
  poster_path: string | null
  phase: number | null
  timeline_order: number | null
}

// "다음 볼 작품" 추천 — 가장 최근에 실제로 본 작품(anchorValue, 정렬 기준값)을 기준점으로 삼아
// 그다음에 오는 미체크 작품을 반환한다. 기준점 작품 자체가 아직 다 안 끝났으면(예: 드라마 시청 중)
// 그 작품을 그대로 추천한다(>=). 아직 아무것도 안 봤으면(anchorValue: null) 정렬 기준 맨 앞을 추천한다.
export function getNextUnwatched(
  titles: Title[],
  getValue: (title: Title) => string | number | null,
  anchorValue: string | number | null,
  isWatched: (title: Title) => boolean,
): Title | null {
  const ordered = titles
    .filter((title) => getValue(title) !== null)
    .sort((a, b) => {
      const valueA = getValue(a) as string | number
      const valueB = getValue(b) as string | number
      if (valueA < valueB) return -1
      if (valueA > valueB) return 1
      return 0
    })

  if (anchorValue === null) return ordered[0] ?? null

  return (
    ordered.find(
      (title) => !isWatched(title) && (getValue(title) as string | number) >= anchorValue,
    ) ?? null
  )
}

export type Episode = {
  id: string
  title_id: string
  season_number: number
  episode_number: number
  name_ko: string | null
  name_en: string
  air_date: string | null
}
