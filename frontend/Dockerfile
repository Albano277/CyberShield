# Build the React and Vite application with Node.js 22.
FROM node:22-slim AS build

# Keep the frontend build and dependencies isolated in the build stage.
WORKDIR /app

# Copy the lockfiles first so dependency installation can be cached.
COPY package.json package-lock.json ./
RUN npm ci

# Copy only the files needed to build the frontend.
COPY index.html vite.config.js ./
COPY src ./src
COPY public ./public

# Make the API URL configurable at build time; localhost is useful for local Docker testing.
ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=${VITE_API_URL}

# Compile the static frontend assets into /app/dist.
RUN npm run build

# Serve the compiled assets using an unprivileged Nginx image.
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

# Copy only the compiled output into the minimal runtime image.
COPY --from=build /app/dist /usr/share/nginx/html

# Document the port used by the unprivileged Nginx configuration.
EXPOSE 8080

# Keep Nginx in the foreground so the container stays running.
CMD ["nginx", "-g", "daemon off;"]
