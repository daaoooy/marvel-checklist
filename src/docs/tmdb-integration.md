# TMDB API 연동 — 영화/드라마 목록 수집

> ### 문서 개요
> - 작성 시작: 2026-08-01 14:00
> - 최종 업데이트: 2026-08-01 15:30
> - 핵심 내용 한줄 요약: TMDB API로 MCU 영화/디즈니+ 드라마 목록을 수집하는 로컬 스크립트를 만들고, 결과를 확인할 임시 미리보기 화면을 추가한 과정과 결정 사항 정리
> - 관련 문서: [project-kickoff.md](./project-kickoff.md), [copyright-and-content-sourcing.md](./copyright-and-content-sourcing.md)

<br/><br/>

## 배경

`copyright-and-content-sourcing.md`에서 영화/드라마 메타데이터와 포스터는 TMDB API로 받아오기로 결정했었다. 이번 작업은 그 결정을 실제로 구현하는 첫 단계로, TMDB에서 MCU 극장판 영화 + 디즈니+ 드라마 목록을 가져오는 작업을 진행했다.

<br/><br/>

## API 키 발급 및 관리

TMDB API 키는 이전에 발급받아둔 게 있어서 재사용하기로 함 — 발급 시점과 무관하게 계속 유효하고 용도(개인/비상업)도 동일해서 문제없음.

TMDB는 두 종류의 키를 제공하는데, 이번엔 **v4 Read Access Token**(`Authorization: Bearer` 헤더 방식)을 사용하기로 함. v3 API Key(쿼리 파라미터 방식)도 기능상 차이는 없지만, URL에 키가 노출되지 않는 v4 쪽이 TMDB가 신규 연동 시 권장하는 방식이라 채택.

`.env` 파일은 Vite 컨벤션에 따라 로컬 전용 값(API 키 등)은 전부 `.env.local`(git 제외)에 두기로 함. dev/staging처럼 환경을 나눌 필요가 없는 프로젝트라 `.env.[mode]`는 도입하지 않음. `.env.example`을 추가해 어떤 키가 필요한지 이름만 커밋해둠(`TMDB_READ_ACCESS_TOKEN=`).

<br/><br/>

## 데이터 수집 방식 결정

### 프론트엔드가 TMDB를 직접 호출하지 않음

TMDB API 키를 브라우저에 노출하지 않기 위해, TMDB 호출은 **로컬에서 한 번(또는 신작 나올 때마다) 실행하는 Node 스크립트**로만 처리하기로 함. 스크립트 결과는 JSON으로 저장해두고, 이후 Supabase `titles` 테이블 seed 데이터로 사용할 예정. 포스터도 이미지 파일을 다운로드하지 않고 `poster_path`만 저장해서, 화면에서는 TMDB 이미지 CDN URL로 그대로 불러온다 (API 키 없이도 접근 가능).

이 구조의 장점:
- API 키가 클라이언트 번들에 포함되지 않아 유출/악용 위험 없음
- TMDB 요청 제한(rate limit)을 방문자 수와 무관하게 회피
- Supabase 조회만으로 페이지가 뜨니 더 빠르고, TMDB 장애와도 무관

Node 22 환경이라 `node --env-file=.env.local`로 dotenv 없이 바로 환경변수 로드.

<br/>

### company_id 기준 discover API 채택

영화 제목을 손으로 나열하는 대신, TMDB `discover/movie`, `discover/tv`를 **Marvel Studios(company_id=420)** 기준으로 조회하는 방식을 채택함. 최신 개봉작/예정작까지 TMDB 쪽 데이터베이스가 자동으로 반영해주기 때문에, 사람이 직접 목록을 관리하는 것보다 최신성이 보장됨.

다만 이 방식은 노이즈가 많이 섞여 들어옴 — 최초 조회 결과가 영화 101개, 드라마 36개로 예상보다 훨씬 많았음.

<br/><br/>

## 필터링 기준

`scripts/fetch-tmdb-titles.mjs`에서 다음 기준으로 제외:
- 2008년 이전 소니/폭스 시절 작품 (MCU 이전, 별도 라이선스)
- Marvel One-Shot, Team Thor 등 숏폼 프로모 콘텐츠
- Marvel Studios Assembled / Making of 등 비하인드 다큐
- LEGO Marvel, 팟캐스트 등 프로모 콘텐츠
- Spidey and His Amazing Friends 등 유아용 스핀오프
- X-Men '97 등 Sacred Timeline이 아닌 다른 세계관
- 개봉일이 확정되지 않은 프로젝트 (날짜 확정되면 재실행해서 다시 수집)

**애니메이션 앤솔로지/스핀오프 시리즈**(I Am Groot, Eyes of Wakanda, Marvel Zombies, Your Friendly Neighborhood Spider-Man)는 공식 MCU 캐논이지만 러닝타임이 짧아 포함 여부가 애매했음 — 사용자 확인 결과 **포함**하기로 결정.

필터링 후 최종 결과: **영화 44개, 드라마 19개** (총 63개), `public/tmdb-titles.json`에 저장.

<br/><br/>

## 결과 확인용 임시 미리보기 화면

수집된 목록을 눈으로 검토하기 위해 메인 화면에 "TMDB 목록 미리보기" 버튼을 추가하고, 클릭 시 포스터/제목/개봉일을 그리드로 보여주는 화면을 만듦.

- 위치: `src/features/checklist/components/TmdbTitlesPreview.tsx` — titles 데이터를 다루는 화면이라 checklist 도메인 소속으로 분류. 실제 체크리스트 UI가 Supabase 데이터로 완성되면 이 임시 화면은 삭제/교체될 예정
- TMDB 포스터 URL 조립 로직은 재사용을 고려해 `src/lib/tmdb.ts`(`getTmdbPosterUrl`)로 분리

<br/><br/>

## 코드 구조 관련 추가 결정

작업 중 절대경로 import 필요성이 나와서 `@` 별칭을 도입함 — `vite.config.ts`(`resolve.alias`), `tsconfig.app.json`(`paths`)에 `@` → `src/` 매핑 추가. `CLAUDE.md`의 "코드 구조" 섹션에도 규칙으로 반영 (`../../../lib/...` 대신 `@/lib/...` 사용).

<br/><br/>

## 남은 작업

- Supabase `titles` 테이블 스키마 확정 (phase 컬럼값 산정 방식 등) 및 `public/tmdb-titles.json`을 seed 데이터로 변환
- 목록에 등장한 낯선 최근 작품(예: The Punisher: One Last Kill, Black Panther 3)이 실제 확정 프로젝트인지 확인
- Supabase 프로젝트 생성 및 실제 로그인/체크리스트 기능 구현

<br/><br/>

## 수정 히스토리

- 2026-08-01 15:30 — 문서 최초 작성. TMDB API 키 발급/관리, 데이터 수집 방식(로컬 스크립트 + discover API), 필터링 기준, 미리보기 화면, 절대경로 별칭 도입까지 정리
