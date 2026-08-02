# 프로젝트 킥오프 및 기술 스택 결정

> ### 문서 개요
> - 작성 시작: 2026-07-31 16:15
> - 최종 업데이트: 2026-08-02 23:20
> - 핵심 내용 한줄 요약: 마블 체크리스트 웹사이트의 목적, 기술 스택(React+Vite+Supabase) 결정 과정과 승인된 구현 계획, 현재 진행 상황을 정리
> - 관련 문서: [git-workflow.md](./git-workflow.md), [tmdb-integration.md](./tmdb-integration.md), [database-schema.md](./database-schema.md)

<br/><br/>

## 프로젝트 목적

MCU 극장판 영화 + 디즈니+ 드라마 시리즈를 시청했는지 체크할 수 있는 웹사이트. 사용자가 마블 시리즈를 많이 보유하고 있어 재미 삼아 만드는 사이드 프로젝트이며, 복잡한 시스템 없이 단일 레포로 완성하는 것이 목표. Vercel로 배포해서 본인뿐 아니라 다른 사람들도 쓸 수 있게 공개할 계획이며, 수익화 목적은 없음.

<br/><br/>

## 기술 스택 결정 과정

### 프론트엔드
React + Vite (TypeScript) 선택. 순수 HTML/JS나 Next.js도 후보였으나, 컴포넌트 기반 관리가 편하면서도 Next.js보다 가벼운 Vite로 결정.

<br/>

### 데이터 저장 / 백엔드
처음에는 localStorage(또는 정적 JSON + localStorage)를 고려했으나, "기기마다 체크 상태가 다르게 저장되는 게 싫다"는 이유로 서버 DB 사용으로 방향 전환. 서버를 직접 구축하는 대신 Supabase(Postgres DB + Auth를 제공하는 BaaS)를 사용하기로 결정 — "복잡한 시스템은 구축하지 않겠다"는 원래 방향과 절충.

<br/>

### 인증
기기 간 체크 상태 동기화를 위해 사용자 식별이 필요. 공유 코드/링크 방식(로그인 없이 고유 코드로 데이터 조회)도 후보였으나 보안이 약해서 제외하고, Supabase Auth의 이메일 매직링크 로그인으로 결정 (비밀번호 관리 불필요, 여러 기기에서 안전하게 로그인 가능).

<br/>

### 콘텐츠 범위
영화만 포함할지, 드라마까지 포함할지 논의 → **MCU 극장판 영화 + 디즈니+ 드라마 시리즈** 모두 포함하기로 결정.

<br/>

