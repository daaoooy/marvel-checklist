import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import useSession from '@/features/auth/hooks/useSession'
import type { Episode, Title } from '../types'

export type WatchLogEntry = {
  id: string
  watched_at: string
  rating: number | null
  comment: string | null
}

function countBy(rows: { key: string }[]) {
  const counts: Record<string, number> = {}
  for (const row of rows) {
    counts[row.key] = (counts[row.key] ?? 0) + 1
  }
  return counts
}

function useChecklist() {
  const { session } = useSession()
  const userId = session?.user.id

  const [titles, setTitles] = useState<Title[]>([])
  const [episodesByTitleId, setEpisodesByTitleId] = useState<Record<string, Episode[]>>({})
  const [episodeIdToTitleId, setEpisodeIdToTitleId] = useState<Record<string, string>>({})
  const [watchedMovies, setWatchedMovies] = useState<Record<string, boolean>>({})
  const [watchedEpisodes, setWatchedEpisodes] = useState<Record<string, boolean>>({})
  const [movieWatchCounts, setMovieWatchCounts] = useState<Record<string, number>>({})
  const [episodeWatchCounts, setEpisodeWatchCounts] = useState<Record<string, number>>({})
  const [lastWatchedTitleId, setLastWatchedTitleId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return

    async function load() {
      const [titlesRes, episodesRes, movieStatusRes, episodeStatusRes, movieLogRes, episodeLogRes] =
        await Promise.all([
          supabase
            .from('titles')
            .select(
              'id, tmdb_id, type, name_ko, name_en, release_date, poster_path, phase, timeline_order',
            )
            .order('release_date'),
          supabase
            .from('episodes')
            .select('id, title_id, season_number, episode_number, name_ko, name_en, air_date')
            .order('season_number')
            .order('episode_number'),
          supabase.from('movie_watch_status').select('title_id, watched').eq('user_id', userId),
          supabase.from('episode_watch_status').select('episode_id, watched').eq('user_id', userId),
          supabase.from('movie_watch_log').select('title_id, watched_at').eq('user_id', userId),
          supabase.from('episode_watch_log').select('episode_id, watched_at').eq('user_id', userId),
        ])

      setTitles(titlesRes.data ?? [])

      const grouped: Record<string, Episode[]> = {}
      const episodeIdToTitleId: Record<string, string> = {}
      for (const episode of episodesRes.data ?? []) {
        ;(grouped[episode.title_id] ??= []).push(episode)
        episodeIdToTitleId[episode.id] = episode.title_id
      }
      setEpisodesByTitleId(grouped)
      setEpisodeIdToTitleId(episodeIdToTitleId)

      // 가장 최근에 실제로 본(로그가 찍힌) 작품을 "다음 볼 작품 추천"의 기준점으로 삼는다.
      const recentActivity = [
        ...(movieLogRes.data ?? []).map((row) => ({ titleId: row.title_id, watchedAt: row.watched_at })),
        ...(episodeLogRes.data ?? []).map((row) => ({
          titleId: episodeIdToTitleId[row.episode_id],
          watchedAt: row.watched_at,
        })),
      ].sort((a, b) => (a.watchedAt < b.watchedAt ? 1 : -1))
      setLastWatchedTitleId(recentActivity[0]?.titleId ?? null)

      setWatchedMovies(
        Object.fromEntries((movieStatusRes.data ?? []).map((row) => [row.title_id, row.watched])),
      )
      setWatchedEpisodes(
        Object.fromEntries(
          (episodeStatusRes.data ?? []).map((row) => [row.episode_id, row.watched]),
        ),
      )
      setMovieWatchCounts(
        countBy((movieLogRes.data ?? []).map((row) => ({ key: row.title_id }))),
      )
      setEpisodeWatchCounts(
        countBy((episodeLogRes.data ?? []).map((row) => ({ key: row.episode_id }))),
      )
      setLoading(false)
    }

    load()
  }, [userId])

  // 시청 기록(log)이 유일한 원천이다 — "봤음" 여부는 로그가 하나라도 있는지로 결정된다.
  // 처음 기록하는 거면 movie_watch_status도 watched: true로 맞춰준다.
  const recordMovieWatch = useCallback(
    async (titleId: string) => {
      if (!userId) return null
      const { data } = await supabase
        .from('movie_watch_log')
        .insert({ user_id: userId, title_id: titleId })
        .select('id')
        .single()
      if (!data) return null

      setMovieWatchCounts((prev) => ({ ...prev, [titleId]: (prev[titleId] ?? 0) + 1 }))
      setLastWatchedTitleId(titleId)

      if (!watchedMovies[titleId]) {
        setWatchedMovies((prev) => ({ ...prev, [titleId]: true }))
        await supabase.from('movie_watch_status').upsert({
          user_id: userId,
          title_id: titleId,
          watched: true,
          updated_at: new Date().toISOString(),
        })
      }

      return data.id
    },
    [userId, watchedMovies],
  )

  const recordEpisodeWatch = useCallback(
    async (episodeId: string) => {
      if (!userId) return null
      const { data } = await supabase
        .from('episode_watch_log')
        .insert({ user_id: userId, episode_id: episodeId })
        .select('id')
        .single()
      if (!data) return null

      setEpisodeWatchCounts((prev) => ({ ...prev, [episodeId]: (prev[episodeId] ?? 0) + 1 }))
      const parentTitleId = episodeIdToTitleId[episodeId]
      if (parentTitleId) setLastWatchedTitleId(parentTitleId)

      if (!watchedEpisodes[episodeId]) {
        setWatchedEpisodes((prev) => ({ ...prev, [episodeId]: true }))
        await supabase.from('episode_watch_status').upsert({
          user_id: userId,
          episode_id: episodeId,
          watched: true,
          updated_at: new Date().toISOString(),
        })
      }

      return data.id
    },
    [userId, watchedEpisodes, episodeIdToTitleId],
  )

  const updateMovieLog = useCallback(
    async (logId: string, entry: { rating: number | null; comment: string | null }) => {
      await supabase.from('movie_watch_log').update(entry).eq('id', logId)
    },
    [],
  )

  const updateEpisodeLog = useCallback(
    async (logId: string, entry: { rating: number | null; comment: string | null }) => {
      await supabase.from('episode_watch_log').update(entry).eq('id', logId)
    },
    [],
  )

  const fetchMovieLogEntries = useCallback(
    async (titleId: string): Promise<WatchLogEntry[]> => {
      if (!userId) return []
      const { data } = await supabase
        .from('movie_watch_log')
        .select('id, watched_at, rating, comment')
        .eq('user_id', userId)
        .eq('title_id', titleId)
        .order('watched_at', { ascending: false })
      return data ?? []
    },
    [userId],
  )

  const fetchEpisodeLogEntries = useCallback(
    async (episodeId: string): Promise<WatchLogEntry[]> => {
      if (!userId) return []
      const { data } = await supabase
        .from('episode_watch_log')
        .select('id, watched_at, rating, comment')
        .eq('user_id', userId)
        .eq('episode_id', episodeId)
        .order('watched_at', { ascending: false })
      return data ?? []
    },
    [userId],
  )

  // 기록을 지우면 카운트가 줄고, 0개가 되면 watch_status도 다시 false로 되돌린다.
  const deleteMovieLogEntry = useCallback(
    async (titleId: string, logId: string) => {
      if (!userId) return
      await supabase.from('movie_watch_log').delete().eq('id', logId)
      const newCount = Math.max((movieWatchCounts[titleId] ?? 1) - 1, 0)
      setMovieWatchCounts((prev) => ({ ...prev, [titleId]: newCount }))
      if (newCount === 0) {
        setWatchedMovies((prev) => ({ ...prev, [titleId]: false }))
        await supabase
          .from('movie_watch_status')
          .update({ watched: false, updated_at: new Date().toISOString() })
          .eq('user_id', userId)
          .eq('title_id', titleId)
      }
    },
    [userId, movieWatchCounts],
  )

  const deleteEpisodeLogEntry = useCallback(
    async (episodeId: string, logId: string) => {
      if (!userId) return
      await supabase.from('episode_watch_log').delete().eq('id', logId)
      const newCount = Math.max((episodeWatchCounts[episodeId] ?? 1) - 1, 0)
      setEpisodeWatchCounts((prev) => ({ ...prev, [episodeId]: newCount }))
      if (newCount === 0) {
        setWatchedEpisodes((prev) => ({ ...prev, [episodeId]: false }))
        await supabase
          .from('episode_watch_status')
          .update({ watched: false, updated_at: new Date().toISOString() })
          .eq('user_id', userId)
          .eq('episode_id', episodeId)
      }
    },
    [userId, episodeWatchCounts],
  )

  return {
    titles,
    episodesByTitleId,
    watchedMovies,
    watchedEpisodes,
    movieWatchCounts,
    episodeWatchCounts,
    lastWatchedTitleId,
    loading,
    recordMovieWatch,
    recordEpisodeWatch,
    updateMovieLog,
    updateEpisodeLog,
    fetchMovieLogEntries,
    fetchEpisodeLogEntries,
    deleteMovieLogEntry,
    deleteEpisodeLogEntry,
  }
}

export default useChecklist
