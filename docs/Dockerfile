# Sunucuda yalnızca bu klasör yeterli:
#   docker compose up --build
#   docker build -t harjs-design .
#   docker run --rm -p 3000:3000 harjs-design
#
# src/ ve kütüphane bağımlılıkları image içinde GitHub main'den gelir.
#
# Otomatik yayın GitHub Actions ile docs/Dockerfile.ci üzerinden yapılır
# (.github/workflows/docs-deploy.yml). Bu dosya elle derleme için duruyor.

FROM node:22-alpine AS builder
RUN apk add --no-cache git libc6-compat

ARG REPO=https://github.com/kaancetin-f/harjs-design-react-ui.git
ARG BRANCH=main
# git clone komutu değişmediği için Docker eski src katmanını cache'ler.
# main'in HEAD'i değişince bu ADD katmanı (ve clone) yeniden çalışır.
ADD https://github.com/kaancetin-f/harjs-design-react-ui/commits/${BRANCH}.atom /tmp/repo.atom
RUN git clone --depth 1 --branch "${BRANCH}" "${REPO}" /app
WORKDIR /app

# Bu build context (sunucudaki docs/) klonlanan docs'un üzerine yazılır.
COPY . ./docs

# Kök npm ci --omit=dev @types/react kurmaz; src IProps dosyaları React
# namespace'ini /app/node_modules/@types'tan arar, onChange any kalır.
RUN npm ci && npm ci --prefix docs

WORKDIR /app/docs
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/docs/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/docs/.next/static ./docs/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/docs/public ./docs/public

USER nextjs
EXPOSE 3000
CMD ["node", "docs/server.js"]
