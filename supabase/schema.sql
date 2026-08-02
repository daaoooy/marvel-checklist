-- MCU Watch List — 테이블 구조 + RLS 정책
-- 설계 배경/결정 사항은 src/docs/database-schema.md 참고.
-- seed 데이터(titles/episodes)는 이 파일이 아니라 supabase/seed.sql에 있음 (scripts/generate-seed-sql.mjs로 생성).
-- 실행: Supabase 대시보드 → SQL Editor에서 이 파일 전체를 붙여넣고 실행.

create extension if not exists pgcrypto;

-- ============================================================
-- titles: 영화 + 드라마 시리즈 상위 목록 (TMDB seed data)
-- ============================================================
create table public.titles (
  id uuid primary key default gen_random_uuid(),
  tmdb_id integer not null unique,
  type text not null check (type in ('movie', 'series')),
  name_ko text,
  name_en text not null,
  overview_ko text,
  overview_en text,
  release_date date not null,
  poster_path text,
  backdrop_path text,
  runtime integer,
  status text,
  -- MCU Phase, 인유니버스 타임라인 순서. TMDB에 없는 데이터라 직접 큐레이션해서 채움.
  phase integer,
  timeline_order integer
);

alter table public.titles enable row level security;

create policy "titles are publicly readable"
  on public.titles for select
  using (true);

-- ============================================================
-- episodes: type = 'series'인 title에 속한 에피소드
-- ============================================================
create table public.episodes (
  id uuid primary key default gen_random_uuid(),
  title_id uuid not null references public.titles (id) on delete cascade,
  tmdb_episode_id integer not null unique,
  season_number integer not null,
  episode_number integer not null,
  name_ko text,
  name_en text not null,
  overview_ko text,
  overview_en text,
  air_date date,
  still_path text,
  runtime integer
);

alter table public.episodes enable row level security;

create policy "episodes are publicly readable"
  on public.episodes for select
  using (true);

-- ============================================================
-- movie_watch_status / episode_watch_status: 체크박스 on/off 상태
-- 시청 이력(로그)과 완전히 분리 — 체크 해제해도 로그에는 영향 없음.
-- ============================================================
create table public.movie_watch_status (
  user_id uuid not null references auth.users (id) on delete cascade,
  title_id uuid not null references public.titles (id) on delete cascade,
  watched boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, title_id)
);

alter table public.movie_watch_status enable row level security;

create policy "users manage own movie watch status"
  on public.movie_watch_status for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table public.episode_watch_status (
  user_id uuid not null references auth.users (id) on delete cascade,
  episode_id uuid not null references public.episodes (id) on delete cascade,
  watched boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, episode_id)
);

alter table public.episode_watch_status enable row level security;

create policy "users manage own episode watch status"
  on public.episode_watch_status for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- movie_watch_log / episode_watch_log: 시청 이력 로그 (append-only에 가까움)
-- 체크박스를 처음 켤 때, "다시 봤어요" 버튼을 누를 때만 새 row 생성.
-- rating/comment는 시청 시점마다 선택적으로 남길 수 있음 (필수 아님).
-- ============================================================
create table public.movie_watch_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title_id uuid not null references public.titles (id) on delete cascade,
  watched_at timestamptz not null default now(),
  rating smallint,
  comment text
);

alter table public.movie_watch_log enable row level security;

create policy "users manage own movie watch log"
  on public.movie_watch_log for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table public.episode_watch_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  episode_id uuid not null references public.episodes (id) on delete cascade,
  watched_at timestamptz not null default now(),
  rating smallint,
  comment text
);

alter table public.episode_watch_log enable row level security;

create policy "users manage own episode watch log"
  on public.episode_watch_log for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
