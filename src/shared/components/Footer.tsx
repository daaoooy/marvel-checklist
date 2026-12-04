function Footer() {
  return (
    <footer className="border-t border-(--border) px-4 py-4 sm:px-6">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
        <p className="text-[11px] leading-relaxed opacity-60 sm:text-xs">
          이 사이트는 팬이 만든 비공식 프로젝트이며
          <br /> Marvel Studios/Disney와 관련이 없습니다.
        </p>
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-center gap-2 opacity-50 transition-opacity hover:opacity-80 sm:flex-row sm:gap-1.5"
        >
          <img
            src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            alt="TMDB"
            className="h-3"
          />
          <span className="text-[10px] leading-tight sm:text-[11px]">
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </span>
        </a>
      </div>
    </footer>
  );
}

export default Footer;
