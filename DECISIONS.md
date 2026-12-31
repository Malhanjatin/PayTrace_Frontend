# Frontend decisions

Why the PayTrace frontend is built the way it is. The [README](README.md) covers what each
file does. When a decision changes, update its entry here and say why.

## Structure

### 1. Code is grouped by feature

Everything about signing in is in `features/auth/`. With one folder per file type, a single
login bug would mean searching several folders. A new feature gets its own folder, such as
`features/orders/`.

**Rule:** features do not import from `app/` or from each other. Code that two features need
moves to `components/`, `config/` or `lib/`.

### 2. Browser and server code are in separate folders

`client/` runs in the browser and `server/` never does. Files in `server/` import
`server-only`, which makes the build fail if browser code uses them. This protects the token.

### 3. `app/` contains only routes

Next.js turns folders in `app/` into URLs. Keeping logic out of them means it can be moved or
reused without changing a URL. `app/` is at the top level, not in `src/`, because the project
brief named `app/globals.css` and `app/icon.svg`.

## Login and security

### 4. The browser never calls FastAPI directly

The form calls our own `/api/login`, which calls FastAPI. This keeps the token and `API_URL`
out of browser code. The cost is one extra step on each login.

### 5. The token is stored in an httpOnly cookie

Any script on the page can read `localStorage`. An httpOnly cookie cannot be read by scripts.
It is also SameSite=Lax, Secure in production, and expires with the token.

### 6. The login route accepts only JSON

Another website can make a browser submit a plain form to us, but not JSON without our
permission. The cost is that login does not work without JavaScript.

### 7. Login errors never say which field was wrong

Saying "unknown email" would let someone find out who has an account. FastAPI's 422 answer
shows the same message as 401.

### 8. Mock mode cannot run in production

`MOCK_AUTH=true` provides fake accounts, so the frontend can be worked on without the backend. In production they would let
anyone in, so the check runs at startup and again on every login. In production the server
stops at once. It used to stay up and answer with a 500, which is easier to miss.

### 9. Each server failure has its own code

Users see one simple message, while the log says exactly what broke. Unexpected errors are
logged by type only, because their text could contain user input.

## Design

### 10. Normal CSS with variables and CSS Modules

Required by the project brief. Colours, fonts, spacing and radius are variables in
`app/globals.css`, so the look can be changed in one place. Class names in a CSS Module cannot
clash with another component. The only colours outside `globals.css` are in `app/icon.svg`,
because an icon file cannot read them.

### 11. How the reference image became a login page

The first version followed the image closely: centred headline, large time tiles and separate
event cards. Decision 20 later simplified it. The dark background, the gradient italic line, the
four-step line that stops at the failure, and the blue button still come from the image.

### 12. Fonts are Inter and Instrument Serif

The image does not name its fonts. These are the closest Google Fonts found. `next/font` serves
them from our own site.

### 13. Colours are chosen for contrast first

The image's purple had a contrast of about 4.1:1, below the required 4.5:1, so it was lightened.
Failure is never shown by colour alone: the failed step also has a cross and says "failed".

### 14. The form comes first in the HTML

Phones and screen readers reach it first. On wide screens CSS places it on the right.

### 15. No form, state or UI library

One form with two fields does not need one. React state and refs are enough. Reconsider this if
several larger forms are added.

### 16. The AI explanation is a fixed example

The side panel shows what PayTrace does: follow the payment, then have AI explain why it stopped
and what to do next. It explains the example order, so visitors see the result and not just a
claim. No AI runs on the login page.

### 17. The logo is a P drawn as a payment's path

The first mark, a line with three dots, looked too simple. The P keeps its idea: two solid dots
and an open ring where the payment stopped. The path draws itself once when the page loads, and a
light runs along it on hover. It does not loop by itself, because movement that never stops
distracts people from signing in. The same drawing, without animation, is in `app/icon.svg`.

The header says who PayTrace is for. It has no menu, because there are no pages to link to yet.

### 18. The page is one column below 900px, with the form first

People open this page to sign in, so on phones the form comes before the product story.
Labels stay visible above the fields, because a placeholder disappears when typing starts.

### 19. One design system for the whole frontend

The login page's card, button, field and message styles were moved to `components/`, so the
dashboard and later pages share them. Before, each new page would have needed a copy, and copies
drift apart. `npm run lint` also runs a design check, because written rules are easy to miss.
A small script does this so that no extra package is needed.

`Timeline` joined them in decision 20.

### 20. The login page was simplified

| Problem | Change |
| --- | --- |
| Centred headline above left-aligned cards and form | Everything starts on the left edge |
| 8px margin on the left, 48px on the right | Equal margins from `--page-padding` |
| Content floated in the middle, leaving a gap at the top | A limited gap under the logo |
| Each step was a tile plus a card, so one order looked like eight boxes | One card holds the whole timeline |
| Headline size followed the screen, not its column | It follows the column, so sentences do not break |
| Cause and next step looked the same | The next step has a raised box and brighter text |
| Glows on tiles and logo | Removed. Depth comes from three surface colours. |

The timeline is now a shared component, because an order page will need it with other steps.

### 21. The order card tells one story

