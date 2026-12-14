# Fly Kitchen · App de pedidos de viandas

App web donde los empleados de las empresas clientes de Fly Kitchen piden sus viandas de la semana. RRHH de cada empresa gestiona a su gente y Fly Kitchen administra menús, pedidos y reportes.

Producción: https://pedidos.flykitchen.com.ar _(todavía no publicada)_

> Estado: **en construcción**. Ver `CHANGELOG.md` y el avance por fases en `docs/PLAN.md`.

## Perfiles

- **Usuario**: pide, sigue y califica sus viandas.
- **RRHH**: ve y gestiona los pedidos y empleados de su organización.
- **Admin Fly Kitchen**: todo lo demás (menús, organizaciones, usuarios, reportes, reclamos).

## Tecnología

Next.js en Vercel · Supabase (Postgres, Auth, Storage) en São Paulo · Resend para mails.
Por qué: `docs/decisiones/0001-stack-nextjs-supabase-vercel.md`.

## Levantarlo en tu computadora

1. Instalá Node (la versión está en `.nvmrc`) y Docker.
2. `npm install`
3. `cp .env.example .env.local`
4. `npx supabase start` y `npx supabase db reset` (carga datos de prueba). Copiá las claves que imprime a `.env.local`.
5. `npm run dev` → http://localhost:3000 (usuarios de prueba en `docs/07-operacion.md`).

Comandos útiles: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:db`, `npm run test:e2e`, `npm run build`.

## Documentación

Empezá por [`docs/README.md`](docs/README.md).

## Cómo contribuir

Ver [`CONTRIBUTING.md`](CONTRIBUTING.md).
