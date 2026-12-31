# The production image of the PayTrace frontend. DEPLOYMENT.md explains how to use it.
# No setting or secret is built in. They are given when the container starts, so the same tested
# image can run anywhere.

# Pinned to an exact version, because a tag can later point to something else.
# Dependabot opens a pull request when there is a newer one.
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS base
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

# 1. Install the exact packages from the lockfile. This step is reused until they change.
FROM base AS packages
COPY package.json package-lock.json ./
# Packages may not run their own install scripts, which is a common way to attack a build.
RUN npm ci --ignore-scripts --no-audit --no-fund

# 2. Build. "standalone" keeps only the files that the server needs.
FROM base AS build
COPY --from=packages /app/node_modules ./node_modules
COPY . .
RUN BUILD_STANDALONE=true npm run build

# 3. The image that runs. It has no source code, build tools or package manager.
FROM base AS run
# Links the published image to this repository. Without it GitHub may refuse the image.
LABEL org.opencontainers.image.source=https://github.com/Malhanjatin/PayTrace_Frontend
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
# Security updates that are newer than the Node image. npm and yarn are not needed to run.
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
  /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn*
# The files belong to root, so the server cannot change its own code.
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
EXPOSE 3000
# /login needs no backend, so this says only whether the frontend itself works.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+process.env.PORT+'/login').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "server.js"]
