# PayTrace

PayTrace helps company support and engineering teams find out why a paid order is stuck.

`/login` is the public page: signing in on the first screen, and what PayTrace is below it. `/dashboard`, `/payments`, `/investigations`, `/mapping` and `/connection` need a login and show made-up sample data. The last two are for admins only.

- [DESIGN.md](DESIGN.md) describes the design every page uses, and the parts to build with.
- [DECISIONS.md](DECISIONS.md) explains why the frontend is built this way.
- [SECURITY.md](SECURITY.md) holds the security rules, how each is checked, and the known gaps.
- [DEPLOYMENT.md](DEPLOYMENT.md) explains Docker, the checks on GitHub and publishing.
- [CLAUDE.md](CLAUDE.md) holds the rules Claude Code follows in this project.

## Run it

You need a Node.js LTS version, 22 or newer.

```sh
npm install
cp .env.example .env.local
npm run dev
```

Set `MOCK_AUTH=true` in `.env.local` to work without FastAPI, then open http://localhost:3000.

To use the real backend, set these in `.env.local` and restart `npm run dev`. Leave out `/api/v1`
and a slash at the end, because the frontend adds the path itself.

```sh
API_URL=http://localhost:8010
MOCK_AUTH=false
```

Then start the backend in the `PayTraceBackend` folder:

```sh
docker compose up -d --wait
uv run python -m app --reload
```

http://localhost:8010/ready shows `{"status":"ok"}` when it is up. There is no sign up, so create an
account there first:

```sh
uv run python -m app.cli create-company "Shop A"
uv run python -m app.cli create-user --company-id <id it printed> --email ana@shop-a.test
```

This address works only on your own computer. A hosted backend needs its `https://` address.

| Setting | Meaning |
| --- | --- |
| `API_URL` | Base URL of FastAPI, such as `http://localhost:8010` |
| `MOCK_AUTH` | `true` uses the fake accounts below. Not allowed in production. |
| `ALLOW_SAMPLE_DATA` | `true` shows the made-up dashboard data in production too. Otherwise the pages say that no data is connected. |
| `FRONTEND_PROXY_SECRET` | Proves to FastAPI that the visitor's address comes from this server. Same value as in the backend, at least 32 characters. Required in production. |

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
| `npm test` | Runs the unit tests, builds, then runs the browser tests. Needs Google Chrome. |
| `npm run test:unit` | Only the unit tests |
| `npm run test:e2e` | Only the browser tests, against the last build |
| `npm run docker:build` | Builds the Docker image |
| `npm run test:image` | Runs the browser tests against the Docker image |
| `npm run build` | Builds for production |
| `npm start` | Runs the production build. Set `MOCK_AUTH=false` and `FRONTEND_PROXY_SECRET` first, or it stops at once. |
| `npm run check:secrets` | Looks for secrets in all files and the whole git history |

Run lint, typecheck and test before pushing. The tests use made-up data and only this computer.

## The visitor's address

FastAPI limits logins per visitor, but it sees only this server. So `POST /api/v1/auth/login`, and no
other request, also sends `X-PayTrace-Client-IP` and `X-PayTrace-Proxy-Secret`.

The address is the last entry of `X-Forwarded-For`. **This is right only behind exactly one load
balancer that adds the visitor's address to the end.**

| Hosting | Result |
| --- | --- |
| No load balancer | A visitor can choose the address and avoid the limit |
| One | Right |
| Two, such as a CDN in front of a load balancer | All visitors behind the CDN share its address and block each other |

Check this before production, and change `features/auth/server/getClientAddress.ts` if it differs.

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

GitHub runs `.github/workflows/checks.yml` on every push and pull request: types, lint, tests,
build, packages, secrets and the Docker image. DEPLOYMENT.md explains it, and how to block a merge
when it fails.

`git commit --no-verify` skips the hooks, so also keep secret scanning and push protection on in
the GitHub repository settings.

## Folder structure

```text
app/              URLs only. Connects each route to a feature.
features/auth/    Everything about signing in
  components/     What the user sees
  client/         Logic that runs in the browser
  server/         Logic that runs only on the server
features/marketing/ The public sections below the sign-in form
components/       The design system: UI used by every feature
config/           Environment variables
lib/              Helpers that belong to no feature
scripts/          Checks run from the command line
tests/            Unit tests, browser tests and a made-up FastAPI
```

