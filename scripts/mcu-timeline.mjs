// MCU Phase와 인유니버스 타임라인(내용) 순서 큐레이션 데이터.
// TMDB에는 없는 정보라 직접 정리함 (src/docs/database-schema.md 참고).
// 새 작품이 추가되면 이 파일에도 추가해야 phase/timeline_order가 채워진다.

// Phase는 공식 발표된 극장판/시리즈 그룹 경계를 release_date 기준으로 나눈 것이라 계산으로 구한다.
// (Phase 4는 WandaVision~Holiday Special, Phase 5는 Quantumania~Thunderbolts*, Phase 6은 그 이후)
const PHASE_END_DATES = [
  '2012-04-25', // Phase 1 종료: The Avengers
  '2015-07-14', // Phase 2 종료: Ant-Man
  '2019-06-28', // Phase 3 종료: Spider-Man: Far From Home
  '2022-11-24', // Phase 4 종료: The Guardians of the Galaxy Holiday Special
  '2025-04-30', // Phase 5 종료: Thunderbolts*
]

export function getPhase(releaseDate) {
  for (let index = 0; index < PHASE_END_DATES.length; index += 1) {
    if (releaseDate <= PHASE_END_DATES[index]) return index + 1
  }
  return 6
}

// 인유니버스 타임라인(내용) 순서 — tmdb_id를 극중 시간순으로 나열, 배열 인덱스+1이 timeline_order가 된다.
// 앤솔로지/멀티버스물(What If...?, Marvel Zombies, Eyes of Wakanda)은 명확한 단일 시점이 없어
// 관련 있는 작품 근처에 임의로 배치함 — 정확도가 떨어질 수 있는 항목이니 필요시 재검토할 것.
export const MCU_TIMELINE_ORDER = [
  1771, // Captain America: The First Avenger
  299537, // Captain Marvel
  1726, // Iron Man
  10138, // Iron Man 2
  1724, // The Incredible Hulk
  10195, // Thor
  24428, // The Avengers
  76338, // Thor: The Dark World
  68721, // Iron Man 3
  100402, // Captain America: The Winter Soldier
  118340, // Guardians of the Galaxy
  283995, // Guardians of the Galaxy Vol. 2
  232125, // I Am Groot — 짧은 에피소드 모음. 공식 확정 연도는 없지만 가디언즈 오브 갤럭시 Vol. 2 직후로 추정
  99861, // Avengers: Age of Ultron
  102899, // Ant-Man
  271110, // Captain America: Civil War
  497698, // Black Widow
  315635, // Spider-Man: Homecoming
  284052, // Doctor Strange
  284054, // Black Panther
  284053, // Thor: Ragnarok
  299536, // Avengers: Infinity War
  363088, // Ant-Man and the Wasp
  299534, // Avengers: Endgame
  429617, // Spider-Man: Far From Home
  85271, // WandaVision
  88396, // The Falcon and the Winter Soldier
  84958, // Loki (시즌 1~2)
  91363, // What If...? — 멀티버스 앤솔로지, 로키 이후로 임의 배치
  88329, // Hawkeye
  566525, // Shang-Chi and the Legend of the Ten Rings
  524434, // Eternals
  634649, // Spider-Man: No Way Home
  92749, // Moon Knight
  453395, // Doctor Strange in the Multiverse of Madness
  92782, // Ms. Marvel
  616037, // Thor: Love and Thunder
  92783, // She-Hulk: Attorney at Law
  894205, // Werewolf by Night
  505642, // Black Panther: Wakanda Forever
  774752, // The Guardians of the Galaxy Holiday Special
  640146, // Ant-Man and the Wasp: Quantumania
  114472, // Secret Invasion
  447365, // Guardians of the Galaxy Vol. 3
  609681, // The Marvels
  122226, // Echo
  533535, // Deadpool & Wolverine
  138501, // Agatha All Along
  138503, // Your Friendly Neighborhood Spider-Man
  202555, // Daredevil: Born Again
  822119, // Captain America: Brave New World
  986056, // Thunderbolts*
  114471, // Ironheart
  617126, // The Fantastic 4: First Steps
  241388, // Eyes of Wakanda — 역사물 앤솔로지, 임의 배치
  138505, // Marvel Zombies — 얼터너티브 리얼리티, 임의 배치
  198178, // Wonder Man
  1439930, // The Punisher: One Last Kill
  969681, // Spider-Man: Brand New Day
  213375, // VisionQuest
  1003596, // Avengers: Doomsday
  1003598, // Avengers: Secret Wars
  1386618, // Black Panther 3
  1293690, // Untitled X-Men Film
  1738010, // Ghost Rider
]

