-- Cached OpenRouter chat models for Models → Improve / Writing picker.
create table if not exists public.openrouter_writing_models (
  id text primary key,
  name text not null,
  prompt_price_label text not null default '',
  completion_price_label text not null default '',
  price_sort numeric not null default 0,
  is_free boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists openrouter_writing_models_price_sort_idx
  on public.openrouter_writing_models (price_sort asc, name asc);

alter table public.openrouter_writing_models enable row level security;

create policy "openrouter_writing_models_select_all"
  on public.openrouter_writing_models
  for select
  to anon, authenticated
  using (true);

-- Seed from OpenRouter MCP (cheap writing / improve models).
insert into public.openrouter_writing_models (id, name, prompt_price_label, completion_price_label, price_sort, is_free)
values
  ('google/gemma-4-31b-it:free', 'Google: Gemma 4 31B (free)', '$0/M tokens', '$0/M tokens', 0, true),
  ('qwen/qwen3.7-flash', 'Qwen: Qwen3.7 Flash', '$0.03/M tokens', '$0.13/M tokens', 0.03, false),
  ('deepseek/deepseek-v4.1-flash-1017', 'DeepSeek: DeepSeek V4.1 Flash 1017', '$0.045/M tokens', '$0.25/M tokens', 0.045, false),
  ('deepseek/deepseek-v4.1-flash', 'DeepSeek: DeepSeek V4.1 Flash', '$0.05/M tokens', '$0.20/M tokens', 0.05, false),
  ('google/gemini-2.5-flash-lite', 'Google: Gemini 2.5 Flash Lite', '$0.10/M tokens', '$0.40/M tokens', 0.10, false),
  ('anthropic/claude-haiku-5.5', 'Anthropic: Claude Haiku 5.5', '$0.10/M tokens', '$0.50/M tokens', 0.10, false),
  ('z-ai/glm-5.3-flash', 'Z.ai: GLM 5.3 Flash', '$0.105/M tokens', '$0.34/M tokens', 0.105, false)
on conflict (id) do update set
  name = excluded.name,
  prompt_price_label = excluded.prompt_price_label,
  completion_price_label = excluded.completion_price_label,
  price_sort = excluded.price_sort,
  is_free = excluded.is_free,
  updated_at = now();
