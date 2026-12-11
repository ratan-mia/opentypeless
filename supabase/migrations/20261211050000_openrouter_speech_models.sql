-- Cached OpenRouter /audio/transcriptions catalog for Models → Speech picker.
create table if not exists public.openrouter_speech_models (
  id text primary key,
  name text not null,
  prompt_price_label text not null default '',
  completion_price_label text not null default '',
  price_sort numeric not null default 0,
  is_free boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists openrouter_speech_models_price_sort_idx
  on public.openrouter_speech_models (price_sort asc, name asc);

alter table public.openrouter_speech_models enable row level security;

create policy "openrouter_speech_models_select_all"
  on public.openrouter_speech_models
  for select
  to anon, authenticated
  using (true);

-- Seed from OpenRouter transcription catalog (MCP list-models).
insert into public.openrouter_speech_models (id, name, prompt_price_label, completion_price_label, price_sort, is_free)
values
  ('fish-audio/transcribe-2-pro:free', 'Fish Audio: Transcribe 2 Pro (free)', '$0/M tokens', '$0/M tokens', 0, true),
  ('qwen/qwen-audio-3.1-asr-flash', 'Qwen: Qwen-Audio-3.1-ASR Flash', '$0.15/M tokens', '$0.47/M tokens', 0.15, false),
  ('qwen/qwen-audio-3.1-asr-flash-filetrans', 'Qwen: Qwen-Audio-3.1-ASR Flash Filetrans', '$0.15/M tokens', '$0.47/M tokens', 0.15, false),
  ('openai/gpt-4o-mini-transcribe', 'OpenAI: GPT-4o Mini Transcribe', '$1.25/M tokens', '$5/M tokens', 1.25, false),
  ('google/gemini-3.5-transcribe', 'Google: Gemini 3.5 Transcribe', '$2/M tokens', '$12/M tokens', 2, false),
  ('openai/gpt-4o-transcribe', 'OpenAI: GPT-4o Transcribe', '$2.5/M tokens', '$10/M tokens', 2.5, false),
  ('nvidia/nemotron-3.5-asr-streaming-multilingual-0.6b', 'NVIDIA: Nemotron 3.5 ASR Streaming 0.6B', '$3.325/M tokens', '$0/M tokens', 3.325, false),
  ('openai/whisper-large-v3-turbo', 'OpenAI: Whisper Large V3 Turbo', '$3.33/M tokens', '$0/M tokens', 3.33, false),
  ('qwen/qwen3-asr-0.6b', 'Qwen: Qwen3 ASR 0.6B', '$3.33/M tokens', '$0/M tokens', 3.33, false),
  ('openai/whisper-large-v3', 'OpenAI: Whisper Large V3', '$7.5/M tokens', '$0/M tokens', 7.5, false),
  ('qwen/qwen3-asr-1.7b', 'Qwen: Qwen3 ASR 1.7B', '$7.5/M tokens', '$0/M tokens', 7.5, false),
  ('cohere/transcribe-2-nano', 'Cohere: Transcribe 2 Nano', '$8.33/M tokens', '$0/M tokens', 8.33, false),
  ('nvidia/nemotron-3.5-transcribe', 'NVIDIA: Nemotron 3.5 Transcribe', '$16.66/M tokens', '$0/M tokens', 16.66, false),
  ('mistralai/voxtral-mini-3b-2507', 'Mistral: Voxtral Mini 3B 2507', '$16.67/M tokens', '$0/M tokens', 16.67, false),
  ('moondream/parakeet-ultra', 'Moondream: Parakeet Ultra', '$16.67/M tokens', '$0/M tokens', 16.67, false),
  ('nvidia/parakeet-tdt-0.6b-v3', 'NVIDIA: Parakeet TDT 0.6B v3', '$16.67/M tokens', '$0/M tokens', 16.67, false),
  ('cohere/transcribe-2', 'Cohere: Transcribe 2', '$25/M tokens', '$0/M tokens', 25, false),
  ('x-ai/grok-stt-2.0', 'xAI: Grok STT 2.0', '$27.78/M tokens', '$0/M tokens', 27.78, false),
  ('meta/muse-voice-transcribe-1.0', 'Meta: Muse Voice Transcribe 1.0', '$50/M tokens', '$0/M tokens', 50, false),
  ('mistralai/voxtral-mini-transcribe', 'Mistral: Voxtral Mini Transcribe', '$50/M tokens', '$0/M tokens', 50, false),
  ('mistralai/voxtral-small-24b-2507-stt', 'Mistral: Voxtral Small 24B STT', '$50/M tokens', '$0/M tokens', 50, false),
  ('mistralai/voxtral-mini-transcribe-3-0', 'Mistral: Voxtral Mini Transcribe 3', '$58.33/M tokens', '$0/M tokens', 58.33, false),
  ('elevenlabs/scribe-v2', 'ElevenLabs: Scribe v2', '$61.11/M tokens', '$0/M tokens', 61.11, false),
  ('elevenlabs/scribe-v2-medical', 'ElevenLabs: Scribe v2 Medical', '$61.11/M tokens', '$0/M tokens', 61.11, false),
  ('mistralai/voxtral-small-transcribe-3-0', 'Mistral: Voxtral Small Transcribe 3', '$66.67/M tokens', '$0/M tokens', 66.67, false),
  ('deepgram/nova-3', 'Deepgram: Nova-3', '$71.67/M tokens', '$0/M tokens', 71.67, false),
  ('openai/gpt-transcribe', 'OpenAI: GPT Transcribe', '$75/M tokens', '$0/M tokens', 75, false),
  ('assemblyai/universal-3-5-pro', 'AssemblyAI: Universal-3.5 Pro', '$83.33/M tokens', '$0/M tokens', 83.33, false),
  ('assemblyai/universal-3-6-pro', 'AssemblyAI: Universal-3.6 Pro', '$83.33/M tokens', '$0/M tokens', 83.33, false),
  ('fish-audio/transcribe-1', 'Fish Audio: Transcribe 1', '$100/M tokens', '$0/M tokens', 100, false),
  ('fish-audio/transcribe-1-pro', 'Fish Audio: Transcribe 1 Pro', '$100/M tokens', '$0/M tokens', 100, false),
  ('openai/whisper-1', 'OpenAI: Whisper 1', '$100/M tokens', '$0/M tokens', 100, false),
  ('google/chirp-3', 'Google: Chirp 3', '$266.67/M tokens', '$0/M tokens', 266.67, false),
  ('microsoft/mai-transcribe-2', 'Microsoft AI: MAI-Transcribe 2', '$100000/M tokens', '$0/M tokens', 100000, false),
  ('microsoft/mai-transcribe-2.5', 'Microsoft AI: MAI-Transcribe 2.5', '$100000/M tokens', '$0/M tokens', 100000, false),
  ('microsoft/azure-llm-speech', 'Microsoft: Azure LLM Speech', '$360000/M tokens', '$0/M tokens', 360000, false),
  ('microsoft/mai-transcribe-1.5', 'Microsoft AI: MAI-Transcribe 1.5', '$360000/M tokens', '$0/M tokens', 360000, false)
on conflict (id) do update set
  name = excluded.name,
  prompt_price_label = excluded.prompt_price_label,
  completion_price_label = excluded.completion_price_label,
  price_sort = excluded.price_sort,
  is_free = excluded.is_free,
  updated_at = now();
