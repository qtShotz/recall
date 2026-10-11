# Contributing

Thanks for helping with Recall. It is a demo prototype, so the bar is "clickable, honest about what's simulated, and green in CI".

## Workflow

1. Branch from `main`: `git checkout -b feat/<short-name>` (or `fix/`, `docs/`).
2. Keep commits small and conventional: `feat: …`, `fix: …`, `docs: …`, `test: …`.
3. Before pushing, all of these must pass:

   ```bash
   npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e
   ```

4. Push and open a pull request with `gh pr create`. The template asks for a summary, how to test it, and screenshots for UI changes.
5. CI runs the same checks plus the Playwright smoke tests. A maintainer merges.

## Ground rules

- **Services, not browser APIs.** Anything that needs a real backend, geolocation, speech, AI, notifications, sharing or storage goes through an interface in `src/services/`. Screens and hooks import from `@/services` only.
- **Label what's fake.** Simulated behaviour carries a `MOCK:` comment where it happens, and ideally a `<MockBadge>` in the UI.
- **One file per screen** in `src/app/`; small pieces in `src/components/`; pure logic with tests in `src/domain/`.
- **Accessible by default:** real buttons and links, 44px targets, visible focus, labels on every input, no emoji (icons only).
- **Never commit secrets**, `.env*` files (except `.env.example`), `node_modules` or build output.
- If you add a route, command or integration point, update `README.md` in the same PR.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the service layer fits together.
