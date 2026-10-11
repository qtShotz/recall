# Services

Every capability that will later need a real service is defined here as a TypeScript interface with a mock or browser-based implementation. `index.ts` is the single composition root; `NEXT_PUBLIC_DATA_MODE` (see `.env.example`) picks the implementations.

| File               | Interface(s)                                                                   | Today's implementation                                                         |
| ------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `repositories.ts`  | `PeopleRepository`, `IntroRepository`, `GatheringRepository`, `SettingsRepository` | `local/repositories.ts` — localStorage under `recall.v1`, with `seed()`/`reset()`/`clear()` |
| `location.ts`      | `LocationService`                                                              | `navigator.geolocation`, falls back to the demo Student Union; MOCK reverse-geocode |
| `voice.ts`         | `VoiceService`                                                                 | Web Speech API; `isSupported=false` when absent                                 |
| `ai.ts`            | `AiService`                                                                    | MOCK rule-based parse / nudges / intros / guests (no network)                   |
| `notifications.ts` | `NotificationService`                                                          | MOCK in-app reminders derived from `nextReachOutAt`                             |
| `share.ts`         | `ShareService`                                                                 | MOCK local `/add/<handle>` link; writes to the same repository                  |
| `messaging.ts`     | `MessagingService`                                                             | `sms:` links, clipboard, Web Share with copy fallback                           |
| `backup.ts`        | `BackupService`                                                                | Export everything as JSON; browser download via a Blob URL                      |
| `seed.ts`          | —                                                                              | Demo data for "Abe" and six contacts; dates relative to now                     |

Rules:

- Screens and components import from `@/services` (or the hooks in `src/hooks/`) only — never call browser APIs or storage directly.
- Simulated behaviour is marked with a `MOCK:` comment at the point it happens.
- Every repository method is async so a network-backed implementation can drop in.
