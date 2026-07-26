FROM node:22-alpine AS build
WORKDIR /app

# Install dependencies
COPY apps/frontend/package*.json ./
RUN npm install

# Copy source and build
COPY apps/frontend/ ./
RUN npm run build

FROM node:22-alpine
WORKDIR /app

# Copy standalone build
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

EXPOSE 3000
ENV PORT=3000
ENTRYPOINT ["node", "server.js"]