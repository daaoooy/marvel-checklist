import useChecklist from '../hooks/useChecklist'
import ChecklistItem from './ChecklistItem'
import ProgressBar from './ProgressBar'

function Checklist() {
  const {
    titles,
    episodesByTitleId,
    watchedMovies,
    watchedEpisodes,
    loading,
    toggleMovie,
    toggleEpisode,
  } = useChecklist()

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <p className="status">불러오는 중...</p>
      </div>
    )
  }

  const totalMovies = titles.filter((title) => title.type === 'movie').length
  const watchedMovieCount = titles.filter(
    (title) => title.type === 'movie' && watchedMovies[title.id],
  ).length
  const allEpisodes = Object.values(episodesByTitleId).flat()
  const watchedEpisodeCount = allEpisodes.filter((episode) => watchedEpisodes[episode.id]).length

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 p-6">
      <h1>MCU WATCH LIST</h1>
      <ProgressBar
        watched={watchedMovieCount + watchedEpisodeCount}
        total={totalMovies + allEpisodes.length}
      />
      <ul className="flex flex-col">
        {titles.map((title) => (
          <ChecklistItem
            key={title.id}
            title={title}
            watched={!!watchedMovies[title.id]}
            onToggleMovie={toggleMovie}
            episodes={episodesByTitleId[title.id] ?? []}
            watchedEpisodes={watchedEpisodes}
            onToggleEpisode={toggleEpisode}
          />
        ))}
      </ul>
    </div>
  )
}

export default Checklist
