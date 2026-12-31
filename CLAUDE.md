# PayTrace

Next.js App Router frontend, TypeScript strict mode, normal CSS. The public page with login (`/login`) and a dashboard with sample data exist.

@AGENTS.md

Read and follow SECURITY.md before changing any code. Never weaken a rule or a security test without asking me first.

Read `DESIGN.md` before building or changing any UI. Read `README.md` for the folder map and error codes, and `DECISIONS.md` before changing
structure, login or styling.

## Where code goes

- `app/`: routes only, no logic.
- `features/<name>/`: `components/`, `client/` (browser) and `server/` (server only).
- `components/`: the design system. Use `Card`, `Button`, `ButtonLink`, `IconButton`, `TextField`, `Alert`,
  `Timeline`, `Icons`, `Header` and `Logo` instead of writing new versions.
- `config/env.ts`: the only place that reads `API_URL`, `MOCK_AUTH`, `FRONTEND_PROXY_SECRET` and `ALLOW_SAMPLE_DATA`.
- `lib/server/sample-data/`: made-up dashboard data. Pages read it only through its functions.
- `lib/`: helpers that belong to no feature. Call FastAPI only through `getPrivate` or `callFastApi`.
- `tests/`: `unit/`, `e2e/` (browser) and `support/`.
- Features do not import from `app/` or from each other.

## Rules

- Every page and component follows `DESIGN.md`, including dashboards. The login page is the reference.
- Start every file in a `server/` folder with `import "server-only"`.
- Never put a real password, key or token in any file that git tracks. Never use `--no-verify`,
  and use `secret-scan: allow` only for made-up values.
- Start every private page, route handler and server action with `await requireSession()`.
- Never log the password or token, return the token to the browser, or use localStorage for it.
- For failures on our side, throw `AppError`. Add a new code to `lib/AppError.ts` and to the
  table in `README.md`.
- No Tailwind, Sass, CSS-in-JS, UI kit, state library or auth library.
- No inline styles or `!important`. Colours only as variables in `app/globals.css`.
- Each component has its own folder with its CSS Module beside it.
- Text contrast is at least 4.5:1, and keyboard focus stays visible.
- Give every function a comment saying what it does, and why where that is not obvious. Update
  the comment when the code changes.

## Before finishing

- Run `npm run lint`, `npm run typecheck` and `npm test`, which also builds.
- After changing the Dockerfile, `next.config.ts` or a top-level folder, also run
  `npm run docker:build && npm run test:image`.
- Update `README.md` if files were added, moved or removed, `DESIGN.md` if a shared
  component or variable changed, and `DECISIONS.md` if a decision changed.
