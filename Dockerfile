# Dockerfile for Railway deployment
# Multi-stage build for smaller production image

# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Production stage
FROM node:20-alpine AS production
WORKDIR /app

# Install serve globally
RUN npm install -g serve@14.2.0

# Copy application files
COPY . .

# Create startup script
RUN printf '#!/bin/sh\n\
set -e\n\
echo "Replacing environment placeholders..."\n\
for file in login/login.html assets/inject-sidebar.js; do\n\
  if [ -f "$file" ]; then\n\
    sed -i "s|{{API_BASE}}|${API_BASE:-}|g" "$file"\n\
    sed -i "s|{{CODIGO_API}}|${CODIGO_API:-}|g" "$file"\n\
  fi\ndone\n\
echo "Starting server on port ${PORT:-3000}..."\n\
exec serve -s . -l "${PORT:-3000}"\n' > /app/railway-start.sh && chmod +x /app/railway-start.sh

# Expose port
EXPOSE 3000

# Start
CMD ["/app/railway-start.sh"]