# Recall

**A private notebook for the people you meet.** Capture someone right after you meet them, then see them on a map and timeline, get nudged to reach out with something worth saying, discover how your friends connect, and make introductions only when both sides say yes.

> **Prototype status.** This is a clickable demo running on seeded, simulated data. There is no backend: everything lives in your browser's `localStorage`, "AI" suggestions are rule-based, and messages are never actually sent. Every simulated feature is labelled with a `MOCK:` comment in code and can be badged in the UI from the demo menu. See [Integration points](#integration-points) for what a real deployment would swap in.

**Live demo:** <https://recall-delta-woad.vercel.app> (open it on a phone and use "Add to Home Screen")

## Screenshots

| People | Profile | Capture | Nudge |
| :-: | :-: | :-: | :-: |
| ![People](docs/screenshots/people.png) | ![Profile](docs/screenshots/profile.png) | ![Capture](docs/screenshots/capture.png) | ![Nudge](docs/screenshots/nudge.png) |

| Map | Timeline | Network | Intro |
| :-: | :-: | :-: | :-: |
| ![Map](docs/screenshots/map.png) | ![Timeline](docs/screenshots/timeline.png) | ![Network](docs/screenshots/network.png) | ![Intro](docs/screenshots/intro.png) |

| Heads up | Gather | Add me | Privacy |
| :-: | :-: | :-: | :-: |
| ![Heads up](docs/screenshots/recap.png) | ![Gather](docs/screenshots/gather.png) | ![Add me](docs/screenshots/add-me.png) | ![Privacy](docs/screenshots/privacy.png) |

Regenerate with `npm run screenshots` (Playwright, 390×844 at 2×).

## Features

- **Capture by voice or text.** Say "Met Jake at the Student Union, Priya introduced us, he's into robotics" and the form fills itself: name, when, where, how, who introduced you, interests, notes.
- **Mixer mode** for events: a running timer and a "Name, one thing" queue you clean up later.
- **Map** of everyone you've met, grouped into place pins, with Last 30 days / Same day / By interest filters.
- **Timeline** by week, month or semester, grouped by day and place.
- **Nudges**: reminders on a cadence you choose (per person or by closeness), with suggested openers drawn from their interests and what's going on for them. "Give first" when they have an interview or a big day coming up.
- **Network** graph of how your people connect, with suggested introductions for people who've never met.
- **Double opt-in intros**: both people are asked separately; nothing is shared unless both say yes.
- **Heads up** recap before you run into someone: what they want to do, open loops, easy openers.
- **Gather**: "boba after class Thursday" → the people who'd click, grouped across circles, with a message to paste.
- **Add me** QR code: the other person shares only what they choose, and can edit or remove it later.
- **Privacy** first: only you see your notes, nobody is told you added them, export or delete everything, optional face lock.
- **Installable** (PWA) with the shell cached for offline opening.
- **Launch flow** every time: splash, four intro cards, then a mock sign-in (any password, or Apple / Google). Turn it off or replay it from the demo menu behind the gear on People.

## Quick start

Prerequisites: **Node 20+** and npm.

