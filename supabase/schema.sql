-- lumdot (لومدوت) Supabase PostgreSQL + pgvector Schema
-- Enables semantic deduplication (>85% similarity in last 48h),
-- multilingual JSONB content (en, ar, fr, hi), and MENA AI events.

create extension if not exists vector;
create extension if not exists pgcrypto;

-- ============================================================
-- 1. ARTICLES TABLE
-- ============================================================
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  source_url text unique not null,
  source_name text not null,
  image_url text,
  region text not null check (region in ('Middle East', 'Global')),
  category text not null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  -- Multilingual JSONB payload keyed by: en, ar, fr, hi
  -- Each language object contains:
  --   headline: string
  --   brief_p1: string
  --   brief_p2: string
  --   more: { technical: string, business: string, mena_impact: string }
  translations jsonb not null,
  -- 768-dim embedding from Google text-embedding-004
  embedding vector(768) not null
);

create index if not exists idx_articles_published_at
  on public.articles (published_at desc);

create index if not exists idx_articles_created_at
  on public.articles (created_at desc);

create index if not exists idx_articles_region
  on public.articles (region);

create index if not exists idx_articles_embedding_ivfflat
  on public.articles using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- ============================================================
-- 2. SEMANTIC DEDUPLICATION RPC (>85% similarity in last 48h)
-- ============================================================
create or replace function public.match_recent_articles(
  query_embedding vector(768),
  similarity_threshold float default 0.85,
  lookback_hours int default 48,
  match_count int default 5
)
returns table (
  id uuid,
  source_url text,
  similarity float,
  created_at timestamptz
)
language sql
stable
as $$
  select
    a.id,
    a.source_url,
    1 - (a.embedding <=> query_embedding) as similarity,
    a.created_at
  from public.articles a
  where a.created_at >= now() - make_interval(hours => lookback_hours)
    and 1 - (a.embedding <=> query_embedding) > similarity_threshold
  order by a.embedding <=> query_embedding asc
  limit match_count;
$$;

-- ============================================================
-- 3. REGIONAL AI EVENTS TABLE
-- ============================================================
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_ar text,
  city text not null,
  country text not null,
  venue text,
  start_date date not null,
  end_date date,
  category text not null default 'AI Summit',
  registration_url text,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_events_start_date
  on public.events (start_date asc);

-- ============================================================
-- 4. ROW LEVEL SECURITY (Public Read, Service-Role Write)
-- ============================================================
alter table public.articles enable row level security;
alter table public.events enable row level security;

drop policy if exists "Public read articles" on public.articles;
create policy "Public read articles"
  on public.articles for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read events" on public.events;
create policy "Public read events"
  on public.events for select
  to anon, authenticated
  using (true);

grant usage on schema public to anon, authenticated, service_role;
grant select on public.articles, public.events to anon, authenticated;
grant all on public.articles, public.events to service_role;
grant execute on function public.match_recent_articles(vector, float, int, int) to anon, authenticated, service_role;
