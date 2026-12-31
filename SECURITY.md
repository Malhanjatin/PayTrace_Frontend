# Security rules

PayTrace is a multi-tenant app that shows private payment data. One company must never see another
company's data. These rules are permanent. Never weaken a rule or a security test without asking
the project owner first.

## Login and session

- Keep the token only in an httpOnly, SameSite=Lax cookie, Secure in production. Never in localStorage, URLs, logs or browser code
- Check the session on the server for every private page, route handler and server action. Middleware alone is not enough
- Logout clears the cookie. A 401 sends the user to /login
- Show the same message for a wrong email and a wrong password

## Company isolation

- Never accept tenant_id from a URL, form, header or browser storage
- FastAPI decides access. Hiding something in the UI is not security
- Never share cached private data between users. Use no-store for private pages and API responses
- Clear all client-side data on logout and when the user changes

## Script injection (XSS)

- Treat order data, webhook errors, documents, URLs and AI reports as unsafe
- Show them as plain text. No dangerouslySetInnerHTML, innerHTML or eval
- If Markdown is ever needed, use a sanitizer and block raw HTML
- Allow only https and same-site links. Block javascript: and data: links

## Requests

- Check the Origin header on every POST, PUT, PATCH and DELETE, including login
- Never use GET to change data
- Route handlers call only the fixed API_URL. Never fetch a user-given URL
- After login, redirect only to paths inside this app
- Validate all input on the server, even if the browser checked it

## Browser headers

- Content-Security-Policy with nonces, no unsafe-eval in production, and frame-ancestors 'none'
- X-Content-Type-Options: nosniff, a strict Referrer-Policy, a minimal Permissions-Policy, and HSTS in production

## Secrets and errors

- No secrets in NEXT_PUBLIC_ variables, client components or git
- Never show stack traces, SQL, internal addresses or raw backend errors
- No public source maps in production
- MOCK_AUTH must stop the app from starting in production

## Packages

- Commit the lockfile, avoid unnecessary packages, and ask before adding any third-party script or analytics

## Status

This section is a record, not a rule. Update it when a check is added or removed.

Company isolation is **NOT PROVEN** for orders and reports, because they do not exist in FastAPI yet.
The login part does exist, and the backend tests isolation there for sessions only. The tests here
use a made-up FastAPI (`tests/support/mockFastApi.cjs`). They show that this app sends only the
user's own token and handles a 404 correctly.

| Area | Enforced in | Checked by |
| --- | --- | --- |
| Session on private pages | `features/auth/server/requireSession.ts` | `routes.test.ts`, `session.spec.ts` |
| Admin pages | `requireAdmin` in `requireSession.ts` | `sampleData.test.ts`, `dashboard.spec.ts` |
| Sample data off in production | `isSampleDataAllowed` in `config/env.ts` | `sampleData.test.ts`, `sampleData.spec.ts` |
| Token only in the cookie | `lib/sessionCookie.ts` | `session.spec.ts` |
| Logout and change of user | `app/api/logout/route.ts`, `features/auth/client/sessionChange.ts` | `session.spec.ts` |
| No tenant id, fixed address, no caching | `lib/getPrivate.ts`, `lib/callFastApi.ts` | `getPrivate.test.ts`, lint |
| Text never shown as HTML | React, `eslint.config.mjs` | `plainText.test.tsx`, `requests.spec.ts`, lint |
| Origin | `lib/isSameOrigin.ts`, `proxy.ts`, each route | `isSameOrigin.test.ts`, `requests.spec.ts` |
| Visitor's address and proxy secret | `getClientAddress.ts`, `fastApiLogin.ts`, `config/env.ts` | `getClientAddress.test.ts`, `fastApiLogin.test.ts`, `visitorAddress.spec.ts` |
| Browser headers | `proxy.ts`, `next.config.ts` | `requests.spec.ts` |
| Secrets in browser code, source maps, mock mode | `config/env.ts`, `instrumentation.ts` | `build.spec.ts`, `env.test.ts` |
| Docker image | `Dockerfile`, `.dockerignore` | `image.spec.ts`, `scripts/scan-image.sh` |
| Only tested, approved builds go live | `gate` in `checks.yml`, `release.yml`, `scripts/check-release.sh` | `pipeline.test.ts` |
| Mistakes in our own code | Lint, CodeQL | `checks.yml`, `scripts/check-sarif.mjs` |
| Secrets in git, packages | `.githooks/`, `scripts/check-secrets.mjs` | `.github/workflows/checks.yml` |

Not built yet, so not tested in a browser: order pages, webhook errors, AI reports, documents,
links from data and Markdown.

Known gaps:

- Logout removes the cookie, but the token stays valid in FastAPI until it expires. FastAPI needs
  an address that cancels it.
- The visitor's address is right only behind exactly one load balancer. The hosting is not chosen
  yet, so check this before production. The README explains it under "The visitor's address".
