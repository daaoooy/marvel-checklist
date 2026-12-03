import { X } from "lucide-react";

type AboutModalProps = {
  onClose: () => void;
};

function AboutModal({ onClose }: AboutModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-(--bg) p-6 shadow-sm"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg">저작권/라이선스</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <p className="text-sm opacity-70">
          이 사이트는 팬이 만든 비공식 프로젝트이며 Marvel Studios/Disney와 관련이 없습니다.
        </p>

        <p className="text-sm opacity-70">
          영화/드라마 정보와 포스터는{" "}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            TMDB
          </a>
          에서 제공받습니다.
        </p>

        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5"
        >
          <img
            src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            alt="TMDB"
            className="h-3.5"
          />
          <span className="text-xs opacity-60">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </span>
        </a>
      </div>
    </div>
  );
}

export default AboutModal;
