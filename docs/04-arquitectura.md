# 04 · Arquitectura

```mermaid
flowchart LR
  WP[WordPress<br/>flykitchen.com.ar] -- botón "Hacer mi pedido" --> V
  U[Navegador] --> V[Vercel<br/>Next.js · gru1]
  V -- RLS + RPC --> S[(Supabase<br/>Postgres · Auth · Storage<br/>São Paulo)]
  V -- mails --> R[Resend]
  S -- SMTP de Auth --> R
  V -- captcha --> T[Cloudflare Turnstile]
  GH[GitHub Actions] -- migraciones / backup --> S
```

- Entornos: local (Supabase en Docker), staging (proyecto Supabase aparte + previews de Vercel protegidas) y producción.
- `proxy.ts` (en Next 16 reemplaza a `middleware.ts`) refresca la sesión, protege rutas por rol y agrega CSP y headers de seguridad.
- La clave `service_role` vive solo en `src/lib/supabase/admin.ts` (servidor).
- Las reglas críticas (horario límite, límites, permisos) viven en SQL (`order_phase`, RPC); el código TypeScript las espeja solo para mostrar.
