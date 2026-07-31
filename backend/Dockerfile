FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN mkdir -p uploads
# server.js listens on process.env.PORT (Render sets it) or 5000 locally.
EXPOSE 5000
CMD ["node", "server.js"]
