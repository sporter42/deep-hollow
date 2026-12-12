# Build the static site, then serve it with nginx. The game runs entirely in the browser.
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
# Install the pnpm version pinned in package.json's packageManager field (Node no longer bundles corepack).
RUN npm install --global "$(node -p "require('./package.json').packageManager")"
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM nginx:1-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
