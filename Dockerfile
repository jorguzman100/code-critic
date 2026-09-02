# Pin the Node LTS security release so both build stages use the same known base
FROM node:24.18.1-alpine3.24 AS frontend-build

WORKDIR /app/frontend

# Install FE packages before copying source for faster rebuilds
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

# Copy only the files used by the production FE build
COPY frontend/index.html frontend/vite.config.ts ./
COPY frontend/tsconfig.json frontend/tsconfig.app.json frontend/tsconfig.node.json ./
COPY frontend/public ./public
COPY frontend/src ./src
RUN npm run build


# The final container needs only Express and the built React files
FROM node:24.18.1-alpine3.24

WORKDIR /app/backend

# Install only packages needed while the application is running
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

COPY backend/src ./src
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

ENV NODE_ENV=production

EXPOSE 3001

# Start the existing Express server
CMD ["npm", "start"]
