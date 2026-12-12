# Use the lightweight Node.js 22 image for the backend runtime.
FROM node:22-slim

# Set the working directory for all following commands and the application.
WORKDIR /app

# Ensure the non-root user owns the application working directory.
RUN chown node:node /app

# Copy package manifests first so dependency installation can use Docker layer caching.
COPY --chown=node:node package.json package-lock.json ./

# Install only production dependencies as the unprivileged Node.js user.
USER node
RUN npm ci --omit=dev

# Copy the backend entry point without including local dependencies or other host files.
COPY --chown=node:node server.js ./server.js

# Document the port the Express server listens on by default.
EXPOSE 8080

# Start the application without elevating privileges.
CMD ["npm", "start"]
