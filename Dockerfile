################################################################################
# Multi-stage Dockerfile
# - builder: installs dependencies and builds the client
# - runner: copies server and built client and runs `npm start`
################################################################################

FROM node:22-alpine AS builder
WORKDIR /app

# Copy package metadata first for better caching
COPY package.json package-lock.json* ./
COPY server/package.json ./server/package.json
COPY client/package.json ./client/package.json

# Copy the rest of the repository
COPY . .

# Install all dependencies (including dev) so we can build the client
RUN npm ci --no-audit --prefer-offline

# Build the client (Vite) into client/dist
RUN npm run build

# Final runtime image
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Copy package metadata (so npm start can read workspace config if needed)
COPY package.json ./
COPY server/package.json ./server/package.json

# Copy node_modules from builder (includes everything installed)
COPY --from=builder /app/node_modules ./node_modules

# Copy built client and server code
COPY --from=builder /app/client/dist ./client/dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/server/src ./server/src
COPY --from=builder /app/server/db ./server/db

# Ensure any data dir exists (server will create as needed)
RUN mkdir -p /app/data

EXPOSE 3000

# Use the workspace start script from the root package.json
CMD ["npm", "start"]
