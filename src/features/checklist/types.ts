// 한글 제목을 메인으로, 영어 제목은 (다르면) 작고 연하게 보조로 보여준다 — 언어 전환 토글 없이 항상 같이 표시.
export function getNames(item: { name_ko: string | null; name_en: string }) {
  const primary = item.name_ko ?? item.name_en
  const secondary = item.name_ko && item.name_ko !== item.name_en ? item.name_en : null
  return { primary, secondary }
}

export function getOverview(item: { overview_ko: string | null; overview_en: string | null }) {
  return item.overview_ko ?? item.overview_en
}

// 날짜가 없거나(미정) 아직 안 지났으면 미개봉/미공개로 취급한다. movie는 release_date,
// episode는 air_date를 넘겨서 쓴다 — "봤음" 처리 가능 여부와 진행률 집계 기준으로 공유된다.
export function isReleased(dateString: string | null): boolean {
  if (!dateString) return false
  return dateString <= new Date().toISOString().slice(0, 10)
}

export type Title = {
  id: string
  tmdb_id: number
  type: 'movie' | 'series'
  name_ko: string | null
  name_en: string
  overview_ko: string | null
  overview_en: string | null
  release_date: string
  poster_path: string | null
  backdrop_path: string | null
  runtime: number | null
  status: string | null
  phase: number | null
  timeline_order: number | null
  timeline_era: string | null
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
  still_path: string | null
}
