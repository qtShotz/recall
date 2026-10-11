# Recall — project rules

Working name "Recall": a private notebook for the people you meet. Capture someone right after meeting them (name, when, where, how, who introduced you, interests, notes). The app shows them on a map and timeline, reminds you to reach out, suggests what to say based on interests, shows how friends connect, and suggests introductions. It is NOT a social feed: no followers, no public profiles, notes are private.

The app name lives in ONE constant: `src/config.ts` (`APP_NAME`).

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · ESLint · Vitest · lucide-react · `src/` directory.

## This is a prototype for demos

- Everything must be clickable and feel real, using seeded demo data.
- Mobile-first: design for a 390px-wide phone. On desktop, the app is centered in a phone-shaped frame (~390x844, rounded corners, soft shadow) on a neutral background (`src/components/PhoneFrame.tsx`).
- Anything that will later need a real service (backend, geolocation, speech, AI, notifications, sharing) MUST go through an interface in `src/services/` with a mock or browser-based implementation today. Screens never call browser APIs or storage directly.
- Never fake things silently: where something is simulated, label it in code with a `MOCK:` comment.

## Visual style (match the screenshots in `design/`)

Colors (defined as CSS variables / Tailwind tokens in `src/app/globals.css`):

| Token           | Hex       |
| --------------- | --------- |
| ink             | `#111827` |
| muted           | `#5B6475` |
| background      | `#F4F6FA` |
| card            | `#FFFFFF` |
| line            | `#E3E7EF` |
| brand (teal)    | `#0B7A6B` |
| brand tint      | `#DDF3EF` |
| brand dark text | `#064E44` |
| amber           | `#F4B740` |
| amber tint      | `#FFF4DA` |
| amber text      | `#7A5200` |

Avatar pastels (bg / text): `#C9E4F7/#0B3B5E`, `#F7D6D6/#5E1B1B`, `#E2D9F5/#2F1B5E`, `#D6F0D9/#14461B`, `#FBE5C8/#5E3A0B`. Avatars show initials.

Fonts: Bricolage Grotesque (600, 700) for headings, DM Sans (400, 500, 700) for body, loaded with `next/font`.

Shapes: cards with 1px `line` border and 18–22px radius; pill buttons (primary = ink background, white text); chips are pills; bottom tab bar with 5 items (People, Map, raised teal + button, Timeline, Network).

## Quality rules

- Real `<button>` and `<a>`/`<Link>` elements, visible focus states, 44px minimum touch targets, `aria-label` on icon-only buttons.
- No emoji in the UI. Inline SVG or lucide-react icons only.
- Keep components small and in `src/components/`. One file per screen in `src/app/`.
- After each task: run `npm run typecheck` and `npm run lint`, fix errors, and tell the user what to click to test it.

## Git rules (every prompt)

- Work on a `feat/<short-name>` branch, never on `main`.
- Small commits with clear messages: `feat: ...`, `fix: ...`, `docs: ...`, `test: ...`.
- Before finishing: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` must pass. Then push the branch and open a PR with `gh pr create` (title, summary, how to test). Give the PR link and stop; the user merges.
- Keep `README.md` accurate: if a task adds a route, command or integration point, update the README in the same PR.
- Never commit `.env` files, keys, `node_modules` or build output.