The timeline and the AI explanation were two separate boxes, so nothing showed that one answers
the other. They are now one card, and a line runs from the failed step to the explanation. On
load the card plays once, in under three seconds: the payment moves, fails, and is explained.
This shows what PayTrace does faster than text can. The form never moves, so people can start
typing at once.

The "Pending" label shows the status the headline talks about.

### 22. Git hooks stop secrets, without an extra package

The repository is public, so a pushed key is leaked at once. Hooks in `.githooks/` check every
commit and push, and `npm install` turns them on. A push checks each new commit and not only the
final files, because a secret that was deleted later can still be read in the history.

The scanner is a small script, so nobody has to install a tool. It knows common key formats,
including Stripe and Razorpay, and the values in your own `.env.local`. It cannot recognise every
secret, and hooks can be skipped, so GitHub's push protection should stay on as a second check.

## Security

The rules are in [SECURITY.md](SECURITY.md). These are the choices made to follow them.

### 23. Each private page asks FastAPI who is signed in

A cookie can be expired or invented, so finding one proves nothing. `requireSession` sends the token
to FastAPI and trusts only the answer. The cost is one more request for each page. The check is in
the page, because Next.js does not run a layout again when moving between its pages.

### 24. Pages are built for every request

The Content-Security-Policy needs a new nonce in each page, so no page can be prepared ahead of time.
The login page loads slightly slower, and injected scripts do not run.

### 25. Signing in and out loads the whole page

The Next.js router keeps earlier pages in memory, where the next user could see them. A full load
empties that memory. Other open tabs reload too.

### 26. Another company's data looks like missing data

`getPrivate` turns 403 into "not found". Otherwise the answer would reveal that the order exists.

### 27. Unit tests use Node's own test runner

Vitest was tried first. The version that works on Node 21 brought in two critical security problems,
and the fixed one needs a newer Node. Node's runner needs no package, only the small loader in
`tests/support/register.cjs`. Playwright is the only package added for tests.

### 28. The visitor's address is sent only with a login

FastAPI sees only this server, so it could not limit logins per visitor. The login now sends the
visitor's address, with a secret that proves it comes from us. No other request carries them, which
keeps the secret in one place. The address is the last entry of `X-Forwarded-For`, because a visitor
can write the earlier ones. If it is not a valid address the login still works, and FastAPI limits by
email only.

### 29. One image is built, tested and published

GitHub builds the Docker image once, runs the browser tests against it, scans it, and publishes that
same file. Building again for publishing could give something that was never tested. Settings are given
when the container starts, so one image fits every environment. DEPLOYMENT.md has the details.

Only the publishing job may write, and it runs no project code. A harmful package in
the tests therefore cannot publish by itself.

### 30. Publishing is automatic, going live is not

Every tested version on `main` is published, but only `release.yml` changes what is live. It starts by
hand and needs an approval, so an automatic mistake cannot reach customers. Going back uses the same
path, so it is practised often and needs no new build.

The release does not trust that the earlier steps worked. It checks the test results, the signature and
the approval rule again, and treats a missing answer as "no". Images are compared by digest, because a
name such as `main` can be moved to another image.

### 31. The product story is on the login page

People who sign in need only the first screen, so it stays as it was. Visitors who do not know PayTrace
scroll down. The sections are in their own feature, `features/marketing/`, and `app/login/page.tsx`
puts both together, so neither feature depends on the other.

Only the menu, the section links and the "Sign in" link use browser code. The header turns solid and
the scroll line draws itself with CSS, and the help questions use the browser's own `<details>`. The
address follows the section being read, such as `/about`. Opening that address leads to the same
page at that section, so there is one page to maintain and `/login` stays where sign-out leads. Scrolling adds nothing to the history, so Back does not step
through every section; clicking a link does. This replaces the sentence in decision 17 that the header
has no menu.

### 32. The dashboard shows sample data, and says so

FastAPI has no orders or reports yet, so the dashboard shows made-up data to test the login and to show
clients. Every page says "Sample data". In production it is off unless `ALLOW_SAMPLE_DATA=true`, and the
server log then has a warning. Pages read it only through functions in `lib/server/sample-data/`, so each
function can later ask FastAPI instead.

The company name in the sample text is the signed-in company's own. The tests that look for another
company's name therefore stay as strict as before.

### 33. Nobody is an admin until FastAPI says so

`/mapping` and `/connection` are for admins. FastAPI does not send a role yet, so everyone is a member
unless `/auth/me` answers exactly `"role": "admin"`. Members get "Page not found", as for an address that
does not exist. In mock mode there is one admin and one member account.

### 34. The dashboard is static, and says when a button only plays something

It follows the screens the owner designed. "Check again", "Test connection", "Investigate" and "Save
mapping" play what would happen, without a request, and the page says that nothing is stored. Details
that differ from the screens on purpose: form errors are red like on the login page, fields and buttons
are 48px high, and on a phone a choice scrolls to its details, because they are far below it.

## Still open

- The AI feature shown on the login page is not built yet.
- FastAPI has login and session checks. Orders, reports and logout do not exist there yet.
- The hosting is not chosen. It decides whether the visitor's address is right, and how the image is
  put online.
- The gaps listed at the end of SECURITY.md.
