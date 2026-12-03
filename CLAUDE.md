# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

<br/><br/>

## Project overview

마블 체크리스트: MCU 극장판 영화 + 디즈니+ 드라마 시리즈의 시청 여부를 체크할 수 있는 단일 레포 웹사이트. 복잡한 백엔드 없이 BaaS(Supabase)로 인증과 데이터 저장을 처리한다. 사이드 프로젝트이므로 과설계를 피하고 단순하게 유지한다. Vercel로 배포해 본인 외 다른 사람들도 사용할 수 있게 공개할 계획이며, 수익화 목적은 없다 — 저작권/상표 관련 검토는 `src/docs/copyright-and-content-sourcing.md` 참고.

**핵심 기능** (상세 근거는 `src/docs/database-schema.md` 참고)
- 영화 + 드라마(에피소드 단위) 시청 체크
- 재시청 기록 — 몇 번 봤는지, 시청할 때마다 평점/코멘트(선택) 남기기
- 진행률 표시, 페이즈별 그룹핑, 필터(안 본 것만/영화만/드라마만)
- 개봉순/내용순 정렬 + "다음 볼 작품" 추천
- 한국어/영어 언어 전환

**확정된 기술 스택**
- 프론트엔드: React + Vite + TypeScript
- 백엔드: Supabase (Postgres DB + Auth), 별도 서버 코드 없음
- 인증: Supabase Auth. 기본은 이름 + 생년월일(8자리)만으로 로그인 (`src/features/auth/components/Login.tsx`, `src/features/auth/lib/syntheticCredentials.ts`) — 둘을 합쳐 SHA-256으로 해시한 값으로 실제 발송되지 않는 가짜 이메일/비밀번호를 결정론적으로 만들어 Supabase의 이메일/비밀번호 인증을 그대로 사용, 이메일 발송이 없어 도메인/SMTP 설정과 무관하게 바로 동작. 별도 비밀번호를 안 만들어도 돼서 더 단순하지만, 이름+생년월일이 같은 두 사람은 구분 안 되고 비밀번호 공간이 좁다는 보안 트레이드오프를 감수한 선택(이전엔 아이디+비밀번호+이름 방식이었음). 매직링크(이메일 링크 클릭 시 자동 로그인)를 보조 로그인 수단으로 병행 지원 — 단, 로그인 시도 기기와 메일 확인 기기가 다르면 시도한 기기는 로그인되지 않는 한계가 있음(감수하고 유지). OTP 코드 직접 입력 방식은 Custom SMTP+도메인 인증이 필요해 제외. 카카오 로그인도 시도했으나 원인 미확인 `KOE205` 에러가 계속 발생해 보류 (동의항목 설정 문제는 아닌 것으로 확인됨) (상세 경위는 `src/docs/authentication.md` 참고)
- 콘텐츠 범위: MCU 극장판 영화 + 디즈니+ 드라마 시리즈
- 스타일링: Tailwind CSS (`@tailwindcss/vite` 플러그인 사용, CSS-first 설정 — `src/index.css`에 `@import "tailwindcss";`). 기존 CSS 커스텀 프로퍼티(`--accent`, `--bg` 등)는 그대로 유지하고 레이아웃/스페이싱은 Tailwind 유틸리티 클래스로 작성한다.
- 폰트: SUIT (가변 폰트, `public/fonts/SUIT-Variable.woff2`). `src/index.css`에 `@font-face` 선언, `--sans`/`--heading` 변수에 최우선으로 지정

계획된 아키텍처 상세(테이블 스키마, 컴포넌트 구조, 폴더 구조)는 `src/docs/`의 관련 문서를 참고할 것 — 이 파일에서는 요약만 유지한다.

<br/><br/>

## 코드 구조

기능 기반(feature-based) 폴더 구조를 사용한다. `src/features/{도메인}/` 아래에 해당 도메인 전용 `components/`, `hooks/`, `types.ts` 등을 두고, 여러 feature가 공유하는 코드(예: Supabase client)만 최상위 `src/lib/`에 둔다. 새 도메인(feature)이 생기면 타입 기반 폴더(`components/`, `hooks/` 등 최상위)에 흩어놓지 않고 `src/features/` 아래 새 폴더로 추가한다.

다른 파일을 import할 때는 `../../../lib/...` 같은 상대경로 대신 `@/` 절대경로 별칭을 사용한다 (예: `@/lib/tmdb`, `@/features/checklist/...`). `@`는 `src/`를 가리키도록 `vite.config.ts`(`resolve.alias`)와 `tsconfig.app.json`(`paths`)에 설정되어 있다.

<br/><br/>

## UI 컨벤션

화면에 이모지를 기본으로 쓰지 않는다. 상태/액션 표시가 필요하면 이모지 대신 아이콘을 사용한다. 아이콘 라이브러리는 `lucide-react`를 사용한다.

<br/><br/>

## Commands

