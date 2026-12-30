FROM node:24-bookworm-slim
WORKDIR /web
COPY package*.json ./
RUN npm ci
COPY . .
ARG API_ORIGIN=http://api:8000
ARG SITE_URL
ENV API_ORIGIN=$API_ORIGIN SITE_URL=$SITE_URL NEXT_TELEMETRY_DISABLED=1
RUN npm run build && chown -R node:node /web/.next
USER node
EXPOSE 3000
CMD ["npm","run","start"]
