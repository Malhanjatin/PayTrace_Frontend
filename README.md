# PayTrace

PayTrace helps company support and engineering teams find out why a paid order is stuck.

Only the login page exists so far. `/dashboard` is a placeholder and is not protected yet:
anyone can open it without signing in.

- [DESIGN.md](DESIGN.md) describes the design every page uses, and the parts to build with.
- [DECISIONS.md](DECISIONS.md) explains why the frontend is built this way.
- [CLAUDE.md](CLAUDE.md) holds the rules Claude Code follows in this project.

## Run it

You need a Node.js LTS version, 22 or newer.

```sh
npm install
cp .env.example .env.local
npm run dev
```

Set `MOCK_AUTH=true` in `.env.local` to work without FastAPI, then open http://localhost:3000.

| Setting | Meaning |
| --- | --- |
| `API_URL` | Base URL of FastAPI, such as `http://localhost:8000` |
| `MOCK_AUTH` | `true` uses the fake accounts below. Not allowed in production. |

| Mock email | Password | Result |
| --- | --- | --- |
| `demo@paytrace.test` | `paytrace-demo` | Signs in |
| `limited@paytrace.test` | anything | Too many attempts |
| `down@paytrace.test` | anything | PayTrace is unavailable |
| anything else | anything | Email or password is incorrect |

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run lint` | Checks code rules, and design rules with `scripts/check-design.mjs` |
| `npm run typecheck` | Checks types |
| `npm run build` | Builds for production |
| `npm start` | Runs the production build. Set `MOCK_AUTH=false` first. |
| `npm run check:secrets` | Looks for secrets in all files and the whole git history |

Run lint, typecheck and build before pushing. There are no automated tests yet.

## Security checks before every commit and push

`npm install` turns on the git hooks in `.githooks/`. They need no other setup.

| When | What is checked |
| --- | --- |
| `git commit` | Secrets in the changes, then code and design rules |
| `git push` | Secrets in every new commit, known security problems in packages, then types |

If a check fails, git stops and shows the file and line, but never the secret itself.

- **Real secrets** go in `.env.local`, which git ignores. Never start their name with
  `NEXT_PUBLIC_`, because Next.js sends those values to the browser.
- **A secret that was already pushed is leaked**, even if you delete it. Make a new key and cancel
  the old one first.
- **A false alarm:** add `secret-scan: allow` in a comment on that line.

`git commit --no-verify` skips the hooks, so also keep secret scanning and push protection on in
the GitHub repository settings.

## Folder structure

```text
app/              URLs only. Connects each route to a feature.
features/auth/    Everything about signing in
  components/     What the user sees
  client/         Logic that runs in the browser
  server/         Logic that runs only on the server