## What each file does

### Routes: `app/`

| File | Job |
| --- | --- |
| `page.tsx` | `/` sends visitors to `/login` |
| `login/page.tsx` | `/login` places the header, form, side panel, sections and footer |
| `login/page.module.css` | The first screen in one or two columns, and the space between sections |
| `(private)/layout.tsx` | Frame around every signed-in page: menu, account, sign out, width and spacing. `(private)` is not part of the address. |
| `(private)/dashboard/page.tsx` | `/dashboard`, the overview |
| `(private)/payments/page.tsx` | `/payments` |
| `(private)/investigations/page.tsx`, `[id]/page.tsx` | `/investigations`, and the report about one order |
| `(private)/mapping/page.tsx`, `connection/page.tsx` | `/mapping` and `/connection`. Admins only. |
| `next.config.ts` (main folder) | Sends `/about`, `/help` and the other sections to that part of `/login` |
| `api/login/route.ts` | `POST /api/login`, the address the form calls |
| `api/logout/route.ts` | `POST /api/logout`, removes the session cookie |
| `not-found.tsx` | Page for addresses that do not exist |
| `layout.tsx` | HTML shell and fonts |
| `globals.css` | All colours, fonts, sizes, spacing and radius, plus resets |
| `icon.svg` | Browser tab icon |

### Signing in: `features/auth/`

| File | Job |
| --- | --- |
| `components/LoginForm/` | The sign-in form: fields, show/hide password, button and error messages |
| `components/LoginSidePanel/` | Headline, summary and the example order |
| `components/AiExplanation/` | Example AI explanation, joined to the failed step by a line. Fixed text, no AI runs here. |
| `components/LogoutButton/` | Signs out, or says that it failed |
| `components/SessionGuard/` | Reloads old pages after someone signs in or out |
| `client/validateCredentials.ts` | Checks the fields and gives the message under each |
| `client/requestLogin.ts` | Calls `/api/login` and picks the message for each status |
| `client/requestLogout.ts` | Calls `/api/logout` |
| `client/sessionChange.ts` | Full page load after signing in or out, and tells other tabs |
| `server/requireSession.ts` | Session check that every private page calls first |
| `server/parseCredentials.ts` | Checks the incoming request |
| `server/getClientAddress.ts` | Finds the visitor's IP address |
| `server/authenticate.ts` | Chooses FastAPI or the mock |
| `server/fastApiLogin.ts` | Calls FastAPI and checks its answer |
| `server/mockLogin.ts` | Fake accounts for development |
| `server/authResult.ts` | Type returned by both login methods |
| `types.ts` | Types used by both browser and server |

### Public page: `features/marketing/`

| File | Job |
| --- | --- |
| `content.ts` | Section names and links, and the contact email address |
| `components/SiteHeader/` | Header with links that stays at the top |
| `client/currentSection.ts` | Finds the section being read and keeps the address the same |
| `components/SectionLinks/` | The links in the header, with the current one marked. Runs in the browser. |
| `components/ScrollLine/` | The line that draws itself down the page while scrolling |
| `components/MobileMenu/` | Menu button and list for small screens. Runs in the browser. |
| `components/SignInLink/` | "Sign in" in the header when the form is out of view. Runs in the browser. |
| `components/Section/` | Heading, text and layout shared by every section |
| `components/FeatureCard/` | Card with an icon, for Problem and Product |
| `components/ProblemSection/` and the other sections | One section each, with its text |
| `components/SiteFooter/` | Logo, links and year |

### Dashboard: `features/overview/`, `payments/`, `investigations/`, `mapping/` and `connections/`

Everything here shows made-up data. Buttons work in the browser only: nothing is read, sent or saved.

