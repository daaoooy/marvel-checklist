# MCU Watch List

마블 시네마틱 유니버스(MCU) 극장판 영화 + 디즈니+ 드라마 시리즈의 시청 여부를 체크하는 웹 서비스.

> 팬이 만든 비공식 사이드 프로젝트. Marvel Studios/Disney와 관련 없음.

<br/>

## 주요 기능

- 영화 + 드라마(에피소드 단위) 시청 체크, 시즌 단위 일괄 체크 가능
- 재시청 기록 — 몇 번 봤는지, 시청마다 평점/코멘트(선택) 남길 수 있음. 기록 수정/삭제도 가능
- 진행률 표시, 페이즈별 그룹핑, 필터(안 본 것만 / 영화·드라마 / 시청 등급)
- 개봉순/내용순(인유니버스 타임라인) 정렬 + "다음 볼 작품" 추천
- 메인 스토리 필수/선택 관람/건너뛰기 가능 등급 표시 (사유 안내 포함)
- 개봉 미확정작은 "공개 예정", 날짜 확정작은 D-day 카운트다운
- 한국어/영어 전환, 라이트/다크 테마 수동 전환

<br/>

## 기술 스택

- **프론트엔드**: React + Vite + TypeScript, Tailwind CSS
- **백엔드**: Supabase (Postgres + Auth). 별도 서버 코드 없음
- **데이터**: [TMDB](https://www.themoviedb.org/) API로 영화/드라마/에피소드 메타데이터·포스터 수집

> This product uses the TMDB API but is not endorsed or certified by TMDB.

<br/>

## 로컬 실행

```bash
pnpm install
```

1. [Supabase](https://supabase.com)에서 프로젝트 생성 후, `.env.example` 참고해서 `.env.local`에 값 입력

   ```
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   ```

2. Supabase 대시보드 SQL Editor에서 `supabase/schema.sql` → `supabase/seed.sql` 순서로 실행
3. 개발 서버 실행

   ```bash
   pnpm dev
   ```

<br/>

### 기타 명령어

```bash
pnpm build             # 프로덕션 빌드
pnpm lint              # oxlint
pnpm tmdb:fetch        # TMDB에서 영화/드라마/에피소드 목록 재수집 (TMDB_READ_ACCESS_TOKEN 필요)
pnpm db:generate-seed  # 수집한 JSON을 supabase/seed.sql로 재생성
```

<br/>

## 더 자세한 내용

설계 배경, 결정 경위, 알려진 한계는 [`src/docs/`](./src/docs)에 정리해둠. 전체 흐름은 [`project-kickoff.md`](./src/docs/project-kickoff.md)부터 보면 됨.