components/       The design system: UI used by every feature
config/           Environment variables
lib/              Helpers that belong to no feature
scripts/          Checks run from the command line
```

## What each file does

### Routes: `app/`

| File | Job |
| --- | --- |
| `page.tsx` | `/` sends visitors to `/login` |
| `login/page.tsx` | `/login` places the logo, form and side panel |
| `login/page.module.css` | Two columns on wide screens, one on small screens |
| `dashboard/layout.tsx` | Frame around every dashboard page: logo, width and spacing |
| `dashboard/page.tsx` | `/dashboard` placeholder |
| `api/login/route.ts` | `POST /api/login`, the address the form calls |
| `layout.tsx` | HTML shell and fonts |
| `globals.css` | All colours, fonts, sizes, spacing and radius, plus resets |
| `icon.svg` | Browser tab icon |

### Signing in: `features/auth/`

| File | Job |
| --- | --- |
| `components/LoginForm/` | The sign-in form: fields, show/hide password, button and error messages |
| `components/LoginSidePanel/` | Headline, summary and the example order |
| `components/AiExplanation/` | Example AI explanation, joined to the failed step by a line. Fixed text, no AI runs here. |
| `client/validateCredentials.ts` | Checks the fields and gives the message under each |
| `client/requestLogin.ts` | Calls `/api/login` and picks the message for each status |
| `server/parseCredentials.ts` | Checks the incoming request |
| `server/authenticate.ts` | Chooses FastAPI or the mock |
| `server/fastApiLogin.ts` | Calls FastAPI and checks its answer |
| `server/mockLogin.ts` | Fake accounts for development |
| `server/sessionCookie.ts` | Stores the token in an httpOnly cookie |
| `server/authResult.ts` | Type returned by both login methods |
| `types.ts` | Types used by both browser and server |

### Shared

| File | Job |
| --- | --- |
| `components/Header/` | Bar at the top of every page |
| `components/Logo/` | PayTrace logo and its animation |
| `components/Card/` | Box for content, with a normal and a compact size |
| `components/Timeline/` | The events of an order, joined by a line |
| `components/Button/` | Main action button, with a loading state |
| `components/IconButton/` | Square button with only an icon |
| `components/TextField/` | Text input with label, icon and error message |
| `components/Alert/` | Red box for a problem with the whole form or page |
| `components/Icons/` | All line icons |
| `config/env.ts` | Reads `API_URL` and `MOCK_AUTH` |
| `lib/AppError.ts` | Error class and the list of error codes |
| `lib/logError.ts` | Writes one line to the server log |
| `instrumentation.ts` | Startup check that mock mode is off in production |

### Setup

| File | Job |
| --- | --- |
| `package.json`, `package-lock.json` | Commands and exact package versions |
| `tsconfig.json` | TypeScript settings, strict mode on |
| `eslint.config.mjs` | Lint rules |
| `scripts/check-design.mjs` | Fails if a file breaks the design rules |
| `.githooks/pre-commit`, `.githooks/pre-push` | Checks that git runs before a commit and a push |
| `scripts/check-secrets.mjs` | Finds passwords, keys and tokens before they reach git |
| `next.config.ts` | Next.js settings |
| `.env.example` | Template for `.env.local`, which is never committed |
| `AGENTS.md` | Written by Next.js for coding assistants |

## Path of a login

1. `LoginForm` reads the fields, and `validateCredentials` checks them.
2. `requestLogin` sends them to `POST /api/login`.
3. `route.ts` runs `parseCredentials`, then `authenticate`.
4. `authenticate` uses `fastApiLogin` or `mockLogin`.
5. If the login is correct, `sessionCookie` stores the token and the browser goes to `/dashboard`.
6. If not, `requestLogin` picks a message and `LoginForm` shows it.

## Finding an error

When the page says "PayTrace is unavailable", look in the server log for a line like
`[auth] FASTAPI_TIMEOUT: No answer within 10 seconds.`

| Code | Likely cause | Open |
| --- | --- | --- |
| `CONFIG_API_URL_MISSING` | `API_URL` is not set | `config/env.ts` |
| `CONFIG_MOCK_IN_PRODUCTION` | `MOCK_AUTH=true` in production; every request gets a 500 | `config/env.ts` |
| `FASTAPI_UNREACHABLE` | FastAPI is down or `API_URL` is wrong | `features/auth/server/fastApiLogin.ts` |
| `FASTAPI_TIMEOUT` | FastAPI took longer than 10 seconds | `features/auth/server/fastApiLogin.ts` |
| `FASTAPI_BAD_STATUS` | FastAPI answered with an unexpected status | `features/auth/server/fastApiLogin.ts` |
| `FASTAPI_BAD_RESPONSE` | The answer has no valid `access_token` and `expires_in` | `features/auth/server/fastApiLogin.ts` |
| `UNEXPECTED` | A bug in our code | `app/api/login/route.ts`, then follow the path above |

The mock account `down@paytrace.test` shows the same message on purpose and logs nothing.

| Problem on the page | Open |
| --- | --- |
| Wrong message under a field | `features/auth/client/validateCredentials.ts` |
| Wrong message above the fields | `features/auth/client/requestLogin.ts` |
| Colour, font or spacing | `app/globals.css`, then the component's CSS Module |
| Columns or page layout | `app/login/page.module.css` |
