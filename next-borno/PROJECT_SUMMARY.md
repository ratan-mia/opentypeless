# Next Borno (নেক্সট বর্ণ) — Project Summary

_Last updated: 11 December 2026 · Branch: `next-borno/phase-1` · App version 1.1.97_

Next Borno is an AI desktop assistant by **RedoNext Limited** for voice typing and AI writing in
Bangla, Banglish and English. It is built from the open-source OpenTypeless app (Tauri 2 + React 19 +
TypeScript + Rust) and is being turned into Next Borno in phases. The full product plan is in
[`next-borno/readme.md`](readme.md).

---

## 1. What works today

| Area                                                              | Status                                                                     |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Voice typing (dictate, translate, ask)                            | Works with your own speech and AI keys                                     |
| AI writing through OpenRouter                                     | Works; default model `anthropic/claude-haiku-5.5`                          |
| Sign in / sign up / password reset                                | Works on your Supabase project (email limits apply, see §6)                |
| Google and GitHub sign-in                                         | Code ready; providers must be switched on in Supabase                      |
| Profile saved to Supabase                                         | Works (Account page)                                                       |
| Career data tables (skills, resumes, jobs, matches, applications) | Created in Supabase; no screens yet                                        |
| Next Borno Cloud (speech and writing without keys)                | Not built; shown as "Coming soon"                                          |
| Bengali interface language                                        | Not added yet (10 languages today: en, zh, ja, ko, fr, de, es, pt, ru, it) |

---

## 2. Work done in Phase 1

### Rebrand

- OpenTypeless renamed to **Next Borno** across about 150 files: app name, Rust crate (`nextborno`),
  bundle identifier `com.redonext.nextborno`, deep-link scheme `nextborno://`.
- README rewritten; LICENSE keeps the original OpenTypeless copyright and adds RedoNext Limited.
- Dictionaries exported by OpenTypeless can still be imported.

### Accounts on Supabase

- Old OpenTypeless (better-auth) sign-in replaced with **Supabase Auth** (PKCE flow).
- New shared sign-in screen for the Account page and onboarding: email and password, Google, GitHub,
  create account in the app, forgot password, email confirmation screen, friendly error messages.
- `nextborno://auth/callback` deep link finishes Google/GitHub sign-in and email links. In dev mode,
  **Complete from clipboard** is a fallback.
- Account page: name, email, verified badge, change or set password, sign out, **Profile editor**.
- Unit tests can never reach the real Supabase project (they once used up its email allowance).

### Database (Supabase project `wdbfikgsalwazaqppkka`)

Applied migrations, also kept in [`supabase/migrations/`](../supabase/migrations):

| Migration                                        | Contents                                                                                                                                                                            |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `20261210194522_next_borno_init`                 | `profiles` (auto-created at sign-up), `profile_skills`, `resumes`, `saved_jobs`, `job_matches`, `applications`, `application_history`; owner-only row-level security on every table |
| `20261210194547_revoke_rls_auto_enable_from_api` | Removes public API access to an internal helper function                                                                                                                            |

TypeScript types generated from the schema: [`src/lib/database.types.ts`](../src/lib/database.types.ts).
Regenerate them after every migration.

### AI providers

- **OpenRouter** is the first and default AI writing provider, sending the `X-Title: Next Borno` header.
- Default model changed from `google/gemini-2.5-flash` (removed by OpenRouter) to
  `anthropic/claude-haiku-5.5`. Saved settings are moved over automatically.
- **Improve this text (MVP):** silent Grammarly-style rewrite for selected typed text (Improve
  hotkey) and last dictation output (capsule **Improve** → preview Replace / Copy / Dismiss).
  Uses `llm_improve_model`, default `deepseek/deepseek-v4.1-flash`, with a Models → Writing
  switcher backed by `openrouter_writing_models`. Ask / polish keep using `llm_model` (Haiku).

### Screens redesigned

- **Welcome:** two columns; Bangla tagline "আপনি বলুন, নেক্সট বর্ণ লিখবে।", a Banglish → Bangla
  example, language picker panel.
- **Choose Mode:** three options:
  1. _Your own keys with OpenRouter_ (recommended): OpenRouter for writing, Groq Whisper suggested for speech.
  2. _Private on this device_: Apple on-device speech (Mac) or your own Whisper server, plus Ollama.
  3. _Next Borno Cloud_: coming soon; shows Supabase account status.
