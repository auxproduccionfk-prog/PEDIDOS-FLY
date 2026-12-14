# Preguntas abiertas

| Tema                                                                 | Quién | Antes de                   |
| -------------------------------------------------------------------- | ----- | -------------------------- |
| Número real de WhatsApp de atención                                  | Juli  | Fase 11                    |
| Excel de organizaciones y usuarios iniciales                         | Juli  | Fase 11                    |
| Organización piloto                                                  | Juli  | Fase 11                    |
| Responsable técnico (CODEOWNERS) y casilla de seguridad@             | Juli  | Al crear el repo           |
| Cuentas: GitHub, Supabase, Vercel, Resend, Cloudflare Turnstile, DNS | Juli  | Fase 0 (deploy de preview) |

## Técnicas (para quien continúe la construcción)

- `src/lib/supabase/database.types.ts` se genera con `npm run db:types` (necesita Docker o el proyecto de Supabase); todavía no se generó.
- La retención del registro de actividad (3 años) choca con su inmutabilidad: hace falta una función de purga controlada (fase 10).
- Verificar en Supabase real que el `REVOKE` por defecto de funciones (migración 0001) se comporta igual que en el entorno de pruebas sin Docker.
