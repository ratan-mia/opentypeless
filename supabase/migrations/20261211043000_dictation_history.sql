-- Opt-in cloud backup of dictation/ask text history (no audio).
create table if not exists public.dictation_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  local_id bigint not null,
  created_at timestamptz not null,
  synced_at timestamptz not null default now(),
  mode text not null default 'dictate'
    check (mode in ('dictate', 'translate', 'ask')),
  raw_text text not null default '',
  polished_text text not null default '',
  answer_text text,
  language text,
  duration_ms integer,
  context_label text not null default '',
  context_icon_key text not null default '',
  context_family text not null default 'other',
  context_profile_id text not null default '',
  provider_kind text not null default 'byok'
    check (provider_kind in ('managed_cloud', 'byok', 'local')),
  browser_access_status text not null default 'not_applicable',
  output_status text,
  output_error text,
  device_label text,
  unique (user_id, local_id)
);

create index if not exists dictation_history_user_created_idx
  on public.dictation_history (user_id, created_at desc);

create index if not exists dictation_history_user_mode_idx
  on public.dictation_history (user_id, mode);

alter table public.dictation_history enable row level security;

create policy "dictation_history_select_own"
  on public.dictation_history
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "dictation_history_insert_own"
  on public.dictation_history
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "dictation_history_update_own"
  on public.dictation_history
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "dictation_history_delete_own"
  on public.dictation_history
  for delete
  to authenticated
  using (auth.uid() = user_id);