```bash
git clone https://github.com/qtShotz/startup.git
cd startup
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. On desktop the app renders inside a phone-shaped frame; on a phone it fills the screen.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build |
| `npm run test:e2e` | Playwright smoke tests against the production build (run `npm run build` first; `npx playwright install chromium` once) |
| `npm run screenshots` | Regenerate `docs/screenshots/` |
| `npm run icons` | Regenerate the PWA icons from `public/icons/icon.svg` |

## Demo script (3 minutes)

1. **Launch.** Intro cards, then the sign-in. "Any password works, it's a demo." Sign in.
2. **People** (`/`). "This is my notebook. 47 people I've met this semester. Two are due a reach-out; the card at the top says Jake is likely at robotics club in ten minutes."
3. Tap the **+** and **capture** someone: tap the mic (or type) *"Met Lena at the library, she's into chess and film"*. Watch the form fill in. Save. "Ten seconds, and I'll never forget her name."
4. Open **Jake** → **Reach out**. "Three drafted openers from his interests and his sister starting college. One tap sends it in Messages; Done pushes the next reminder out by his cadence."
5. **Map** tab. "Everyone, by where we met. Tap the Student Union pin." Then **Timeline**: "Same people, by when."
6. **Network** tab. "Priya and Marcus both love film analysis and have never met." Tap **Suggest an intro** → **Send to both**. Use the demo box to simulate both saying yes. "Nothing is shared until both agree."
7. Back on People, tap the **Heads up** card. "Before I walk into robotics club: what Jake wants to do, the link I promised him, and an opener."
8. Tap **Plan something**: type *boba Thursday* → "the people who'd click, across three circles, and a message to paste in the group chat."
9. Tap the **QR** icon. "Someone I meet scans this and adds themselves, sharing only what they want. Here's their side." Open **See their view**.
10. Gear → **Privacy**. "Only I see my notes. Export everything as JSON. Delete anyone in two taps."
11. Gear → **Show MOCK badges**. "Everything amber is simulated today, and each one has an interface ready for the real service."

## Architecture

```
src/
  app/          one file per screen (Next.js App Router)
  components/   small UI pieces (sheets, cards, map, graph, forms)
  hooks/        zustand cache + one hook per concern
  domain/       types and pure logic, unit-tested
  services/     interfaces + implementations; index.ts picks them
  config.ts     APP_NAME, full-screen routes, phone size
public/         manifest, icons, service worker
e2e/            Playwright smoke tests and screenshot capture
docs/           ARCHITECTURE.md, screenshots
```

```mermaid
flowchart LR
  subgraph Screens["src/app (screens)"]
    People["/"]
    Profile["/people/[id]"]
    Capture["/capture"]
    Map["/map"]
    Network["/network"]
    Intro["/intro/[a]/[b]"]
    Other["…"]
  end

  subgraph Hooks["src/hooks"]
    Store["useDataStore (zustand cache)"]
    usePeople
    usePerson
    useIntros
    useDemo
  end

  subgraph Services["src/services (interfaces)"]
    Repos["Repositories"]
    Loc["LocationService"]
    Voice["VoiceService"]
    AI["AiService"]
    Notif["NotificationService"]
    Share["ShareService"]
    Backup["BackupService"]
  end

  subgraph Impl["Implementations (NEXT_PUBLIC_DATA_MODE)"]
    Local["local: LocalStore → localStorage"]
    Geo["navigator.geolocation + demo campus"]
    Speech["Web Speech API"]
    Mock["MockAiService (rules)"]
    InApp["In-app reminders"]
    LocalShare["/add/[handle] (local)"]
    Future["future: Supabase · Anthropic API · Web Push"]
  end

  Screens --> Hooks
  Hooks --> Store
  Hooks --> Services
  Store -. subscribes .-> Repos
  Repos --> Local
  Loc --> Geo
  Voice --> Speech
  AI --> Mock
  Notif --> InApp
  Share --> LocalShare
  Services -. swap in index.ts .-> Future
