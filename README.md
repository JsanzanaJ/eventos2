# CercaEventos

MVP full-stack para descubrir eventos cercanos con mapa + lista, moderación y autenticación.

## Stack
- Next.js 15 + App Router + TypeScript
- TailwindCSS + componentes estilo shadcn/ui
- NextAuth (Credentials + Google opcional)
- Prisma + Postgres (Neon recomendado)
- Leaflet + OpenStreetMap + marker clustering
- Zod, Vitest, ESLint, Prettier

## 1) Setup local
1. Copia variables:
   ```bash
   cp .env.example .env
   ```
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Ejecuta migraciones y seed:
   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```
4. Levanta en dev:
   ```bash
   npm run dev
   ```

## 2) Setup Neon (recomendado)
1. Crea cuenta en Neon (plan free).
2. Crea proyecto + database `cercaeventos`.
3. Copia el connection string pooled con SSL.
4. Pégalo en `DATABASE_URL`.
5. Corre migración:
   ```bash
   npm run prisma:migrate
   ```

> Alternativa: Supabase Postgres free. Mantén misma variable `DATABASE_URL` con SSL.

## 3) Deploy en Vercel (gratis)
1. Sube repo a GitHub.
2. En Vercel: **New Project** -> importa repo.
3. Variables en Vercel:
   - `DATABASE_URL`
   - `NEXTAUTH_URL` (URL pública vercel)
   - `NEXTAUTH_SECRET`
   - `GOOGLE_CLIENT_ID` (opcional)
   - `GOOGLE_CLIENT_SECRET` (opcional)
4. Deploy automático en push a main.
5. Ejecuta `prisma migrate deploy` desde Vercel build command adicional o CI.

## 4) Variables de entorno
Revisa `.env.example`.

## 5) Nominatim: límites y cache
- Endpoint: `/api/geocode?q=...`
- Rate limit estricto por IP (3 req/min)
- Cache en DB (`GeocodeCache`) con TTL de 7 días
- Siempre se envía `User-Agent` para cumplir políticas OSM
- Si falla geocode, el usuario puede fijar lat/lng manual en formulario

## Seed de desarrollo
- 25 eventos en torno a Valdivia (30 días)
- Admin:
  - `admin@local.test`
  - `Admin123!`
- Usuarios:
  - `ana@local.test`
  - `tomas@local.test`
  - clave dev: `User123!`