// 인유니버스 시대 구간 — Marvel 공식 타임라인북(Phase 1~4)과 극중 자막/대사(Phase 5) 기준으로 조사해 나눔.
// MCU_TIMELINE_ORDER 상에서 각 시대가 "시작하는" tmdb_id를 기준점으로 삼는다(그 지점부터 다음 경계 전까지 같은 시대).
const MCU_ERA_BOUNDARIES = [
  { label: '2차대전 시대', startTmdbId: 1771 }, // Captain America: The First Avenger (1943~45)
  { label: '현대 MCU 여명기 (1995~2012)', startTmdbId: 299537 }, // Captain Marvel (1995)
  { label: '확장기 (2013~2017)', startTmdbId: 76338 }, // Thor: The Dark World (2013)
  { label: '타노스의 위협 (2018)', startTmdbId: 299536 }, // Avengers: Infinity War
  { label: '블립과 그 여파 (2018~2024)', startTmdbId: 299534 }, // Avengers: Endgame
  { label: '멀티버스 사가 개막 (2024~2025)', startTmdbId: 566525 }, // Shang-Chi and the Legend of the Ten Rings
  { label: '멀티버스 사가 전개 (2025~2027)', startTmdbId: 640146 }, // Ant-Man and the Wasp: Quantumania
]

// 공식 인유니버스 연도가 없거나(미개봉·미확정) 단일 시대로 묶기 부적절한(앤솔로지·멀티버스·다른 지구 배경) 작품.
// 화면에서 시대 구간 헤더 없이 원래 위치 그대로 표시된다.
const NO_ERA_TMDB_IDS = new Set([
  91363, // What If...? — 멀티버스 앤솔로지, 단일 시점 없음
  241388, // Eyes of Wakanda — 역사 앤솔로지, 여러 시대에 걸침
  138505, // Marvel Zombies — 얼터너티브 리얼리티
  617126, // The Fantastic 4: First Steps — 다른 지구(Earth-828) 배경, 연도 자체가 무의미
  // 아래는 조사 시점(2026-08) 기준 공식 인유니버스 연도가 확정 발표되지 않음
  114471, // Ironheart
  198178, // Wonder Man
  1439930, // The Punisher: One Last Kill
  969681, // Spider-Man: Brand New Day
  213375, // VisionQuest
  1003596, // Avengers: Doomsday
  1003598, // Avengers: Secret Wars
  1386618, // Black Panther 3
  1293690, // Untitled X-Men Film — Plot TBA, 인유니버스 연도 미확정
  1738010, // Ghost Rider — Plot TBA, 인유니버스 연도 미확정
])

export function getEra(tmdbId) {
  if (NO_ERA_TMDB_IDS.has(tmdbId)) return null
  const index = MCU_TIMELINE_ORDER.indexOf(tmdbId)
  if (index === -1) return null

  let currentLabel = null
  for (const { label, startTmdbId } of MCU_ERA_BOUNDARIES) {
    const boundaryIndex = MCU_TIMELINE_ORDER.indexOf(startTmdbId)
    if (boundaryIndex > index) break
    currentLabel = label
  }
  return currentLabel
}
