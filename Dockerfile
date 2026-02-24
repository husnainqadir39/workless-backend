FROM node:18-slim AS builder

ARG CACHEBUST=1
ARG NODE_ENV=production

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm cache clean --force && \
    npm ci --no-cache

COPY . .


FROM node:18-slim

WORKDIR /usr/src/app

ARG CACHEBUST=1
ARG NODE_ENV=production

COPY package*.json ./
RUN npm cache clean --force && \
    npm ci --no-cache --only=production

# Copy all necessary files from the builder stage
COPY --from=builder /usr/src/app/src ./src
# Copy any other necessary files (config files, etc.)
COPY --from=builder /usr/src/app/*.js ./
COPY --from=builder /usr/src/app/*.json ./

# # Add healthcheck to help diagnose container issues
# HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
#   CMD curl -f http://localhost:4000/health || exit 1

RUN useradd -r -u 1001 -g root nodeuser
RUN chown -R nodeuser /usr/src/app
USER nodeuser

EXPOSE 4000

CMD ["npm", "start"]
