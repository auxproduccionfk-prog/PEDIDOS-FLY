# 0001 · Stack: Next.js + Supabase + Vercel + Resend

- Fecha: 2026-12-13
- Estado: Aceptada
- Decidió: Juli (Fly Kitchen)

## Contexto

Hay que reemplazar el formulario de WordPress por una app con login, tres perfiles y reportes, para unas 500 viandas por semana. Juli no es desarrolladora y quiere costos bajos y poco mantenimiento.

## Decisión

Next.js (App Router, TypeScript) en Vercel Pro; Supabase Pro en São Paulo (Postgres, Auth, Storage); Resend para mails; Turnstile para captcha. Staging en un proyecto Supabase Free aparte.

## Consecuencias

- Las reglas críticas viven en Postgres (RLS y funciones), no solo en el código.
- Vercel Hobby no permite uso comercial, por eso Pro.
- En Next 16 el archivo `middleware.ts` pasó a llamarse `proxy.ts`; este repo usa `src/proxy.ts`.
