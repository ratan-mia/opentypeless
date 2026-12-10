# Next Borno (নেক্সট বর্ণ)

**AI-Powered Universal Desktop Assistant** — by RedoNext Limited

*Your Voice. Your Words. Your AI.*

Next Borno brings voice input, AI writing, contextual AI actions and career
assistance into one desktop app for macOS and Windows. It is built with a
Bengali, English and Banglish-first experience.

> The full product specification lives in [`next-borno/readme.md`](next-borno/readme.md).

## Status

Next Borno is being built on top of the open-source
[OpenTypeless](https://github.com/tover0314-w/opentypeless) codebase (MIT).
Phase 1 (repository audit, rebrand and foundation) is in progress.

| Module | Status |
|---|---|
| Universal Voice Input (global hotkey, push-to-talk, insert into active app) | Inherited, working |
| Speech-to-text providers (Deepgram, AssemblyAI, Whisper-compatible, Apple Speech) | Inherited, working |
| AI polishing / Ask window | Inherited, working |
| Custom dictionary and history | Inherited, working |
| Next Borno account (Supabase Auth) | Phase 1 |
| OpenRouter as the primary model gateway | Phase 1 |
| Bengali / Banglish writing, floating toolbar | Phase 3 |
| Personal AI Profile, snippets | Phase 5 |
| Universal AI Job Matcher, resumes, career tools | Phases 6–7 |

## Prerequisites

- [Node.js](https://nodejs.org/) 24 recommended (20.19+ or 22.12+ required)
- [Rust](https://rustup.rs/) stable, 1.90 or newer
- Tauri platform dependencies: see [Tauri Prerequisites](https://v2.tauri.app/start/prerequisites/)

## Getting Started

```bash
npm install
npm run tauri dev
```

Production build:

```bash
npm run tauri build
```

The built application is written to `src-tauri/target/release/bundle/`.

## Installation Notes

Only install Next Borno from official RedoNext Limited release downloads.

- **macOS** — choose `arm64` for Apple Silicon or `x86_64` for Intel. Release
  builds are signed with a Developer ID and notarized. If Gatekeeper blocks
  first launch, keep platform protections enabled and report the exact warning,
  version and artifact checksum.
- **Windows** — if SmartScreen or publisher validation blocks the installer,
  stop and verify the artifact's source, published checksum and signing status
  before continuing. Do not disable platform protections.

## Architecture

```mermaid
flowchart TB
  UI["React + TypeScript UI"] --> Tauri["Tauri commands"]
  Hotkeys["Global shortcuts"] --> Tauri
  Tauri --> Audio["Rust audio capture"]
  Audio --> Providers["STT providers"]
  Providers --> Pipeline["Pipeline orchestration"]
  Pipeline --> LLMs["LLM providers (OpenRouter, OpenAI-compatible)"]
  Pipeline --> Storage["SQLite (local-first)"]
  Pipeline --> Output["Keyboard / clipboard output"]
  UI --> Supabase["Supabase: account + opt-in sync"]
```

```
src/                  # React frontend (TypeScript)
├── components/       # UI components
├── hooks/            # React hooks
├── lib/              # Utilities (API client, router, constants)
└── stores/           # Zustand state management

src-tauri/src/        # Rust backend
├── audio/            # Audio capture via cpal
├── stt/              # Speech-to-text providers
├── llm/              # LLM providers (OpenAI-compatible)
├── output/           # Text output (keyboard simulation, clipboard paste)
├── storage/          # Config + SQLite history/dictionary
├── app_detector/     # Active application detection
├── pipeline.rs       # Recording → STT → LLM → Output orchestration
└── lib.rs            # Tauri app setup and commands

supabase/migrations/  # Cloud schema (accounts, opt-in sync)
```

## Privacy principles

- Data is stored locally by default.
- API keys are kept in the OS credential store (macOS Keychain / Windows
  Credential Manager), never in plaintext or in the cloud.
- Nothing is sent to an AI provider without a clear user action.

## License

MIT. Next Borno is © 2026 RedoNext Limited and includes code from
OpenTypeless © 2025 OpenTypeless Contributors. See [LICENSE](LICENSE) and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
