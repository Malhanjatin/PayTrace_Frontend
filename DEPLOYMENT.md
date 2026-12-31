# Docker, CI and CD

How a change gets from your computer to production, and what stops it on the way.

**A build that failed cannot be released.** Going live is always a separate step that you start and
approve. Putting the image on a server is not automatic yet, because the hosting has not been chosen. See
[What is missing for a live site](#what-is-missing-for-a-live-site).

## The path of a change

```text
git commit      Hook: secrets, lint
git push        Hook: secrets, packages, types
GitHub          security   Secrets in the whole history, known problems in packages
                code       Types, lint, unit tests, build, browser tests
                image      Build the image, browser tests against it, vulnerability scan
                codeql     Scan our own code for security mistakes
                gate       "Ready for main": passes only if all four passed
main only       publish    Sends the tested image to GitHub's registry and signs it
------------------------------------------------------------------ not live until here
you start it    Release    Checks everything again, asks for approval, then moves "production"
every day       Monitor    Scans the packages and the live image for new problems
```

The jobs are in `.github/workflows/`: `checks.yml`, `release.yml` and `monitor.yml`. The image that goes
live is the same file that was tested. It is never built a second time.

## What stops a bad build

| If this happens | Then |
| --- | --- |
| A test, type check, lint, build or scan fails | `gate` fails, `publish` does not run, so there is no image to release |
| A job is cancelled or skipped | `gate` counts it as failed |
| Someone wants to merge a failing change | GitHub refuses, once the rule for `main` is on |
| Someone releases a commit whose checks failed | `check-release.sh` refuses |
| Someone releases a commit that is not on `main` | Refused |
| Someone replaces the image in the registry | The signature does not match, so it is refused |
| A problem became known after the image was built | The release scans again and stops |
| The image does not start, or a page is not protected | `smoke-image.sh` stops the release before anyone is asked |
| Nobody is set up to approve | Refused, because GitHub would skip the approval |
| Two releases start at once | The second one waits |

`tests/unit/pipeline.test.ts` tests these refusals, so a later change cannot remove one unnoticed.

## Release a version

1. Wait until **Checks** is green on `main`, and copy the full commit id.
2. On GitHub open **Actions → Release → Run workflow**. Keep the branch `main` and paste the id.
3. When the checks have passed, GitHub asks for approval. Look at the commit, then approve.

The image name `production` now points to that version. The summary of the run shows the version before.

## Go back to an earlier version

Run **Release** with the commit id that worked, and tick **rollback**. Nothing is built again. Every check
still applies, but new findings of the scan do not stop it, because the old version may be the safer one.

## Set this once on GitHub

**Until you do this, a direct push or merge to `main` is not blocked, and every release is refused.**

1. **Protect `main`.** Push these files first and wait for one green run. Then open
   **Settings → Rules → Rulesets → New ruleset → Import a ruleset** and choose
   `.github/rulesets/main.json`. From then on `git push` to `main` is refused. Work on a branch:

   ```sh
   git switch -c my-change
   git push -u origin my-change
   ```

   Then open a pull request, and merge it when "Ready for main" is green.
2. **Protect production.** Open **Settings → Environments → New environment** and name it `production`. Turn on
   **Required reviewers** and add yourself. Under **Deployment branches and tags** choose
   **Selected branches and tags** and add `main`.
3. **Protect against secrets.** Under **Settings → Advanced Security**, turn on secret scanning and push protection.

The ruleset asks for no second person, because you work alone. When someone joins, set the required
approvals to 1.

## Try the image on your computer

You need Docker, and the backend running on port 8010.

1. Put `FRONTEND_PROXY_SECRET` in `.env.local`, with the same value as in the backend. Create one
   with `openssl rand -hex 32`.
2. Stop `npm run dev`, because both use port 3000.
3. Run:

   ```sh
   docker compose --env-file .env.local up --build
   ```

4. Open http://localhost:3000 in Chrome or Firefox. Safari does not keep the login cookie here,
   because in production the cookie needs HTTPS.

Stop it with Ctrl+C. `compose.yml` always turns mock mode off and uses the backend on your computer,
so it ignores `API_URL` and `MOCK_AUTH` in `.env.local`.

| Command | What it does |
| --- | --- |
| `npm run docker:build` | Builds the image `paytrace-frontend` |
| `npm run test:image` | Runs the browser tests and image tests against it |

For daily work keep using `npm run dev`. It is faster and shows changes at once.

## Settings of the container

| Name | Value in production |
| --- | --- |
| `API_URL` | The `https://` address of the backend, without `/api/v1` |
| `FRONTEND_PROXY_SECRET` | Same value as in the backend, at least 32 characters |
| `ALLOW_SAMPLE_DATA` | Leave it out for real customers. `true` shows made-up data, for a demo. |
| `MOCK_AUTH` | Leave it out. With `true` the container stops at once. |
| `PORT` | Optional. Default 3000. |

Give them when the container starts, from the secret store of your hosting. Never write them in the
Dockerfile, in `compose.yml` or in a GitHub workflow.

## The published image

```text
ghcr.io/malhanjatin/paytrace_frontend:<full commit id>   one tested version
ghcr.io/malhanjatin/paytrace_frontend:main               the newest tested version, not live
ghcr.io/malhanjatin/paytrace_frontend:production         the version that was released
```

Find it on GitHub under **Packages**. It holds compiled code and no secrets, but check there whether
it is private or public, and choose what you want.

It is built for normal Intel and AMD servers (amd64). An ARM server needs an extra build.

## How it is kept safe

| Risk | Protection |
| --- | --- |
| A secret ends up in the image | `.dockerignore` keeps out everything that is not listed. Settings are given only at start. A test and the scan both look for secrets. |
| Someone breaks into the server process | It runs as the user `node`, not root, and cannot change its own code. The image has no npm. `compose.yml` also makes the disk read-only and removes special rights. |
| A mistake in our own code | CodeQL fails the build for a high or critical problem |
| Known holes in Linux or packages | Linux updates are installed in each build. Trivy fails the build for a high or critical problem that has a fix. |
| A tool or base image is replaced by a harmful one | Actions, the Node image and Trivy are pinned to exact versions. npm uses the lockfile, and packages cannot run install scripts in the image build. |
| A pull request misuses the workflow | Every job may only read. Only `publish` and the last step of a release may write. Neither runs for a pull request, and neither runs project code. |
| A long-lived password for publishing leaks | There is none. GitHub makes a token for each run, and it stops working afterwards. |
| An unsafe setting reaches production | The container does not start with mock mode on or without the proxy secret. |

Dependabot opens pull requests with newer versions every week (`.github/dependabot.yml`).

## How nothing was broken

- `npm run dev`, `npm run build` and `npm start` work as before. The special build for Docker is used
  only when the Dockerfile sets `BUILD_STANDALONE=true`.
- No package was added, and no page, design or login code changed.
- The two GitHub jobs that existed before still do the same.
- The commands were rehearsed on a computer before the first push, including CodeQL.

## What is missing for a live site

Choose the hosting first. It then needs:

1. **HTTPS.** The login cookie is not sent without it.
2. **Exactly one load balancer** that adds the visitor's address and passes on the original `Host`. The
   README explains why under "The visitor's address". Do not open port 3000 to the internet.
3. **The two settings** above, stored as secrets.
4. **A deploy step** at the end of `release.yml`. It must start the image by its digest, wait until
   `/login` answers, and return to the version before if it does not.
5. **The backend online**, reachable only by this server.

Give the container the same limits as in `compose.yml`, and at least 10 seconds to stop. The image
reports its own health through `/login`. That does not check the backend.

## When something fails

| Problem | What to do |
| --- | --- |
| `CONFIG_...` and the container stops | A setting is missing or unsafe. The table in the README lists every code. |
| Trivy finds a problem in Linux | Run the workflow again, which installs newer updates. If it stays, use a newer Node image in the Dockerfile. |
| Trivy finds a problem in a package | Update that package, then commit the lockfile |
| "Module not found" only in the image build | A new top-level folder is missing in `.dockerignore` |
| Every login gets a 403 | The load balancer does not pass on the original `Host` |
| A release is "REFUSED" | The message says why. The environment is explained under "Set this once on GitHub". |
| CodeQL finds a problem | Fix the code. Do not turn the rule off without asking the project owner. |
| Monitor sends an email | Update the package or image, and release the new version |
| `publish` says "denied" | In the package's settings on GitHub, give this repository write access |