| File | Job |
| --- | --- |
| `overview/components/OverviewBoard/` | Title, period buttons, "Check again", totals and the path of the money |
| `overview/components/FlowDiagram/` | The animated path of all payments |
| `overview/components/AiSummary/` | Three texts about today. Fixed text, no AI runs here. |
| `overview/components/ProblemOrders/` | Table of orders that need attention |
| `overview/components/DayChart/` | Failed and successful payments per day |
| `overview/components/FailureReasons/`, `GatewayShares/`, `OrderUpdates/` | The three smaller cards |
| `payments/components/PaymentsBoard/` | Filters, search and list |
| `payments/components/PaymentDetails/` | The chosen payment, its path and its meaning |
| `investigations/client/useSteps.ts` | Plays the five steps one after the other |
| `investigations/components/InvestigationForm/` | Order number, steps and the link to the report |
| `investigations/components/StepTracker/` | The five steps, for the form and the report |
| `investigations/components/PastInvestigations/` | Table of earlier investigations |
| `investigations/components/PaymentEvents/`, `Explanation/`, `NextSteps/`, `AiLimits/`, `ReportSteps/` | The parts of the report |
| `mapping/components/MappingForm/` | The lists to match, the preview and "Save mapping" |
| `mapping/components/TableLinks/` | How the tables connect |
| `connections/components/ConnectionBoard/` | Title, "Test connection", sources and the safety test |
| `connections/components/ConnectionDiagram/`, `People/` | What goes where, and who has an account |

### Shared

| File | Job |
| --- | --- |
| `components/Header/` | Bar at the top of every page |
| `components/MainMenu/` | Menu of the signed-in pages, behind a button on small screens. Runs in the browser. |
| `components/PageTitle/` | Heading, sentence and buttons at the top of a dashboard page |
| `components/NoData/` | Notice when no data is connected |
| `components/Logo/` | PayTrace logo and its animation |
| `components/Card/` | Box for content, with a normal and a compact size |
| `components/CardHeading/`, `Columns/`, `StatCards/`, `DataTable/`, `ScrollBox/`, `HelpBox/` | Building blocks of the dashboard pages |
| `components/StatusChip/`, `Tag/`, `Spinner/`, `TextLink/`, `ToggleButton/`, `SelectField/` | Small dashboard parts |
| `components/TracePath/` | `Trace` plays an animated diagram, `TracePath` draws a line with a dot that follows it |
| `components/TraceCard/`, `Diagram/` | A card with "Replay the trace", and the frame and boxes of a diagram |
| `components/Timeline/` | The events of an order, joined by a line |
| `components/Button/` | Main action button, with a loading state |
| `components/ButtonLink/` | A link that looks like a button |
| `components/IconButton/` | Square button with only an icon |
| `components/TextField/` | Text input with label, icon and error message |
| `components/Alert/` | Red box for a problem with the whole form or page |
| `components/Icons/` | All line icons |
| `config/env.ts` | Reads `API_URL`, `MOCK_AUTH`, `FRONTEND_PROXY_SECRET` and `ALLOW_SAMPLE_DATA` |
| `lib/server/sample-data/` | Made-up dashboard data, and the functions that pages read it with |
| `lib/useTimers.ts` | Runs steps after a delay, and stops them when the page closes |
| `lib/prefersReducedMotion.ts`, `scrollIfBelow.ts`, `formatRupees.ts` | Small helpers for the browser and for amounts |
| `lib/AppError.ts` | Error class and the list of error codes |
| `lib/logError.ts` | Writes one line to the server log |
| `lib/sessionCookie.ts` | Sets, reads and removes the httpOnly cookie with the token |
| `lib/callFastApi.ts` | The only place that contacts FastAPI |
| `lib/getPrivate.ts` | Reads private data as the signed-in user |
| `lib/isSameOrigin.ts` | Says whether a request came from our own pages |
| `proxy.ts` | Runs before every request: Origin check and Content-Security-Policy |
| `instrumentation.ts` | Stops the server if a setting is unsafe, such as mock mode in production |

### Setup

