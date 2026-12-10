-- Next Borno — initial cloud schema.
--
-- Scope: the user account profile plus OPT-IN sync of career data.
-- Local-first data (dictation history, chat, snippets) stays in the desktop SQLite database.
-- AI provider API keys are NEVER stored here; they live in the OS credential store.
--
-- Every table is owner-only through row-level security.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (one per auth user)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  preferred_name text,
  location text,
  professional_summary text,
  current_designation text,
  company text,
  linkedin_url text,
  portfolio_url text,
  preferred_language text not null default 'en'
    check (preferred_language in ('en', 'bn', 'banglish', 'hi', 'ar')),
  preferred_tone text,
  sync_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Create the profile row automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Profile skills
-- ---------------------------------------------------------------------------
create table public.profile_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  skill_name text not null,
  category text,
  proficiency text,
  years_of_experience numeric(4, 1) check (years_of_experience >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, skill_name)
);

-- ---------------------------------------------------------------------------
-- Resumes (metadata + parsed data; files go to a private storage bucket later)
-- ---------------------------------------------------------------------------
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  file_type text check (file_type in ('pdf', 'docx', 'txt')),
  storage_path text,
  parsed_data jsonb not null default '{}'::jsonb check (jsonb_typeof(parsed_data) = 'object'),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index resumes_one_default_per_user on public.resumes (user_id) where is_default;

create trigger resumes_set_updated_at
before update on public.resumes
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Saved jobs
-- ---------------------------------------------------------------------------
create table public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  job_title text not null,
  company_name text,
  source_website text,
  job_url text,
  location text,
  employment_type text,
  workplace_type text check (workplace_type in ('remote', 'hybrid', 'onsite')),
  salary_information text,
  job_description text,
  extracted_data jsonb not null default '{}'::jsonb check (jsonb_typeof(extracted_data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index saved_jobs_user_created on public.saved_jobs (user_id, created_at desc);

create trigger saved_jobs_set_updated_at
before update on public.saved_jobs
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Job matches
-- ---------------------------------------------------------------------------
create table public.job_matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  saved_job_id uuid not null references public.saved_jobs (id) on delete cascade,
  resume_id uuid references public.resumes (id) on delete set null,
  overall_score smallint not null check (overall_score between 0 and 100),
  score_breakdown jsonb not null default '{}'::jsonb,
  matched_skills jsonb not null default '[]'::jsonb,
  missing_skills jsonb not null default '[]'::jsonb,
  analysis jsonb not null default '{}'::jsonb,
  recommendation text check (recommendation in (
    'highly_recommended', 'recommended', 'apply_with_improvements',
    'consider_carefully', 'not_recommended')),
  confidence text check (confidence in ('low', 'medium', 'high')),
  created_at timestamptz not null default now()
);

create index job_matches_user on public.job_matches (user_id);
create index job_matches_saved_job on public.job_matches (saved_job_id);
create index job_matches_resume on public.job_matches (resume_id);

-- ---------------------------------------------------------------------------
-- Applications and status history
-- ---------------------------------------------------------------------------
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  saved_job_id uuid not null references public.saved_jobs (id) on delete cascade,
  resume_id uuid references public.resumes (id) on delete set null,
  status text not null default 'interested' check (status in (
    'interested', 'saved', 'preparing', 'applied', 'assessment', 'interview_scheduled',
    'interview_completed', 'offer_received', 'rejected', 'withdrawn')),
  applied_at timestamptz,
  follow_up_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index applications_user_status on public.applications (user_id, status);
create index applications_saved_job on public.applications (saved_job_id);
create index applications_resume on public.applications (resume_id);

create trigger applications_set_updated_at
before update on public.applications
for each row execute function public.set_updated_at();

create table public.application_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  application_id uuid not null references public.applications (id) on delete cascade,
  previous_status text,
  new_status text not null,
  note text,
  created_at timestamptz not null default now()
);

create index application_history_user on public.application_history (user_id);
create index application_history_application on public.application_history (application_id, created_at);

-- ---------------------------------------------------------------------------
-- Row-level security: every row belongs to exactly one user
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.profile_skills enable row level security;
alter table public.resumes enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.job_matches enable row level security;
alter table public.applications enable row level security;
alter table public.application_history enable row level security;

create policy "Own profile: read" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Own profile: update" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

do $$
declare
  t text;
begin
  foreach t in array array[
    'profile_skills', 'resumes', 'saved_jobs', 'job_matches', 'applications', 'application_history'
  ] loop
    execute format(
      'create policy "Own rows: all" on public.%I for all to authenticated
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)', t);
  end loop;
end;
$$;

-- Trigger-only function: not callable through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