```

Screens never call browser APIs or storage directly: they call hooks, hooks call `services.*`, and `src/services/index.ts` is the only file that decides which implementation backs each interface. The longer version is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Routes

| Route | Screen |
| --- | --- |
| `/` | People: search, chips, reach-out banner, heads-up card, recently met, gear (settings + demo menu) |
| `/people/[id]` | Profile: reach-out card, how you met, interests, private notes, self-added bio and links, add note / edit / cadence / life event / delete |
| `/people/[id]/nudge` | Reach out: suggested messages or give-first help, Send in Messages / Snooze / Done |
| `/capture` | New person by voice or text with AI-filled form |
| `/mixer`, `/mixer/review` | Event session with a quick-capture queue, then review one at a time |
| `/map` | OpenStreetMap of everyone, grouped into place pins, filters, locate me |
| `/timeline` | Week / Month / Semester, grouped by day and place |
| `/network` | Force-directed graph with clusters, connections and suggested intros |
| `/intro/[a]/[b]` | Double opt-in intro with an editable message and status per person |
| `/notifications`, `/settings/reminders` | Due reach-outs and life events; cadence defaults, by-closeness rules, quiet hours |
| `/recap` | Heads up before an event: recap, open loops, easy openers |
| `/gather` | Plan something: AI-ranked guests across circles, shareable invite |
| `/add-me`, `/add/[handle]` | Your QR code, and the public page the other person fills in |
| `/privacy` | Promises, face lock, export, delete a person or everything |

## Integration points

Every external capability is an interface in `src/services/` with a local or mock implementation today. `NEXT_PUBLIC_DATA_MODE` (in `.env.local`, default `local`) selects the set in `src/services/index.ts`; adding `"supabase"` there is the only code change needed to point the whole app at a real backend.

| Interface | Today (`local`) | Real service it stands in for |
| --- | --- | --- |
| Repositories (`People`, `Intro`, `Gathering`, `Settings`, `Mixer`, `Reminder`) | `LocalStore`: one JSON document in `localStorage` (`recall.v1`) | Supabase (Postgres with row-level security) or any API |
| `LocationService` | `navigator.geolocation`, falling back to the demo campus; MOCK reverse-geocode | Mapbox / Google geocoding for place labels |
| `VoiceService` | Web Speech API | Hosted speech-to-text (Deepgram, Whisper) |
| `AiService` | MOCK rule-based parsing, openers, intro reasons, guest ranking | Anthropic API (Claude) via a server route; key in `ANTHROPIC_API_KEY` |
| `NotificationService` | MOCK in-app reminders derived from `nextReachOutAt` | Web Push (service worker) + a scheduler |
| `ShareService` | MOCK local `/add/<handle>` link writing to the same store | Hosted public page with signed, expiring links |
| `MessagingService` | `sms:` links, clipboard, Web Share | Unchanged (device capabilities) |
| `BackupService` | JSON export as a browser download | Unchanged, or server-side export |
| `PwaService` | Registers `public/sw.js` in production | Unchanged |
| `AuthService` | MOCK sign-in: any credentials or provider button sign in as the demo owner; session in memory, so every launch asks again | Supabase Auth, Clerk or Auth.js with Apple and Google |

Placeholders for the future keys are in `.env.example`. Never commit real keys.

## Deploy

Production runs on Vercel at <https://recall-delta-woad.vercel.app>, project `recall`, connected to this GitHub repo: every merge to `main` deploys to production and every pull request gets a preview URL in its checks. The app has no secrets in `local` mode, so there is nothing to configure.

To deploy a copy of your own:

1. In Vercel: **Add New → Project → Import** your fork → **Deploy**. Framework preset: Next.js; no build settings to change. Or from a terminal: `npx vercel link` then `npx vercel --prod`.
2. `NEXT_PUBLIC_DATA_MODE=local` is the default, so no environment variables are needed.
3. Open the production URL on a phone and use the browser's **Add to Home Screen**: the manifest and icons make it install as an app, and the service worker caches the shell so it opens offline.
4. The `<project>-<team>.vercel.app` alias is behind Vercel's team SSO by default; share the plain `<project>-<hash>.vercel.app` production domain (or add your own) so the demo is public.

## Roadmap

From the "Later" plan:

- Real backend (Supabase) with sign-in, so a notebook follows you across devices.
- Claude-powered capture parsing, openers and intro reasons, behind a server route.
- Web Push reminders with quiet hours honoured server-side.
- Calendar integration so "Heads up" uses your real events instead of the demo one.
- Hosted add-me links that expire, and a real share sheet for gather invites.
- Import from contacts and photos of business cards.
- Multi-notebook (school, work) and export to CSV.

## Privacy principles

- **Only you see your notes.** People you add never see what you wrote about them.
- **No one is told you added them**, unless they added themselves with your QR code.
- **Intros need two yeses.** Nothing is shared between friends without both agreeing.
- **You dictate your own notes.** Recall never records other people's conversations.
- **Your data is yours.** Export everything as JSON, delete a person in two taps, or delete everything. Deleted means gone, not hidden.

## Contributing

Branch from `main` (`feat/<name>`), keep commits small, make lint / typecheck / tests / build / e2e pass, and open a pull request with `gh pr create`. Details in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © Abraham Ly