- **Home:** greeting with your name, today's words and streak, insights, voice modes, activity,
  quick links. "Star on GitHub" removed.

---

## 3. How the pieces fit

```
Desktop app (Tauri)
├── React UI (src/)
│   ├── Supabase client (src/lib/supabase.ts) ── publishable key only
│   │   ├── Auth: src/lib/nextBornoAuth.ts → src/stores/authStore.ts
│   │   └── Profile: src/lib/nextBornoProfile.ts → src/stores/profileStore.ts
│   └── Screens: src/components/{Auth,AccountPage,HomePage,Onboarding}
└── Rust core (src-tauri/)
    ├── Speech-to-text providers (Groq, OpenAI Whisper, Deepgram, Apple Speech, …)
    ├── AI writing providers (OpenRouter, Ollama, …)
    └── Local SQLite: history, dictionary, settings
```

**Where data lives**

- On the computer: dictation history, dictionary, settings.
- In the OS keychain: AI and speech API keys. Keys are **never** stored in the repo, `.env` files or Supabase.
- In Supabase: account, profile, and later opt-in career data.

---

## 4. Running the project

```bash
npm install
source "$HOME/.cargo/env"
npm run tauri dev
```

Requirements on macOS: Node.js, the Rust toolchain (`rustup`) and `cmake` (`brew install cmake`).

`.env.local` (not committed) holds the Supabase URL and publishable key; see `.env.example`.

**Checks**

```bash
npx tsc --noEmit
npm run lint
npm run format:check
npx vitest run
```

```bash
cd src-tauri && cargo test --all-targets
```

Latest results: 3546 frontend tests and 2320 Rust tests passing.

**Design previews** (with the dev server running):

- `http://localhost:1420/desktop-ui-review.html`: Welcome, Home, Account and other screens.
- `http://localhost:1420/onboarding-preview.html`: every onboarding step.

---

## 5. Developer tools connected

| Tool           | Purpose                                                     | Notes                                                        |
| -------------- | ----------------------------------------------------------- | ------------------------------------------------------------ |
| Supabase MCP   | Manage the database, migrations, logs and security advisors | Used for all schema work                                     |
| OpenRouter MCP | Browse models, prices and credit; send test prompts         | Added in `.mcp.json`; sign in from a new Claude Code session |

These are for development. The app talks to Supabase and OpenRouter directly.

---

## 6. Setup still needed in dashboards

**Supabase** (Authentication settings):

1. **URL Configuration → Redirect URLs:** add `nextborno://auth/callback`.
2. **Providers:** turn on Google and GitHub with their client IDs. Callback URL:
   `https://wdbfikgsalwazaqppkka.supabase.co/auth/v1/callback`.
3. **Emails → SMTP:** add your own email sender (Resend, Postmark, SES…). The built-in one only sends
   a few emails per hour, which blocks sign-ups. For development you can turn off **Confirm email**.
4. **Leaked password protection:** turn on.

**OpenRouter:** the API key that was pasted into chat should be deleted and replaced with a new one.
Paste keys only into the app (Models → AI writing), which stores them in the keychain.

---

## 7. Next steps

1. **Remove remaining OpenTypeless cloud code:** the sidebar usage card, Upgrade page, history sync
   and the old "Cloud" provider still point at opentypeless.com.
2. **Next Borno Cloud:** Supabase Edge Functions for speech and writing, with server-side keys and
   usage limits. This would make the Cloud mode usable.
3. **Career features** from the product plan: profile skills, resume upload (private storage
   bucket), job matcher, application tracker, built on the tables that already exist.
4. **Bengali interface language** (`bn` locale).
5. **Release setup:** own updater URL and signing key, app icons, code signing.

---

## 8. Commits on this branch

| Commit    | Summary                                      |
| --------- | -------------------------------------------- |
| `99f3d06` | Rebrand app as Next Borno                    |
| `0f7f5e7` | Accept dictionaries exported by OpenTypeless |
| `f67ec6c` | Apply Rust formatting fixes                  |
| `78f34ba` | Update share export file name test           |
| `0dee5ee` | Migrate desktop authentication to Supabase   |
| `8c07909` | Improve home navigation and auth errors      |

Not yet committed: Supabase schema and types, profile editor, Welcome and Choose Mode redesigns,
OpenRouter default model change, OpenRouter MCP config, this summary.
