# Architecture

Recall is a Next.js (App Router) prototype whose whole point is that every screen is real and every external dependency is swappable. This document explains the service layer: why it exists, how the pieces fit, and how to replace a mock with a real service.

## The layers

```
src/app/            screens (one file per route; "use client")
src/components/     small UI pieces, no data access
src/hooks/          zustand cache + one hook per concern (usePeople, usePerson, useIntros, useDemo, …)
src/domain/         types and pure functions (dates, nudges, graph, recap, …) with unit tests
src/services/       interfaces + today's implementations; index.ts is the composition root
```

Rules that keep the layers honest:

- Screens and components never touch `window`, `localStorage`, `navigator.*`, `fetch` or any SDK. They call hooks, and hooks call `services.*`.
- Every service method that might one day hit a network is `async`, even when the local implementation is synchronous. Swapping in a remote implementation then changes no call sites.
- Simulated behaviour is marked with a `MOCK:` comment at the point it happens, and surfaces in the UI through `<MockBadge>` when the demo toggle is on.

## Data flow

```
screen ──► hook ──► services.<name>.<method>()
                      │
                      ▼
            implementation writes to LocalStore
                      │
                      ▼ (ChangeSource.subscribe)
            useDataStore.refresh() reloads every collection
                      │
                      ▼
            every mounted hook re-renders
```

`useDataStore` (`src/hooks/store.ts`) is a single zustand store holding `people`, `intros`, `gatherings`, `settings`, `reminders`, `mixer` and a client-side `now`. It loads once (`ensureStarted()`), seeds demo data when the notebook is empty, and subscribes to the store's change events. Screens never await a write and then set local state; they write through a hook and let the refresh propagate.

`now` lives in the store because Next.js forbids `new Date()` during prerendering of client components. Screens pass `now` to the pure date helpers instead of calling the clock.

## The services

| Interface | File | Today | Replace with |
| --- | --- | --- | --- |
| `PeopleRepository`, `IntroRepository`, `GatheringRepository`, `SettingsRepository`, `MixerRepository`, `ReminderRepository` | `repositories.ts` → `local/repositories.ts` | One JSON document in `localStorage` (`recall.v1`), `MemoryStorage` fallback for SSR and tests | Supabase (Postgres + RLS) or any REST/GraphQL backend. Implement the same interfaces in `services/supabase/`. |
| `Seedable` | `repositories.ts` | `seed()` / `reset()` / `clear()` on `LocalStore` | Leave `undefined` for real backends; the demo menu hides itself. |
| `ChangeSource` | `repositories.ts` | In-process listeners | Supabase Realtime, websockets, or polling. |
| `LocationService` | `location.ts` | `navigator.geolocation` with a fallback to the demo campus; MOCK reverse-geocoding against known demo places | A geocoding API (Mapbox, Google) for reverse labels; same browser geolocation. |
| `VoiceService` | `voice.ts` | Web Speech API (`isSupported=false` where absent) | A hosted STT service (Deepgram, Whisper) streamed from the mic. |
| `AiService` | `ai.ts` | MOCK rule-based parsing, openers, intro reasons and guest ranking | Anthropic API (Claude) behind a Next route handler so the key never reaches the browser. |
| `NotificationService` | `notifications.ts` | MOCK in-app reminders derived from `nextReachOutAt` | Web Push via a service worker + a scheduler (cron or Supabase Edge Functions). |
| `ShareService` | `share.ts` | MOCK `/add/<handle>` link; submissions write straight to the local repository | A hosted public page backed by the real repository, with a signed, expiring link. |
| `MessagingService` | `messaging.ts` | `sms:` links, clipboard, Web Share | Unchanged; these are device capabilities. |
| `BackupService` | `backup.ts` | Assembles one JSON document from the repositories and downloads it | Unchanged, or a server-side export for large notebooks. |
| `PwaService` | `pwa.ts` | Registers `public/sw.js` (shell caching) in production | Unchanged. |
| `AuthService` | `auth.ts` | MOCK: any email/password or provider signs in as the demo owner; session in memory, so every launch asks again | Supabase Auth, Clerk or Auth.js with Apple and Google providers. |

## Switching implementations

`src/services/index.ts` is the only file that decides which implementation backs each interface. It reads `NEXT_PUBLIC_DATA_MODE` (default `local`). Adding a backend means:

1. Create `src/services/<backend>/` with classes implementing the interfaces above.
2. Add a `case "<backend>"` to `createServices()` that builds those classes from environment variables.
3. Document the variables in `.env.example` (placeholders only, never real keys).

Nothing in `src/app/`, `src/components/` or `src/hooks/` changes.

## Demo layer

The demo menu (`src/components/SettingsSheet.tsx`, `src/hooks/useDemo.ts`) is ordinary UI over `services.demo` (the `Seedable` interface), `services.auth` and `services.settings`. The MOCK badge toggle, the launch-flow toggle (intro cards + sign-in on every launch) and the (mock) face lock all persist through `Settings`, so they survive "Reset demo data" but behave like real settings everywhere else.

## Testing

- `src/domain/**/*.test.ts` and `src/services/**/*.test.ts`: Vitest unit tests over pure logic and the local store (`MemoryStorage`).
- `e2e/smoke.spec.ts`: Playwright, against a production build at 390×844, covering capture → People, the nudge, reminder settings, the public add-me form and a double opt-in intro.
- `e2e/screenshots.spec.ts`: not a test; regenerates `docs/screenshots/`.
