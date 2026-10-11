# Services

Every capability that will later need a real service (backend, geolocation, speech, AI, notifications, sharing) is defined here as a TypeScript interface with a mock or browser-based implementation.

Rules:

- Screens and components import from `src/services/` only — never call browser APIs or storage directly.
- Simulated behaviour is marked with a `MOCK:` comment at the point it happens.
- `NEXT_PUBLIC_DATA_MODE=local` (see `.env.example`) selects the seeded demo implementations.
