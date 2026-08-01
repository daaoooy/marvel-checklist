// TMDB에서 Marvel Studios(company id 420) 제작 영화/드라마 목록을 가져와 JSON으로 저장한다.
// 실행: pnpm tmdb:fetch (내부적으로 node --env-file=.env.local 사용)
const TMDB_API_BASE = 'https://api.themoviedb.org/3';
const MARVEL_STUDIOS_COMPANY_ID = 420;

const token = process.env.TMDB_READ_ACCESS_TOKEN;
if (!token) {
  console.error('TMDB_READ_ACCESS_TOKEN이 설정되어 있지 않습니다. .env.local을 확인하세요.');
  process.exit(1);
}

async function fetchAllPages(path, params) {
  const results = [];
  let page = 1;
  let totalPages = 1;

  do {
    const url = new URL(`${TMDB_API_BASE}${path}`);
    url.searchParams.set('page', String(page));
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        accept: 'application/json',
      },
    });

    if (!res.ok) {
      throw new Error(`TMDB 요청 실패 (${res.status}): ${url}`);
    }

    const data = await res.json();
    results.push(...data.results);
    totalPages = data.total_pages;
    page += 1;
  } while (page <= totalPages);

  return results;
}

// MCU 극장판/디즈니+ 오리지널이 아닌 항목(비하인드 다큐, One-Shot, 유아용 스핀오프,
// MCU 이전 소니·폭스 시절 작품, LEGO/팟캐스트 등 프로모 콘텐츠, 다른 세계관 애니메이션).
// company_id=420(Marvel Studios) 기준 discover 결과에는 이런 항목까지 섞여 들어온다.
const EXCLUDED_TMDB_IDS = new Set([
  // MCU 이전 (소니/폭스 등 별도 라이선스 시절, 2008년 이전)
  6332, 1130, 10079, 668, 1449, 14611, 1250, 13647, 559, 244888, 1979, 14830,
  14613, 13056, 6549, 101907, 15257,
  // Marvel One-Shot / Team Thor 등 숏폼 프로모
  76122, 76535, 119569, 211387, 253980, 413279, 441829, 505945, 758025,
  // 비하인드 다큐 / Making of / Assembled / Legends
  259910, 69069, 379040, 647375, 114695, 118924, 877188, 936643, 939356,
  964943, 980017, 1001912, 1015595, 1026208, 1076032, 1127361, 1165487,
  1165500, 1192825, 1220337, 1235525, 1275606, 1386628, 1387507, 979160,
  218437, 717082,
  // Groot 개별 숏(“I Am Groot” 시리즈 에피소드가 movie로 중복 집계됨), Magnum Opus
  1010823, 1010821, 1010820, 1010819, 1010818, 1036996,
  // LEGO Marvel 스페셜, 팟캐스트
  1154598, 1359227, 305165, 318417,
  // 유아용 스핀오프
  127635, 294895, 274388, 297767, 1564058,
  // 다른 세계관 (Sacred Timeline 아님)
  138502,
]);

function toMovieTitle(raw) {
  return {
    tmdb_id: raw.id,
    type: 'movie',
    name: raw.title,
    release_date: raw.release_date || null,
    poster_path: raw.poster_path,
  };
}

function toSeriesTitle(raw) {
  return {
    tmdb_id: raw.id,
    type: 'series',
    name: raw.name,
    release_date: raw.first_air_date || null,
    poster_path: raw.poster_path,
  };
}

const [movies, series] = await Promise.all([
  fetchAllPages('/discover/movie', {
    with_companies: MARVEL_STUDIOS_COMPANY_ID,
    sort_by: 'primary_release_date.asc',
  }),
  fetchAllPages('/discover/tv', {
    with_companies: MARVEL_STUDIOS_COMPANY_ID,
    sort_by: 'first_air_date.asc',
  }),
]);

const titles = [
  ...movies.map(toMovieTitle),
  ...series.map(toSeriesTitle),
]
  .filter((title) => !EXCLUDED_TMDB_IDS.has(title.tmdb_id))
  .filter((title) => title.release_date !== null)
  .sort((a, b) => a.release_date.localeCompare(b.release_date));

const outputPath = new URL('../public/tmdb-titles.json', import.meta.url);
await import('node:fs/promises').then(({ writeFile }) =>
  writeFile(outputPath, JSON.stringify(titles, null, 2) + '\n', 'utf-8'),
);

console.log(`영화 ${movies.length}개, 드라마 ${series.length}개 → ${outputPath.pathname} 에 저장 완료`);
