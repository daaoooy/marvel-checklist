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

export type Episode = {
  id: string
  title_id: string
  season_number: number
  episode_number: number
  name_ko: string | null
  name_en: string
  air_date: string | null
}
