# AI-assisted root Dockerfile for the CyberShield backend.
FROM node:22-slim

WORKDIR /app

# Preserve non-root execution.
RUN chown node:node /app

# Cache dependency installation.
COPY --chown=node:node backend/package.json backend/package-lock.json ./

USER node
RUN npm ci --omit=dev

# Copy application and security modules.
COPY --chown=node:node backend/server.js backend/firestore.js backend/auth.js backend/authorization.js ./

ENV PORT=8080
EXPOSE 8080

CMD ["npm", "start"]