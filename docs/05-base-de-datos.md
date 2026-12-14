# 05 · Base de datos

Las migraciones están en `supabase/migrations/` (una por bloque lógico). El esquema completo se explica en [PLAN.md §5](PLAN.md). Todas las tablas tienen RLS activado y ningún permiso por defecto: cada tabla otorga explícitamente lo que corresponde.

```mermaid
erDiagram
  organizations ||--o{ profiles : "tiene"
  organizations ||--o{ menu_weeks : "tiene"
  menu_weeks ||--o{ menu_days : "días"
  menu_days ||--o{ menu_items : "platos"
  dishes ||--o{ menu_items : "biblioteca"
  profiles ||--o{ orders : "pide"
  organizations ||--o{ orders : "pertenece"
  menu_items ||--o{ orders : "principal / postre"
  orders ||--o{ order_events : "seguimiento"
  orders ||--o| ratings : "una calificación"
  orders ||--o| claims : "un reclamo"
  profiles ||--o{ access_reviews : "revisa"
  profiles ||--o| app_settings : "actualiza"
```

## Qué guarda cada tabla

| Tabla                                     | Contenido                                                                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `organizations`                           | Empresa cliente: días de servicio, postre, dietas, horario límite, tramo único, límite semanal.                          |
| `profiles`                                | Una fila por persona (1 a 1 con `auth.users`): rol, organización, dieta, licencia, alta/baja, términos.                  |
| `app_settings`                            | Una sola fila: WhatsApp y versión de términos.                                                                           |
| `dishes`                                  | Biblioteca de platos (solo admin).                                                                                       |
| `menu_weeks` / `menu_days` / `menu_items` | Menú por organización y semana. `menu_items.name` copia el nombre del plato para que los usuarios no lean la biblioteca. |
| `orders`                                  | Un pedido por usuario por día, con copia de los nombres al momento de pedir.                                             |
| `order_events`                            | Creado / Modificado / Cancelado. "En producción" se calcula.                                                             |
| `ratings` / `claims`                      | Calificación (una por pedido) y reclamo (uno por pedido).                                                                |
| `access_reviews`                          | Revisiones trimestrales de accesos.                                                                                      |
| `audit_log`                               | Registro de actividad **inmutable** (permisos revocados + trigger).                                                      |
| `login_attempts`                          | Intentos de ingreso (solo `service_role`).                                                                               |

## Reglas que viven en la base

- **Un perfil dado de baja no ve nada** (`current_role_app()` devuelve `null`).
- **Qué columna puede cambiar cada perfil** lo controla el trigger `profiles_guard` (RRHH: dieta, licencia y baja de su organización; Usuario: foto, términos y pedido de borrado). RRHH no reactiva (no hay alta).
- **Siempre queda un admin activo** (`keep_one_admin`).
- **Los pedidos no se escriben directo**: solo por funciones RPC (fase 4).
- **Cada función** parte sin permiso de ejecución para nadie; se habilita explícitamente.

## Probar la base

- Con Docker: `npx supabase start`, `npx supabase db reset` y `npm run test:db`.
- Sin Docker (Postgres común + pgTAP): `npm run test:db:sin-docker` (ver `scripts/db-harness/`).
- Los tests (`supabase/tests/`) crean sus propios datos y se deshacen solos; funcionan con o sin el seed.