### 스타일링
처음에는 Tailwind 등 추가 빌드 설정 없이 일반 CSS로 단순하게 유지하기로 결정했으나, UI 작업이 늘어날 걸 고려해 이후 Tailwind CSS(`@tailwindcss/vite`)로 전환함 (이슈 [#1](https://github.com/daaoooy/mcu-watch-list/issues/1)). 기존 CSS 커스텀 프로퍼티(`--accent`, `--bg` 등)는 유지하고, 레이아웃/스페이싱은 Tailwind 유틸리티 클래스로 작성.

<br/>

### 폰트
SUIT 가변 폰트를 사용하기로 결정 (이슈 [#3](https://github.com/daaoooy/mcu-watch-list/issues/3)). `public/fonts/SUIT-Variable.woff2` 파일을 두고 `src/index.css`에 `@font-face`로 선언, 기존 `--sans`/`--heading` 변수 맨 앞에 추가해서 시스템 폰트보다 우선 적용되도록 함.

<br/>

### 패키지 매니저
npm 대신 pnpm 사용하기로 결정. 기존 npm으로 생성했던 `package-lock.json`/`node_modules`를 제거하고 `pnpm install`로 재설치, lockfile을 `pnpm-lock.yaml`로 전환함.

<br/><br/>

## 승인된 구현 계획

### 레포 구조 (계획)

처음에는 `components/`, `hooks/`, `lib/`로 나누는 타입 기반(type-based) 구조로 계획했으나, 도메인이 이미 auth/checklist 2개로 명확히 나뉘어 있고 현업에서 중소~중대형 React 프로젝트에 널리 쓰이는 관례(feature-based / feature-sliced)를 따르는 게 나중에 리팩토링할 필요 없이 자연스럽게 확장된다고 판단해 기능 기반(feature-based) 구조로 변경.

```
mcu-watch-list/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── features/
│   │   ├── auth/
│   │   │   └── components/Login.tsx        # 이메일 매직링크 로그인 폼
│   │   └── checklist/
│   │       ├── components/
│   │       │   ├── ChecklistGroup.tsx      # Phase/Saga 별 그룹 렌더링
│   │       │   ├── ChecklistItem.tsx       # 개별 영화/드라마 체크박스 행
│   │       │   └── ProgressBar.tsx         # 전체 진행률
│   │       ├── hooks/useChecklist.ts       # titles + user_checks 조회/업데이트 로직
│   │       └── types.ts
│   └── lib/supabaseClient.ts               # 여러 feature가 공유하는 Supabase client 초기화
├── supabase/schema.sql             # 테이블 + RLS 정책 + seed data
├── .env.example
└── README.md
```

여러 feature가 공유하는 코드만 최상위 `lib/`(및 필요 시 `components/`, `hooks/`)에 두고, 도메인 전용 코드는 해당 `features/{도메인}/` 아래에 둔다.

<br/>

### DB 스키마 (계획)
초기 계획은 `titles` + `user_checks` 단순 2테이블이었으나, 에피소드 단위 체크·재시청 기록·평가/코멘트·시청 순서 안내 등 요구사항이 늘어나며 테이블 구조가 구체화됨. 최신 스키마는 [database-schema.md](./database-schema.md) 참고 (이 섹션은 더 이상 최신 상태 아님).

<br/>

### 프론트엔드 동작 (계획)
1. 미로그인: 이메일 매직링크 로그인 화면
2. 로그인 후: titles + 내 user_checks 조회 → Phase별 그룹 렌더링, 체크박스로 토글
3. 체크 시 user_checks에 upsert
4. 전체 진행률 프로그레스바, 로그아웃 버튼

<br/>

### 배포 (사용자가 직접 해야 하는 부분)
- Supabase 프로젝트 생성(supabase.com)은 사용자가 직접 해야 함 — 생성 후 Project URL/anon key를 `.env`에 입력, `supabase/schema.sql`을 SQL Editor에서 실행
- 프론트엔드는 Vercel로 배포하기로 결정 (이슈 [#5](https://github.com/daaoooy/mcu-watch-list/issues/5)). GitHub 레포와 Vercel 프로젝트 연결은 계정 인증이 필요해 사용자가 직접 진행 — 상세는 [deployment.md](./deployment.md) 참고

<br/><br/>

## 현재 진행 상황

- `npm create vite@latest . -- --template react-ts`로 스캐폴드 생성 완료 (아직 기능 코드 없이 기본 템플릿 그대로)
- `@supabase/supabase-js` 설치 완료
- 사용자가 직접 GitHub 연동 진행 (로컬 git repo 초기화 및 첫 커밋 완료 상태 확인됨)
- 패키지 매니저를 npm → pnpm으로 전환 완료 (`pnpm-lock.yaml` 생성, `package-lock.json`/기존 `node_modules` 제거)
- TMDB API로 MCU 영화/디즈니+ 드라마 목록 수집하는 로컬 스크립트 작성 완료. 결과 확인용 임시 미리보기 화면도 추가. 상세는 [tmdb-integration.md](./tmdb-integration.md) 참고 (이슈 [#9](https://github.com/daaoooy/mcu-watch-list/issues/9))
- Supabase 저장을 위한 DB 스키마 설계 완료 (테이블 구조, 재시청 로그, 개봉순/내용순, 부가 기능 등) — [database-schema.md](./database-schema.md) 참고
- 위 스키마 요구사항에 맞춰 TMDB 수집 스크립트를 시즌/에피소드·상세 메타데이터·한국어/영어 병행 수집까지 확장 (영화 44개, 드라마 19개·에피소드 167개). 미리보기 화면에 언어 토글 추가. 상세는 [tmdb-integration.md](./tmdb-integration.md) 참고 (이슈 [#13](https://github.com/daaoooy/mcu-watch-list/issues/13), 진행 중 — 브랜치 `feature/13-tmdb-episode-metadata`)
- Supabase 프로젝트 생성, `supabase/schema.sql`/`supabase/seed.sql` 작성 및 적용, `src/lib/supabaseClient.ts` 연동까지 완료 (이슈 [#14](https://github.com/daaoooy/mcu-watch-list/issues/14)). `titles` 63개·`episodes` 167개 삽입 확인
- 로그인/체크리스트 UI 등 실제 기능 코드는 **아직 작성 전** — 다음 작업은 새 이슈로 로그인 기능부터 진행 예정
- 이번 세션에서 `CLAUDE.md`와 문서 작업 컨벤션(`src/docs/` + 템플릿)을 확정하고 이 문서를 최초 작성함

<br/><br/>

## 협업 컨벤션

### 커밋 컨벤션
작업 단위별로 개별 커밋 + 깃모지/태그/제목/본문 구조(예: `✨ feat: 로그인 기능 구현`)로 결정. 상세 규칙과 태그별 깃모지 매핑은 `CLAUDE.md`의 "커밋 컨벤션" 섹션에 정리되어 있으므로 이 문서에서는 결정 사실만 기록.

<br/>

### 브랜치 · 이슈 · PR
`main` + 기능 브랜치(`{태그}/{이슈번호}-{핵심키워드}`) 구조로 결정하고, 작업은 이슈 생성 → 브랜치 → 커밋 → PR → 셀프 머지 흐름을 따르기로 함. 논의 과정과 상세 흐름은 [git-workflow.md](./git-workflow.md)에, 실행 규칙은 `CLAUDE.md`의 "브랜치 · 이슈 · PR 워크플로우" 섹션에 정리.

<br/>

### UI: 이모지 지양, 아이콘 사용
화면에 상태/장식 목적으로 이모지를 쓰지 않고 아이콘을 사용하기로 결정. 아이콘 라이브러리는 인라인 SVG를 직접 그리는 대신 `lucide-react`를 설치해서 사용하기로 함 (가볍고 Tailwind 등 추가 설정 없이 바로 쓸 수 있음). 상세 규칙은 `CLAUDE.md`의 "UI 컨벤션" 섹션에 정리.

<br/>

### 웹사이트 이름 및 파비콘
공개 배포를 앞두고 서비스명에서 "Marvel"을 빼야 하는지 논의함 — 처음엔 상표 문제를 우려해 빼는 방향으로 제안했으나, 마블 전용 앱인 만큼 이름에서 대상 프랜차이즈를 지칭하는 건 정상적인 서술적 사용(nominative fair use)이라 빼지 않기로 정정 (상세는 [copyright-and-content-sourcing.md](./copyright-and-content-sourcing.md) 참고). 브라우저 탭 타이틀은 최종적으로 `MCU Watch List`(영문)로 결정 (이슈 [#7](https://github.com/daaoooy/mcu-watch-list/issues/7)).

파비콘은 마블 로고/방패/스타처럼 마블 IP를 연상시키는 형태 대신, 앱의 기능(체크리스트)을 상징하는 체크마크 아이콘으로 제작. 색상은 사용자 요청으로 마블 레드 계열(`#ed1d24`)을 사용 — 특정 색상 자체는 상표 보호 대상이 아니라 문제없음.

<br/><br/>

## 미결정 / 논의 예정

- 전체 컴포넌트 라이브러리(폼/버튼/체크박스 등 UI 키트) 도입 여부 및 종류 (예: Radix, Mantine, MUI 등) — 아이콘 라이브러리(`lucide-react`)와는 별개로 아직 리서치/결정 전
- TMDB API 연동 (영화/드라마 메타데이터·포스터), 비공식 고지 문구 UI 반영 — 저작권/상표 검토 결과에 따른 후속 작업. 상세는 [copyright-and-content-sourcing.md](./copyright-and-content-sourcing.md) 참고

<br/><br/>

## 수정 히스토리

- 2026-08-02 23:20 — 이슈 #14(Supabase 스키마 적용, supabaseClient.ts) 완료 반영. 다음은 로그인 기능을 새 이슈로 진행 예정
- 2026-08-02 23:05 — 현재 진행 상황을 DB 스키마 설계 완료, TMDB 수집 스크립트 확장(이슈 #13, 진행 중), Supabase 프로젝트 생성 및 연동 이슈 분리(#14, 시작 전) 기준으로 갱신
- 2026-08-02 22:35 — DB 스키마 논의가 구체화되어 [database-schema.md](./database-schema.md)로 분리 정리됨에 따라, 이 문서의 "DB 스키마 (계획)" 섹션을 새 문서로 안내하도록 정리
- 2026-08-01 15:30 — TMDB API 연동(영화/드라마 목록 수집 스크립트, 임시 미리보기 화면) 진행 상황 반영, 관련 문서로 [tmdb-integration.md](./tmdb-integration.md) 추가 (이슈 #9)
- 2026-07-31 19:00 — 레포/폴더 이름을 marvel-checklist에서 mcu-watch-list로 변경함에 따라 문서 내 폴더 구조 다이어그램 경로와 과거 이슈 링크 URL 갱신
- 2026-07-31 18:45 — 웹사이트 타이틀을 "MCU Watch List"로, 파비콘을 체크마크(마블 레드) 아이콘으로 결정 및 적용 (이슈 #7, 브랜치 `style/7-title-favicon`)
- 2026-07-31 18:35 — Vercel 배포 작업 시작 (이슈 #5, 브랜치 `chore/5-vercel-deploy`). 배포 방식과 계정 연결 절차를 [deployment.md](./deployment.md)로 정리
- 2026-07-31 18:25 — Vercel 공개 배포(다른 사람도 사용, 비수익화) 계획 명시. 이에 따른 저작권/상표 검토와 TMDB API 사용 결정을 [copyright-and-content-sourcing.md](./copyright-and-content-sourcing.md)로 정리
- 2026-07-31 18:10 — SUIT 가변 폰트 적용 (이슈 #3, 브랜치 `style/3-suit-font`). `public/fonts/SUIT-Variable.woff2` 추가, `@font-face` 선언 후 `--sans`/`--heading`에 최우선 적용
- 2026-07-31 18:00 — 스타일링 방침을 "일반 CSS만"에서 Tailwind CSS(`@tailwindcss/vite`) 도입으로 전환 (이슈 #1, 브랜치 `chore/1-tailwind-setup`). 기존 CSS 커스텀 프로퍼티는 유지, 레이아웃은 유틸리티 클래스로 작성
- 2026-07-31 17:30 — accent 색상을 임의로 마블 레드로 바꿨던 것을 사용자 요청으로 원래 Vite 기본 보라색(`#aa3bff` 등)으로 되돌림. 색상 결정은 사용자가 직접 하기로 함 — 임의로 디자인 값을 바꾸지 않을 것
- 2026-07-31 17:25 — Vite 기본 템플릿에 남아있던 데스크탑 고정 너비(`#root` 1126px + 테두리)를 제거해 전체 너비를 쓰도록 변경. "구현 중" 플레이스홀더 화면은 아이콘/뱃지 없이 제목 + 텍스트만 남기는 미니멀한 형태로 확정
- 2026-07-31 17:15 — UI에서 이모지 대신 아이콘 사용하기로 결정, 아이콘 라이브러리로 `lucide-react` 채택. 기본 Vite 데모 화면/이미지/파비콘 삭제하고 "구현 중" 플레이스홀더 화면으로 교체
- 2026-07-31 17:05 — 레포 구조를 타입 기반에서 기능 기반(feature-based)으로 변경, `CLAUDE.md`에도 반영
- 2026-07-31 16:55 — 브랜치 전략(main + 기능 브랜치) 및 이슈/PR 워크플로우 결정, `CLAUDE.md`에 반영하고 상세 논의는 별도 문서 [git-workflow.md](./git-workflow.md)로 분리
- 2026-07-31 16:40 — 커밋 컨벤션(개별 커밋 + 깃모지/태그/제목/본문) 결정, `CLAUDE.md`에 반영하고 이 문서에 요약 추가
- 2026-07-31 16:35 — pnpm 전환, 문서 파일명에서 날짜 프리픽스 제거(`project-kickoff.md`), 컴포넌트 라이브러리 논의 예정 항목 추가
- 2026-07-31 16:25 — 새 문서 서식 규칙(제목 레벨, 구분선, 이모티콘 금지, 수정 히스토리 최신순) 확정에 맞춰 하위 섹션 구분자(`<br/>`) 반영
- 2026-07-31 16:15 — 문서 최초 작성, 프로젝트 킥오프부터 현재까지의 논의/결정/진행 상황 정리
