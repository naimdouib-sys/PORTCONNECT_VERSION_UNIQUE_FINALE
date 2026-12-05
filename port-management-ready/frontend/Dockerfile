FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM alpine:3.20
RUN mkdir -p /shared
COPY --from=build /app/dist /dist
# One-shot asset initializer, not a forever-idling frontend server.
CMD ["sh", "-c", "rm -rf /shared/* /shared/.[!.]* 2>/dev/null || true; cp -r /dist/. /shared/"]
