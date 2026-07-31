# 배포 (Vercel)

> ### 문서 개요
> - 작성 시작: 2026-07-31 18:35
> - 최종 업데이트: 2026-07-31 19:00
> - 핵심 내용 한줄 요약: Vercel 배포 방식과 레포 설정, 계정 연결은 사용자가 직접 진행해야 하는 이유 정리
> - 관련 문서: [project-kickoff.md](./project-kickoff.md)

<br/><br/>

## 배포 방식

Vite로 빌드되는 정적 SPA라 Vercel의 Vite 프레임워크 프리셋을 그대로 사용한다.

- Build Command: `pnpm build` (Vercel이 `pnpm-lock.yaml`을 보고 pnpm을 자동으로 사용함)
- Output Directory: `dist`
- 클라이언트 사이드 라우팅이 아직 없어서(단일 화면) `vercel.json` rewrites 설정은 필요 없음. 나중에 라우터가 추가되면 그때 SPA fallback 설정 추가 검토

<br/><br/>

## 계정 연결은 직접 진행

GitHub 레포와 Vercel 프로젝트를 연결하는 것(Vercel 대시보드에서 "Import Git Repository")은 사용자의 Vercel 계정 인증(OAuth 로그인)이 필요한 작업이라 Claude가 대신 할 수 없다. Vercel CLI(`vercel login`)도 동일하게 인터랙티브 로그인이 필요함.

절차:
1. https://vercel.com 에서 GitHub 계정으로 로그인
2. "Add New… → Project"에서 `daaoooy/mcu-watch-list` 레포 선택
3. 프레임워크 프리셋(Vite)과 빌드 설정은 자동 감지되므로 기본값 그대로 진행
4. Supabase 연동 전까지는 환경 변수 설정 필요 없음 (연동 시 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 Vercel 프로젝트 설정에 추가해야 함 — 별도 이슈에서 진행)

<br/><br/>

## 레포 쪽에서 준비한 것

- `.gitignore`에 `.vercel` 추가 (Vercel CLI로 로컬에서 프로젝트를 링크할 경우 생성되는 설정 폴더, 커밋 대상 아님)

<br/><br/>

## 수정 히스토리

- 2026-07-31 19:00 — 레포 이름을 marvel-checklist에서 mcu-watch-list로 변경함에 따라 Vercel Import 절차의 레포 경로 갱신
- 2026-07-31 18:35 — 문서 최초 작성. Vercel 배포 방식, 계정 연결 절차, 레포 준비 사항 정리
