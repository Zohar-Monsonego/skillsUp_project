# Builds one image that runs the whole app: Express serves the API and the built React client.
# Build and run it with: docker compose up --build

# --- Stage 1: build the React client into client/dist ---
FROM node:22-alpine AS client
WORKDIR /app/client
# Copy only the package files first, so Docker can reuse the npm ci layer when only code changes
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client/ ./
# Vite puts VITE_* values into the built files, so they are read here, at build time.
# Locally they come from client/.env; on Render (no .env in Git) from this build argument,
# which Render fills from the service's environment variable of the same name.
ARG VITE_GOOGLE_CLIENT_ID
RUN npm run build

# --- Stage 2: the server, with the built client next to it ---
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/ ./
# app.js serves ../client/dist
COPY --from=client /app/client/dist /app/client/dist
# Run as the image's unprivileged user, not root
USER node
EXPOSE 4000
CMD ["node", "server.js"]