```
pnpm dev              # 개발 서버 실행
pnpm build            # tsc -b && vite build
pnpm lint             # oxlint
pnpm preview          # 빌드 결과 미리보기
pnpm tmdb:fetch       # TMDB에서 영화/드라마/에피소드 목록 재수집 → public/tmdb-titles.json, public/tmdb-episodes.json
pnpm db:generate-seed # 위 JSON을 supabase/seed.sql(INSERT문)로 재생성
```

패키지 매니저는 pnpm을 사용한다 (npm/yarn 사용 금지, lockfile은 `pnpm-lock.yaml`만 유지).

테스트 러너는 아직 설정되어 있지 않음.

<br/><br/>

## Repo 상태 관련 참고

Supabase 프로젝트(DB, Auth)는 사용자가 직접 supabase.com에서 생성하고 URL/anon key를 `.env`에 넣어야 한다 — Claude가 대신 생성할 수 없다.

`supabase/schema.sql`, `supabase/seed.sql`은 자동 배포되지 않는다. 두 파일을 고치면 사용자가 Supabase 대시보드 SQL Editor에서 직접 실행해야 실제 DB에 반영된다 (순서: schema.sql 먼저, 그다음 seed.sql).

<br/><br/>

## 커밋 컨벤션

작업 단위별로 나누어 개별 커밋한다. 서로 관련 없는 변경(예: 기능 구현 + 문서 정리)을 한 커밋에 묶지 않는다.

커밋 메시지 형식: `{깃모지} ({이슈번호}) {태그}: {제목}` 다음 빈 줄, 본문은 `- ` bullet로 상세 내용 기재.

```
✨ (#12) feat: 로그인 기능 구현

- Supabase Auth 이메일 매직링크 로그인 폼 추가
- 로그인 상태에 따라 체크리스트/로그인 화면 분기
```

**태그별 깃모지**
| 깃모지 | 태그 | 용도 |
| --- | --- | --- |
| ✨ | feat | 새로운 기능 추가 |
| 🐛 | fix | 버그 수정 |
| ♻️ | refactor | 동작 변화 없는 리팩토링 |
| 💄 | style | UI/스타일 변경 |
| 📝 | docs | 문서 추가/수정 (`src/docs/`, `CLAUDE.md`, `README.md` 등) |
| ✅ | test | 테스트 추가/수정 |
| 🔧 | chore | 설정, 의존성, 빌드 관련 변경 |
| ⚡️ | perf | 성능 개선 |
| 🔥 | remove | 코드/파일 삭제 |

<br/><br/>

## 브랜치 · 이슈 · PR 워크플로우

`main`만 사용한다 (`develop` 없음 — 1인 프로젝트에서는 오버헤드만 늘어서 제외). 작업은 다음 흐름을 따른다.

1. 작업 시작 전 GitHub 이슈 생성 (무엇을, 왜 하는지 기록)
2. 이슈 번호 기반으로 `main`에서 기능 브랜치 생성: `{태그}/{이슈번호}-{핵심키워드}` (예: `feature/12-login`, `refactor/18-checklist-hook`). 태그는 위 커밋 컨벤션의 태그(`feature`, `fix`, `refactor`, `docs`, `chore`, `test`, `style`, `perf`, `remove`)를 그대로 쓰되, `feat` 커밋 태그에 대응하는 브랜치 접두사만 `feature`로 표기한다.
3. 작업 단위별로 커밋 컨벤션에 맞춰 개별 커밋
4. 작업 완료 후 `main`으로 PR 생성 → 셀프 리뷰 후 머지
5. 이슈/PR은 `.github/ISSUE_TEMPLATE.md`, `.github/PULL_REQUEST_TEMPLATE.md`의 최소 템플릿(무엇을/왜, 요약/관련 이슈/셀프 체크)을 사용한다. 리뷰어 지정 등 그 이상의 정형화는 사용하지 않는다 (1인 프로젝트라 최소 흐름만 유지)
6. 이슈/PR 제목은 커밋 메시지와 동일한 `{깃모지} {태그}: 제목` 형식으로 생성 시 직접 입력한다 (예: `✨ feat: 로그인 기능 구현`). 태그 기본값을 미리 채워주는 frontmatter(`.github/ISSUE_TEMPLATE/` 폴더 방식)는 태그별로 템플릿을 나눠야 해서 도입하지 않음
7. 이슈/PR에는 아래 라벨 체계를 사용한다 (그룹당 필요한 것만 선택 부착, 라벨 이름은 "이모지 + 영어 이름" 형식).

**우선순위**
| 라벨 | 용도 |
| --- | --- |
| `priority: 🔴🔴🔴` | 즉시 처리해야 하는 중요 작업 |
| `priority: 🟡🟡🟡` | 중요하지만 긴급하지 않은 작업 |
| `priority: 🟢🟢🟢` | 급하지 않은 작업 |

