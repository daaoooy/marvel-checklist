const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'

export function getTmdbPosterUrl(posterPath: string, size: 'w200' | 'w500' = 'w200') {
  return `${TMDB_IMAGE_BASE_URL}/${size}${posterPath}`
}
