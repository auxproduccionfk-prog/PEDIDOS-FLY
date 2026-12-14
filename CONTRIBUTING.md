# Cómo trabajar en este repositorio

## Ramas

- `main`: lo que está en producción. **Protegida**: solo entra por pull request aprobado y con CI verde.
- Ramas de trabajo: `fase-NN/tema` (ej. `fase-05/asistente-pedido`) o `arreglo/tema`.
- Cada PR genera una vista previa en Vercel contra la base de pruebas.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/es/) en español:

```
feat(pedidos): permitir repetir la semana anterior
fix(horario): el domingo cerraba con el horario del sábado
docs(operacion): cómo restaurar un backup
```

Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `security`.

## Pull requests

Usá la plantilla. Un PR por fase (o sub-fase si supera ~800 líneas). Juli aprueba los que cambian algo visible.

## Reglas del código

- Interfaz, mails, errores y docs en **español rioplatense**; código (tablas, funciones, variables) en **inglés** (glosario en `docs/03-reglas-de-negocio.md`).
- TypeScript estricto, sin `any`. Toda entrada se valida con `zod` en el servidor.
- Todo permiso se valida en el servidor (RLS + chequeo en la acción). Ocultar un botón no es seguridad.
- `SUPABASE_SERVICE_ROLE_KEY` solo en `src/lib/supabase/admin.ts`, en el servidor.
- Todo cambio de datos hecho por RRHH o Admin deja registro en `audit_log`.
- Nada de secretos en el repo. Solo `.env.example`.
- Cada cambio de base es una migración nueva en `supabase/migrations/` (no se edita una ya aplicada).

## Antes de pedir revisión

`npm run lint && npm run typecheck && npm test && npm run build`. Si tocaste la base: `npm run test:db`.
