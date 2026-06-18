# --- Etapa 1: build de la SPA ---
FROM node:20-alpine AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate

# Instalar dependencias (incluye @vsbs/portal-ui vendido en ./vendor)
COPY package.json pnpm-lock.yaml ./
COPY vendor ./vendor
RUN pnpm install --frozen-lockfile

# Copiar el resto y construir
COPY . .
RUN pnpm build

# --- Etapa 2: servir estático con nginx ---
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
