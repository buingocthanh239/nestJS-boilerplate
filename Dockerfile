# Stage 1: Build
FROM node:20-alpine AS builder

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /home/node

COPY package.json yarn.lock .npmrc  ./
RUN yarn install --pure-lockfile --production=false

COPY . .
RUN yarn build

# Stage 2: Production
FROM node:20-alpine AS production

LABEL maintainer="thanhbn"

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /home/node

COPY package.json yarn.lock ./
COPY --from=builder /home/node/.npmrc ./.npmrc
RUN yarn install --pure-lockfile --production && yarn cache clean

COPY --from=builder /home/node/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]
