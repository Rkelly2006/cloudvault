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
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O- http://localhost:5000/api/health || exit 1
CMD ["node", "server.js"]
