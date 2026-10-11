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

| Route | Screen                                 |
| ----- | -------------------------------------- |
| `/`   | Placeholder home (People screen later) |

## Configuration

Copy `.env.example` to `.env.local`. The app name lives in `src/config.ts`. Anything that will later talk to a real service goes through an interface in `src/services/`.

Design references live in `design/`.
