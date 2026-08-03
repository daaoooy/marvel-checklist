import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import useSession from '@/features/auth/hooks/useSession'
import type { Episode, Title } from '../types'

function useChecklist() {
  const { session } = useSession()
  const userId = session?.user.id

  const [titles, setTitles] = useState<Title[]>([])
  const [episodesByTitleId, setEpisodesByTitleId] = useState<Record<string, Episode[]>>({})
  const [watchedMovies, setWatchedMovies] = useState<Record<string, boolean>>({})
  const [watchedEpisodes, setWatchedEpisodes] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return

    async function load() {
      const [titlesRes, episodesRes, movieStatusRes, episodeStatusRes] = await Promise.all([
        supabase
          .from('titles')
          .select('id, tmdb_id, type, name_ko, name_en, release_date, poster_path, phase')
          .order('release_date'),
        supabase
          .from('episodes')
          .select('id, title_id, season_number, episode_number, name_ko, name_en, air_date')
          .order('season_number')
          .order('episode_number'),
        supabase.from('movie_watch_status').select('title_id, watched').eq('user_id', userId),
        supabase.from('episode_watch_status').select('episode_id, watched').eq('user_id', userId),
      ])

      setTitles(titlesRes.data ?? [])

      const grouped: Record<string, Episode[]> = {}
      for (const episode of episodesRes.data ?? []) {
        ;(grouped[episode.title_id] ??= []).push(episode)
      }
      setEpisodesByTitleId(grouped)

      setWatchedMovies(
        Object.fromEntries((movieStatusRes.data ?? []).map((row) => [row.title_id, row.watched])),
      )
      setWatchedEpisodes(
        Object.fromEntries(
          (episodeStatusRes.data ?? []).map((row) => [row.episode_id, row.watched]),
        ),
      )
      setLoading(false)
    }

    load()
  }, [userId])

  // watch_log(재시청 이력) 기록은 "다시 봤어요" 기능 이슈에서 같이 붙일 예정 — 여기서는 watch_status만 갱신한다.
  const toggleMovie = useCallback(
    async (titleId: string, watched: boolean) => {
      if (!userId) return
      setWatchedMovies((prev) => ({ ...prev, [titleId]: watched }))
      await supabase.from('movie_watch_status').upsert({
        user_id: userId,
        title_id: titleId,
        watched,
        updated_at: new Date().toISOString(),
      })
    },
    [userId],
  )

  const toggleEpisode = useCallback(
    async (episodeId: string, watched: boolean) => {
      if (!userId) return
      setWatchedEpisodes((prev) => ({ ...prev, [episodeId]: watched }))
      await supabase.from('episode_watch_status').upsert({
        user_id: userId,
        episode_id: episodeId,
        watched,
        updated_at: new Date().toISOString(),
      })
    },
    [userId],
  )

  return {
    titles,
    episodesByTitleId,
    watchedMovies,
    watchedEpisodes,
    loading,
    toggleMovie,
    toggleEpisode,
  }
}

export default useChecklist
