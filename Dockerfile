# Pinned by digest; Dependabot moves it.
FROM --platform=$BUILDPLATFORM node:26-trixie-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Every dependency is plain JavaScript, so node_modules works on any platform.
RUN npm run build && npm prune --omit=dev

FROM node:26-trixie-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e
# calibre's ebook-convert does the format conversions. It is most of the image's size.
RUN apt-get update \
  && apt-get install -y --no-install-recommends calibre-bin calibre fonts-liberation \
  && rm -rf /var/lib/apt/lists/*
# Anaquel is MIT; the image also holds calibre (GPL v3) and other software: see NOTICE.
LABEL org.opencontainers.image.licenses="MIT AND GPL-3.0-only AND LGPL-3.0-or-later" \
  org.opencontainers.image.description="Anaquel, a self-hosted epub library. Includes calibre (GPL v3) and Debian packages under their own licences; see /usr/share/doc/anaquel/NOTICE."
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY LICENSE NOTICE ./
COPY NOTICE /usr/share/doc/anaquel/NOTICE
COPY --from=build /app/scripts/seed.mjs /app/scripts/classics.mjs ./scripts/
# /data is open so the container also works when PUID is not 1000.
RUN mkdir -p /books /data && chown node:node /books && chmod 1777 /data
# calibre renders PDFs with Chromium, whose sandbox cannot run inside a container.
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321 LIBRARY_DIR=/books DATA_DIR=/data \
  QTWEBENGINE_DISABLE_SANDBOX=1 QT_QPA_PLATFORM=offscreen CALIBRE_CONFIG_DIRECTORY=/tmp/calibre
USER node
EXPOSE 4321
VOLUME ["/books", "/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:4321/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "dist/server/entry.mjs"]