| File | Job |
| --- | --- |
| `package.json`, `package-lock.json` | Commands and exact package versions |
| `tsconfig.json` | TypeScript settings, strict mode on |
| `eslint.config.mjs` | Lint rules, including security rules |
| `playwright.config.ts` | Settings for the browser tests |
| `tests/support/register.cjs` | Lets Node run the TypeScript unit tests |
| `tests/support/mockFastApi.cjs` | Made-up FastAPI with two shops |
| `.github/workflows/checks.yml` | Checks that GitHub runs on every change, and publishing |
| `.github/workflows/release.yml` | The only way to production, by hand and with approval |
| `.github/workflows/monitor.yml` | Daily scan for new problems |
| `.github/rulesets/main.json` | Rule that protects `main`. Import it once on GitHub. |
| `.github/trivy/Dockerfile` | Exact version of the image scanner |
| `scripts/check-release.sh` | Decides whether a commit may go live |
| `scripts/smoke-image.sh`, `scripts/scan-image.sh` | Start an image and try it, and scan it |
| `scripts/check-sarif.mjs` | Fails the build if CodeQL found a high risk |
| `.github/dependabot.yml` | Weekly pull requests with newer versions |
| `Dockerfile`, `.dockerignore` | The production image, and what may go into it |
| `compose.yml` | Runs the image on your computer |
| `playwright.image.config.ts`, `tests/image/` | Tests against the image |
| `scripts/check-design.mjs` | Fails if a file breaks the design rules |
| `.githooks/pre-commit`, `.githooks/pre-push` | Checks that git runs before a commit and a push |
| `scripts/check-secrets.mjs` | Finds passwords, keys and tokens before they reach git |
| `next.config.ts` | Next.js settings and the fixed security headers |
| `.env.example` | Template for `.env.local`, which is never committed |
| `AGENTS.md` | Written by Next.js for coding assistants |

## Path of a login

1. `LoginForm` reads the fields, and `validateCredentials` checks them.
2. `requestLogin` sends them to `POST /api/login`.
3. `route.ts` runs `parseCredentials` and `getClientAddress`, then `authenticate`.
4. `authenticate` uses `fastApiLogin` or `mockLogin`.
5. If the login is correct, `sessionCookie` stores the token and the browser goes to `/dashboard`.
6. If not, `requestLogin` picks a message and `LoginForm` shows it.

## Finding an error

When the page says "PayTrace is unavailable", look in the server log for a line like
`[auth] FASTAPI_TIMEOUT: No answer within 10 seconds.`

| Code | Likely cause | Open |
| --- | --- | --- |
| `CONFIG_API_URL_MISSING` | `API_URL` is not set | `config/env.ts` |
| `CONFIG_PROXY_SECRET_MISSING` | `FRONTEND_PROXY_SECRET` is not set in production; the server stops at startup | `config/env.ts` |
| `CONFIG_PROXY_SECRET_INVALID` | It has fewer than 32 characters or a space; the server stops at startup | `config/env.ts` |
| `CONFIG_SAMPLE_DATA_OFF` | A page read sample data in production without `ALLOW_SAMPLE_DATA=true` | The page, which must check `isSampleDataAllowed` first |
| `CONFIG_MOCK_IN_PRODUCTION` | `MOCK_AUTH=true` in production; the server stops at startup | `config/env.ts` |
| `FASTAPI_UNREACHABLE` | FastAPI is down or `API_URL` is wrong | `lib/callFastApi.ts` |
| `FASTAPI_TIMEOUT` | FastAPI took longer than 10 seconds | `lib/callFastApi.ts` |
| `FASTAPI_BAD_STATUS` | FastAPI answered with an unexpected status | `fastApiLogin.ts` for a login, `lib/getPrivate.ts` for a page |
| `FASTAPI_BAD_RESPONSE` | The answer does not have the expected fields | `fastApiLogin.ts` for a login, `requireSession.ts` for a page |
| `UNEXPECTED` | A bug in our code | `app/api/login/route.ts`, then follow the path above |

The mock account `down@paytrace.test` shows the same message on purpose and logs nothing.

| Problem on the page | Open |
| --- | --- |
| Every login or logout gets a 403 | `lib/isSameOrigin.ts`. A load balancer must pass on the original `Host`. |
| A script or style is blocked | `proxy.ts` |
| Wrong message under a field | `features/auth/client/validateCredentials.ts` |
| Wrong message above the fields | `features/auth/client/requestLogin.ts` |
| Colour, font or spacing | `app/globals.css`, then the component's CSS Module |
| Columns or page layout | `app/login/page.module.css` |