**작업 유형**
| 라벨 | 용도 |
| --- | --- |
| `♻️ refactor` | 리팩터링 작업 |
| `⚙️ chore` | 설정 및 기타 |
| `⚡ performance` | 성능 개선 |
| `✨ feature` | 새로운 기능 추가 |
| `🐛 bug` | 버그 발생 |
| `📝 documentation` | 문서 작업 |
| `🔧 enhancement` | 기능 개선 |
| `🚀 deployment` | 배포 |
| `🚨 hotfix` | 급하게 고쳐야 하는 것 |

**영역**
| 라벨 | 용도 |
| --- | --- |
| `🖥️ FE` | 프론트엔드 관련 |
| `🔌 BE` | 백엔드 관련 |
| `🗃️ DB` | DB 스키마·마이그레이션 |
| `📱 responsive` | 반응형 관련 작업 |
| `🎨 UI/UX` | UI/UX 업데이트 |
| `🤖 AI` | AI 관련 기능 |

**상태/논의**
| 라벨 | 용도 |
| --- | --- |
| `❓ question` | 질문 혹은 제안 |
| `💬 Request For Comments` | 기술적 제안이나 설계에 대해 의견을 구함 |
| `💭 thinking` | 기술 결정 고민, 구현 방향 논의 |
| `🚫 Blocked` | 외부 요인이나 의존성으로 인해 현재 작업을 진행할 수 없는 상태 |
| `🤚 help wanted` | 도움 필요 |

**AI 어시스턴트**
| 라벨 | 용도 |
| --- | --- |
| `⚪ Claude` | Claude와 함께한 작업 |
| `⚪ Codex` | Codex와 함께한 작업 |
| `⚫ Gemini` | Gemini와 함께한 작업 |

<br/><br/>

## 문서 작업 컨벤션 (중요)

이 레포에서 논의/구상하는 모든 내용은 `src/docs/` 아래 마크다운 문서로 정리한다. 새 주제를 논의했거나 사용자가 "문서로 정리해줘"라고 요청하면, 지금까지의 논의·결정 사항을 아래 템플릿에 맞춰 `src/docs/`에 작성(또는 기존 문서 업데이트)한다.

**`project-kickoff.md`에 다 몰아넣지 말 것.** 이 문서는 한 번 정해지면 잘 안 바뀌는 최초 결정(기술 스택, 폴더 구조, 협업 컨벤션 등)과, 기능별 진행 상황을 한두 줄 + 링크로 보여주는 대시보드 역할만 한다. 왔다갔다 결정이 바뀌거나, 디버깅하다 여러 시도 끝에 정착하는 등 논의가 길어질 걸로 보이는 주제(예: TMDB 연동, DB 스키마, 인증 방식)는 처음부터 주제 이름의 별도 문서(`src/docs/{주제}.md`)로 시작하고, `project-kickoff.md`에는 한 줄 요약 + 링크만 남긴다. 이미 킥오프 문서에 섞여 있다가 나중에 분량이 커진 게 발견되면 그때라도 분리한다 (DB 스키마 → `database-schema.md`, 인증 → `authentication.md` 분리가 실제 사례).

```
# 문서 제목

> ### 문서 개요
> - 작성 시작: YYYY-MM-DD HH:mm
> - 최종 업데이트: YYYY-MM-DD HH:mm
> - 핵심 내용 한줄 요약: ...
> - 관련 문서: [파일명](상대경로) (없으면 생략)

<br/><br/>

## 섹션 제목

내용...

<br/>

### 하위 섹션

내용...

<br/><br/>

## 다음 섹션 제목

내용...

<br/><br/>

## 수정 히스토리

- YYYY-MM-DD HH:mm — 변경 내용 요약 (최신 항목이 위로 오도록 최신순 정렬)
```

<br/><br/>

**파일명 규칙**
- 날짜 프리픽스 없이 주제 기반 kebab-case로 짓는다 (예: `project-kickoff.md`). 문서 개요에 이미 작성/업데이트 시각이 있으므로 파일명에 날짜를 중복하지 않는다.

<br/><br/>

**서식 규칙**
- 제목 레벨은 `#`(최상위 제목) → `##` → `###` → `####` 순서로, 단계를 건너뛰지 않는다.
- `##` 섹션 간 구분은 `---` 대신 `<br/><br/>`(2개)로 통일한다.
- `###` 이하 하위 섹션 간 구분은 `<br/>`(1개)로 통일한다.
- 섹션 제목에는 이모티콘을 쓰지 않는다. 이모티콘은 본문 내 강조 목적일 때만 예외적으로 허용한다.
- 문서 맨 마지막에는 항상 `## 수정 히스토리` 섹션을 두고, 수정할 때마다 `- YYYY-MM-DD HH:mm — 변경 내용 요약` 형식으로 항목을 추가한다. 최신 항목이 맨 위로 오도록 쌓는다(최신순).
- 문서를 수정할 때는 상단 개요의 "최종 업데이트"도 함께 갱신한다.
- 문서 간 연관성은 "관련 문서" 필드에 상대경로 링크로 표시한다.
