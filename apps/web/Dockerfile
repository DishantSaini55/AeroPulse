FROM node:22-bookworm-slim AS build
WORKDIR /workspace/apps/web
COPY apps/web/package.json apps/web/package-lock.json ./
RUN npm ci
COPY apps/web ./
RUN npm run build

FROM nginx:1.27-alpine
ENV PORT=8080
ENV NGINX_ENVSUBST_FILTER="^(AEROPULSE_API_HOST|AEROPULSE_API_PORT|AEROPULSE_API_SECONDARY_SERVER|AEROPULSE_DNS_RESOLVER|PORT)$"
COPY infrastructure/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 infrastructure/nginx/15-aeropulse-resolver.envsh /docker-entrypoint.d/15-aeropulse-resolver.envsh
COPY --from=build /workspace/apps/web/dist /usr/share/nginx/html
EXPOSE 8080 10000
