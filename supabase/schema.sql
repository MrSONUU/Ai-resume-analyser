create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  full_name text not null,
  email text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Untitled Resume',
  resume_text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_descriptions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Target Role',
  description_text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.analysis_reports (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  job_description_id uuid references public.job_descriptions(id) on delete set null,
  ats_score integer not null,
  match_score integer not null,
  verdict_label text not null,
  readiness text not null,
  found_keywords jsonb not null default '[]'::jsonb,
  missing_keywords jsonb not null default '[]'::jsonb,
  strengths jsonb not null default '[]'::jsonb,
  weak_areas jsonb not null default '[]'::jsonb,
  improvements jsonb not null default '[]'::jsonb,
  section_feedback jsonb not null default '[]'::jsonb,
  grammar_checks jsonb not null default '[]'::jsonb,
  role_fit jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists resumes_profile_id_idx on public.resumes(profile_id);
create index if not exists job_descriptions_profile_id_idx on public.job_descriptions(profile_id);
create index if not exists analysis_reports_profile_id_idx on public.analysis_reports(profile_id);
