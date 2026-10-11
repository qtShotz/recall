# Recall

A private notebook for the people you meet — capture someone right after meeting them, then see them on a map and timeline, get reminders to reach out, and discover how your friends connect.

**Status: work in progress.** This is a clickable prototype running on seeded demo data.

## Develop

```bash
npm install
npm run dev
```

Open http://localhost:3000. On desktop the app renders inside a phone-shaped frame.

## Commands

| Command             | What it does                 |
| ------------------- | ---------------------------- |
| `npm run dev`       | Start the dev server         |
| `npm run lint`      | ESLint                       |
| `npm run typecheck` | TypeScript (`tsc --noEmit`)  |
| `npm test`          | Unit tests (Vitest)          |
| `npm run build`     | Production build             |

## Routes

| Route          | Screen                                                                   |
| -------------- | ------------------------------------------------------------------------ |
| `/`            | People (home): search, chips, reach-out banner, heads-up, recently met   |
| `/map`         | Leaflet/OpenStreetMap of everyone you've met, grouped into place pins; search, Last 30 days / Same day / By interest, locate me, place sheet |
| `/capture`     | New person: voice or typed capture, AI-filled form, save → profile (full screen) |
| `/mixer`       | Mixer mode: event session, live timer, quick "Name, one thing" queue (full screen) |
| `/mixer/review` | Walks the mixer queue one person at a time and saves each (full screen) |
| `/timeline`    | Week / Month / Semester timeline grouped by day and place; `?place=` pre-filters (linked from the map) |
| `/network`     | d3-force SVG graph: You in the centre, people coloured by cluster, met/connected edges, dashed "never met" suggestions, possible-intro card |
| `/intro/[a]/[b]` | Double opt-in intro: why, how it works, editable message, Send to both, status pills, connected / passed states; demo-only "Simulate replies" (full screen) |
| `/people/[id]` | Person profile: reach-out card, how you met, interests, private notes, self-added bio and links, add note / edit / cadence / life event / delete |
| `/people/[id]/nudge` | Reach out: suggested messages (or give-first help for an upcoming life event), Send in Messages / Snooze / Done (full screen) |
| `/notifications` | Bell list: due reach-outs, upcoming and recent life events, general reminders |
| `/settings/reminders` | Default cadence, cadence by closeness (reschedules everyone), idea/digest/quiet-hours toggles, live preview |
| `/recap`       | "Heads up" before you run into someone: demo event (MOCK), quick recap, open loops, easy openers, also-likely-there, and the Show recaps setting |
| `/gather`      | Plan something: prompt → people who'd click (AI-ranked with reasons), Mixes N circles, group size, Send N invites → shareable message (MOCK, full screen) |
| `/add-me`      | My side: QR code + link (copy / Web Share), what they fill in, See their view, Added themselves today (full screen) |
| `/add/[handle]` | The other person's public page (no app chrome): name, interests, 160-char bio, links/contact with light validation, privacy box, Share with Abe → confirmation with Edit my info / Remove me (MOCK: saves to the local notebook) |

The bottom tab bar is hidden on full-screen flows; the list is `FULL_SCREEN_ROUTES` in `src/config.ts`. Placeholders render a "Coming next" page so nothing is a dead click.

## Configuration

Copy `.env.example` to `.env.local`. The app name lives in `src/config.ts`.

`NEXT_PUBLIC_DATA_MODE` selects the service implementations (default `local`). Only `local` exists today: seeded demo data in `localStorage` under the key `recall.v1`, with mock AI, in-app reminders and a local share link.

## Architecture

| Folder                  | What lives there                                                                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `src/domain/`           | Types (`Person`, `Intro`, `Gathering`, `Settings`, `NudgeSuggestion`) and pure logic such as due-date helpers        |
| `src/services/`         | One interface per concern (repositories, location, voice, AI, notifications, share, messaging) plus today's implementations |
| `src/services/index.ts` | The composition root. The only place that picks implementations; future `supabase` / `claude` backends register here |
| `src/hooks/`            | `usePeople`, `usePerson`, `useSettings`, `useNudges`, `useIntros` — a zustand cache that re-renders on any write     |
| `src/components/`       | Small UI pieces; `src/app/` holds one file per screen                                                                |

Screens never call browser APIs or storage directly. Simulated behaviour is marked with a `MOCK:` comment. See `src/services/README.md` for the full table.

Design references live in `design/`.
