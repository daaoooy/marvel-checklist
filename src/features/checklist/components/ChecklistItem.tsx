import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Square,
  SquareCheck,
} from "lucide-react";
import { getTmdbPosterUrl } from "@/lib/tmdb";
import { getNames, type Episode, type Title } from "../types";

type ChecklistItemProps = {
  title: Title;
  watched: boolean;
  movieWatchCount: number;
  onRecordMovieWatch: (titleId: string, name: string) => void;
  onOpenMovieHistory: (titleId: string, name: string) => void;
  onOpenDetail: (title: Title) => void;
  episodes: Episode[];
  watchedEpisodes: Record<string, boolean>;
  episodeWatchCounts: Record<string, number>;
  onRecordEpisodeWatch: (episodeId: string, name: string) => void;
  onOpenEpisodeHistory: (episodeId: string, name: string) => void;
};

function ChecklistItem({
  title,
  watched,
  movieWatchCount,
  onRecordMovieWatch,
  onOpenMovieHistory,
  onOpenDetail,
  episodes,
  watchedEpisodes,
  episodeWatchCounts,
  onRecordEpisodeWatch,
  onOpenEpisodeHistory,
}: ChecklistItemProps) {
  const [expanded, setExpanded] = useState(false);
  const { primary: name, secondary: nameEn } = getNames(title);

  const poster = title.poster_path ? (
    <img
      src={getTmdbPosterUrl(title.poster_path)}
      alt={name}
      className="h-16 w-11 shrink-0 rounded object-cover"
    />
  ) : (
    <div className="h-16 w-11 shrink-0 rounded bg-black/10" />
  );

  if (title.type === "movie") {
    return (
      <li className="flex items-center gap-3 border-b border-(--border) py-3">
        <button
          type="button"
          onClick={() => onOpenDetail(title)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          {poster}
          <div className="min-w-0 flex-1">
            <p className="truncate">{name}</p>
            {nameEn && <p className="truncate text-xs opacity-50">{nameEn}</p>}
          </div>
        </button>
        {watched ? (
          <>
            <button
              type="button"
              onClick={() => onOpenMovieHistory(title.id, name)}
              className="shrink-0 text-xs whitespace-nowrap opacity-70 underline"
            >
              {movieWatchCount}회 시청
            </button>
            <button
              type="button"
              onClick={() => onRecordMovieWatch(title.id, name)}
              className="flex shrink-0 items-center gap-1 text-xs whitespace-nowrap text-(--accent)"
            >
              <RotateCcw size={12} />
              <span className="hidden sm:inline">다시 봄</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onRecordMovieWatch(title.id, name)}
            className="flex shrink-0 items-center gap-1 text-sm whitespace-nowrap opacity-70"
          >
            <Square size={16} />
            봤음
          </button>
        )}
        <span className="hidden shrink-0 text-xs opacity-60 sm:inline">
          {title.release_date}
        </span>
      </li>
    );
  }

  const watchedCount = episodes.filter(
    (episode) => watchedEpisodes[episode.id],
  ).length;

  return (
    <li className="border-b border-(--border) py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onOpenDetail(title)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          {poster}
          <div className="min-w-0 flex-1">
            <p className="truncate">{name}</p>
            {nameEn && <p className="truncate text-xs opacity-50">{nameEn}</p>}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="flex shrink-0 items-center gap-1 text-xs whitespace-nowrap opacity-60"
        >
          {watchedCount} / {episodes.length}화
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      {expanded && (
        <ul className="mt-2 flex flex-col pl-10 sm:pl-14">
          {episodes.map((episode) => {
            const episodeName = getNames(episode).primary;
            const episodeWatched = !!watchedEpisodes[episode.id];
            const episodeWatchCount = episodeWatchCounts[episode.id] ?? 0;

            return (
              <li
                key={episode.id}
                className="flex items-center gap-3 border-b border-(--border) py-2 text-sm last:border-none"
              >
                {episode.still_path ? (
                  <img
                    src={getTmdbPosterUrl(episode.still_path, "w200")}
                    alt={episodeName}
                    className="h-10 w-16 shrink-0 rounded object-cover"
                  />
                ) : (
                  <div className="h-10 w-16 shrink-0 rounded bg-black/10" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs opacity-60">
                    시즌 {episode.season_number} 에피소드 {episode.episode_number}
                  </p>
                  <p className="flex items-center gap-1 truncate">
                    {episodeWatched && (
                      <SquareCheck size={13} className="shrink-0 text-(--accent)" />
                    )}
                    <span className="truncate">{episodeName}</span>
                  </p>
                </div>
                {episodeWatched ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenEpisodeHistory(episode.id, episodeName)
                      }
                      className="shrink-0 text-xs whitespace-nowrap opacity-70 underline"
                    >
                      {episodeWatchCount}회 시청
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onRecordEpisodeWatch(episode.id, episodeName)
                      }
                      className="flex shrink-0 items-center gap-1 text-xs whitespace-nowrap text-(--accent)"
                    >
                      <RotateCcw size={12} />
                      <span className="hidden sm:inline">다시 봄</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onRecordEpisodeWatch(episode.id, episodeName)
                    }
                    className="flex shrink-0 items-center gap-1 text-xs whitespace-nowrap opacity-70"
                  >
                    <Square size={14} />
                    봤음
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

export default ChecklistItem;
