# Plan de implementación: App de pedidos Fly Kitchen

> Documento para el agente que construye la app (Claude Sonnet). Versión 1 · 13 de diciembre de 2026.
> Ejecutalo **una fase por vez, en orden**, con un pull request por fase (o por sub‑fase si el PR supera ~800 líneas).
> Si algo no está acá ni en la maqueta, **no lo inventes**: anotalo en `docs/decisiones/PENDIENTES.md` y preguntá.

---

## 0. Cómo usar este plan

### 0.1 Fuentes de verdad (en este orden)

1. **Este plan** (reglas de negocio, esquema, seguridad).
2. **La maqueta**: `docs/maqueta/` en el repo (copia de `maqueta/head.html` + `maqueta/app.js` + logos). Es la referencia de pantallas, textos, flujos y estética. Abrila en el navegador para mirar cada pantalla en los 3 perfiles, en celular y escritorio, en modo claro y oscuro.
3. `docs/funciones-por-perfil.md` (las funciones G/A/R/U/S aprobadas por Juli en la versión 2, con los cambios del 13/12 que están en la maqueta).

Cuando la maqueta y el PDF v2 no coinciden, **manda la maqueta** (es más nueva). Diferencias conocidas: no hay 2FA ni passkeys; no existe "pedido fuera de horario" (después del horario límite no se puede pedir, salvo un admin); **no existe el estado "Entregado"** (el seguimiento termina en "En producción", aunque la maqueta muestre "Entregado"); no hay precios ni facturación; el cierre de sesión en todos los dispositivos es solo para admins; **no hay permisos parciales de admin** (la maqueta muestra chips de permisos: no van); **RRHH no da altas de empleados** (lo hace solo Fly Kitchen; RRHH sí da bajas); **la calificación es del pedido en general**, no de cada plato (la maqueta dice "Calificá cada plato por separado": cambiar a "Calificá cada pedido").

### 0.2 Reglas de trabajo para el agente

- Interfaz, mails, mensajes de error, documentación y commits **en español rioplatense** ("tocá", "elegí"), con el mismo tono que la maqueta. Copiá los textos de la maqueta tal cual cuando existan.
- Código (tablas, columnas, funciones, variables) **en inglés**, con el glosario de la sección 2 para traducir. Nada de mezclar en un mismo nombre.
- TypeScript estricto. Sin `any`. Validar toda entrada con `zod` en el servidor.
- **Todo permiso se valida en el servidor** (RLS en Postgres + chequeo en la server action). Ocultar un botón no es seguridad.
- La clave `service_role` de Supabase **solo** se usa en el servidor, en `src/lib/supabase/admin.ts`, y solo para lo que RLS no permite (crear usuarios, cerrar sesiones, leer intentos de ingreso). Nunca en un componente de cliente ni en una variable `NEXT_PUBLIC_*`.
- Cada cambio de datos hecho por RRHH o Admin deja un registro en `audit_log` (ver 6.5).
- Cada fase termina con: tests pasando, `npm run lint` y `npm run typecheck` limpios, docs actualizadas, y la lista de criterios de aceptación tildada en la descripción del PR.
- Commits con [Conventional Commits](https://www.conventionalcommits.org/es/) en español: `feat(pedidos): permitir repetir la semana anterior`.
- No agregues dependencias sin justificarlas en el PR. Preferí las de la sección 3.

---

## 1. Qué es la app (resumen)

App web (responsive, celular y escritorio) para que los empleados de las empresas clientes de Fly Kitchen pidan sus viandas de la semana. Reemplaza el formulario abierto `/pedidos/` y el acceso `/accesoclientes/` de WordPress. WordPress queda como sitio institucional con un botón "Hacer mi pedido" que lleva a `https://pedidos.flykitchen.com.ar`.

- **Arranca de cero**: no se migran pedidos de WordPress.
- **Todos entran con usuario** (mail + contraseña). No hay pedidos anónimos.
- Volumen: ~500 viandas por semana, 4 a 10 organizaciones, algunos cientos de usuarios. No hace falta optimizar para escala grande, sí para que sea confiable y simple.

### 1.1 Perfiles (jerarquía Admin > RRHH > Usuario)

| Perfil                | Alcance                  | Puede                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Usuario**           | Solo lo suyo             | Pedir, modificar/cancelar antes del corte, repetir semana anterior, ver seguimiento, reportar problema, calificar cada pedido, Mi perfil (foto, contraseña, términos, descargar/borrar datos), Ayuda, WhatsApp.                                                                                                                                                             |
| **RRHH**              | Solo su organización     | Todo lo de Usuario para sí mismo + grilla semanal de pedidos de su org (semanas anteriores solo lectura), pedir/anular por un empleado en días abiertos, cargar pedidos por Excel, empleados (ver, dar de baja, marcar licencia y autorizar dieta; **sin** alta), reportes de su org, Excel de su org **sin DNI ni mails**.                                                 |
| **Admin Fly Kitchen** | Todas las organizaciones | Reportes (semana, indicadores del mes, calificaciones), pedidos de cualquiera (agregar, editar, eliminar, aun con el día cerrado), carga por Excel para cualquier org, reclamos, menús por organización con programación, organizaciones, usuarios (alta, baja, perfiles, importar, cerrar sesiones, revisión de accesos), registro de actividad, configuración (WhatsApp). |

**Todos los admins tienen todos los permisos** (decisión de Juli, 13/12). Puede haber varios admins. **Solo los admins dan de alta usuarios** de cualquier perfil. RRHH puede dar de baja empleados de su organización.

---

## 2. Glosario (UI ↔ código)

| En pantalla            | En código              | Nota                                                                            |
| ---------------------- | ---------------------- | ------------------------------------------------------------------------------- |
| Organización / empresa | `organization`         | Cliente de Fly Kitchen.                                                         |
| Usuario / empleado     | `profile` (rol `user`) |                                                                                 |
| RRHH                   | rol `hr`               |                                                                                 |
| Admin                  | rol `admin`            | `organization_id` nulo.                                                         |
| Vianda / pedido        | `order`                | **Una fila por usuario por día**.                                               |
| Principal              | `main`                 | Opciones 1 a 5 del día; 6 = dieta por patología; 7 = sin TACC; "Menú sorpresa". |
| Postre                 | `dessert`              | Opciones 1 y 2 (la 2 suele ser fruta).                                          |
| No consume             | `null`                 | En principal: no se crea pedido. En postre: `dessert_item_id` nulo.             |
| Horario límite         | `cutoff`               | Por organización.                                                               |
| Tramo de un solo menú  | `late_window`          | Opcional, después del horario límite.                                           |
| Menú sorpresa          | `surprise`             | El usuario no sabe el plato.                                                    |
| Licencia               | `on_leave`             |                                                                                 |
| Reclamo                | `claim`                |                                                                                 |
| Registro de actividad  | `audit_log`            | Inmutable.                                                                      |
| Semana                 | `week_start`           | Siempre **lunes**. Semana = lunes a domingo.                                    |

Zona horaria de todo: **`America/Argentina/Cordoba`** (UTC−3, sin horario de verano). Guardar `timestamptz`; mostrar y calcular cortes en esa zona.

---

## 3. Stack y decisiones técnicas

| Pieza                          | Elección                                                                                                              | Por qué                                                           |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Framework                      | **Next.js (App Router, última estable) + TypeScript**                                                                 | Server actions, render en servidor, se despliega solo en Vercel.  |
| Hosting                        | **Vercel Pro**, región de funciones `gru1` (São Paulo)                                                                | El plan Hobby no permite uso comercial. Misma región que la base. |
| Base de datos, login, archivos | **Supabase Pro**, región **São Paulo (`sa-east-1`)**                                                                  | Postgres + Auth + Storage + backups diarios.                      |
| Cliente Supabase               | `@supabase/ssr` + `@supabase/supabase-js`                                                                             | Sesión en cookies, compatible con server components.              |
| Mails                          | **Resend** (API para mails de la app y SMTP para los de Supabase Auth) + `react-email` para plantillas                |                                                                   |
| Captcha                        | **Cloudflare Turnstile** (gratis), solo después de 3 intentos fallidos                                                | Se puede validar en el servidor sin mover el DNS a Cloudflare.    |
| Estilos                        | **Tailwind CSS** + variables CSS copiadas de la maqueta (`head.html`)                                                 | Ver fase 1.                                                       |
| Componentes                    | Propios, siguiendo Material Design 3 como la maqueta. `@radix-ui/*` solo para diálogo, menú y tabs (accesibilidad).   | No hay una librería M3 para React mantenida oficialmente.         |
| Íconos                         | Material Symbols Rounded, **auto‑alojada** (no Google Fonts en tiempo de ejecución, por la CSP)                       |                                                                   |
| Tipografías                    | Roboto (texto) y Montserrat (títulos de marca) con `next/font` (auto‑alojadas)                                        |                                                                   |
| Excel                          | **`exceljs`** (leer y escribir .xlsx con listas desplegables)                                                         | El paquete `xlsx` de npm está desactualizado.                     |
| Validación                     | `zod`                                                                                                                 |                                                                   |
| Fechas                         | `date-fns` + `date-fns-tz`                                                                                            |                                                                   |
| Tests                          | **Vitest** (lógica), **pgTAP** vía `supabase test db` (RLS y funciones SQL), **Playwright** (flujos de punta a punta) |                                                                   |
| Migraciones                    | **Supabase CLI** (`supabase/migrations/*.sql`)                                                                        | Todo cambio de base es una migración versionada.                  |

### 3.1 Entornos

| Entorno           | Supabase                                                  | Vercel                       | Dominio                                                           |
| ----------------- | --------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------- |
| Local             | `supabase start` (Docker)                                 | `npm run dev`                | localhost                                                         |
| Pruebas (staging) | Proyecto `flykitchen-pedidos-staging` (plan Free alcanza) | Deploys de preview (cada PR) | URL de preview de Vercel, **protegida** con Vercel Authentication |
| Producción        | Proyecto `flykitchen-pedidos-prod` (Pro)                  | Rama `main`                  | `pedidos.flykitchen.com.ar`                                       |

Datos de prueba (`supabase/seed.sql`) **solo** en local y staging, nunca en producción.

---

## 4. Reglas de negocio (implementar exactamente así)

### 4.1 Días de servicio y menús

- Cada organización elige sus días de servicio (lunes a domingo; **el domingo también existe**).
- Cada organización tiene **su propio menú por fecha**. Cambiar el de una no toca a las otras.
- Un día del menú puede estar **sin servicio** (no aparece para pedir) o marcado **feriado** (se muestra el aviso "Feriado · …" pero se puede pedir si hay servicio).
- Principales: hasta 5 opciones numeradas por posición (1..5). Postres: hasta 2 (1..2), solo si la organización "incluye postre".
- Opción 6 "Dieta adaptada a patología" y 7 "Dieta sin TACC": aparecen solo si la org las tiene habilitadas **y** el usuario tiene esa dieta autorizada. No tienen nombre de plato.
- **Publicación programada** por semana y organización: `publish_at` (desde cuándo se ve el menú) y `orders_open_at` (desde cuándo se puede pedir). Estado: borrador → programado → publicado. No hace falta cron: la visibilidad se calcula comparando con `now()`. "Publicar ahora" pone ambas fechas en `now()`.
- **Biblioteca de platos**: al escribir un plato se sugieren los ya usados (tabla `dishes`). Escribir un nombre nuevo lo agrega a la biblioteca.
- **Copiar menú de otra organización**: copia los platos de la semana elegida (mismas fechas) a la org actual, como borrador.

### 4.2 Horario límite por tramos (por organización)

Configuración por organización:

- `cutoff_time` (ej. 11:00) y `cutoff_day` = `previous` (día anterior) o `same` (mismo día).
- Tramo opcional `late_window_enabled`: hasta `late_window_until` (ej. 15:00, **debe ser posterior** a `cutoff_time`), solo se puede pedir **un único menú**: `late_window_mode` = `surprise` (Menú sorpresa: uno de los platos que sobren, el usuario no sabe cuál) o `option` con `late_window_option` = 1..5 (la opción N de ese día).

Para un pedido del día **D** de la organización **O**, con `C = D − 1 día` si `cutoff_day = previous`, o `C = D` si `same`:

```
fase(O, D, ahora):
  si el menú de la semana de D no está abierto (ahora < orders_open_at)  → 'not_open'
  si ahora < C + cutoff_time                                             → 'open'     (todos los menús)
  si late_window_enabled y ahora < C + late_window_until                 → 'single'   (solo 1 menú)
  si no                                                                  → 'closed'
```

- En `open`: se pide, modifica o cancela libremente.
- En `single`: solo se puede pedir el único menú del tramo; un pedido existente se puede **mantener** o **cambiar por el menú del tramo**; también se puede cancelar.
- En `closed`: **nadie** puede pedir, modificar ni cancelar, **salvo un Admin**. RRHH también respeta el corte.
- Textos exactos de cada caso: ver `vPedido`, `vInicio` y `vOrgs` en la maqueta (ej. "Cada día se cierra a las 11:00 del día anterior. Después de ese horario no se puede pedir ni modificar.").

La función de fase existe **dos veces**: en SQL (`order_phase`, la que manda) y en TypeScript (`src/lib/rules/phase.ts`, solo para mostrar). Tests con los mismos casos para ambas (fase 4).

### 4.3 Pedido

- Un pedido = un usuario + una fecha + un principal (+ postre opcional). Único por usuario y fecha (sin contar cancelados).
- "No consume" en principal = no hay pedido ese día (si había uno, se cancela).
- Postre solo si hay principal y la org incluye postre.
- **Snapshot de nombres**: guardar `main_name` y `dessert_name` al momento del pedido, para que el historial no cambie si después se edita el menú.
- **Repetir semana anterior**: copia por **número de opción** (posición), no por nombre, a los días de esta semana que estén abiertos; si esa opción no existe ese día, deja el día sin pedido y lo avisa. Se abre el asistente con el borrador cargado para confirmar.
- Al tocar **Finalizar pedido** se guarda todo junto y se manda **un mail de confirmación** con el resumen de la semana ("Te enviaremos tus pedidos a (mail)"). El mail no trae links de ingreso con datos.
- Usuario **de licencia** o de organización **inactiva**: no puede pedir (mensaje claro). RRHH no puede pedir por alguien de licencia.
- **Límite de viandas por organización** (`weekly_limit`): nulo = "Sin límite" (valor por defecto). Si está definido y la org ya llegó al máximo de esa semana, los pedidos nuevos se rechazan con "Tu organización llegó al límite de viandas de esta semana. Consultá con RRHH." Los admins pueden superarlo (con confirmación).

### 4.4 Estado y seguimiento del pedido

Estados que ve el usuario: **Pedido → Modificado → En producción** (y Cancelado). **No hay estado "Entregado"** (decisión de Juli, 13/12): la app no registra entregas ni demoras.

- `Pedido`/`Modificado`/`Cancelado`: eventos reales guardados en `order_events`.
- `En producción`: se calcula, cuando la fase del día pasa a `closed`. Es el último estado.
- Un pedido está **"servido"** (`is_served`) cuando su fecha de servicio es hoy o ya pasó y no está cancelado. Es solo una condición interna para habilitar calificar y reclamar; **no se muestra como estado**.

### 4.5 Calificaciones y reclamos

- Se califica **el pedido en general** (la vianda de ese día, principal y postre juntos), una sola vez por pedido, desde el día de servicio en adelante: 1 a 5 estrellas + comentario opcional. Aviso en Inicio: "N pendientes".
- El admin ve cada calificación junto con **lo que pidió** esa persona (principal y postre, tomados del pedido). El "promedio por plato" de Reportes se calcula agrupando las calificaciones por el principal del pedido.
- Promedios con **estrellas fraccionarias** (ej. 4,5 llena media estrella), como `stars()` en la maqueta. Mostrar decimales con coma.
- **Reclamo** ("Reportar problema"): solo sobre un pedido servido (desde el día de servicio en adelante), uno por pedido. Motivo (Llegó tarde / Faltó la vianda o el postre / Plato equivocado / Llegó en mal estado o fría / Otro), texto, foto opcional (máx. 5 MB, jpg/png/webp, se guarda en Storage privado).
- Bandeja admin: Abierto → En curso ("Tomar") → Resuelto ("Resolver" pide una respuesta, que se manda **por mail** al usuario y queda guardada). El usuario ve "Reclamo: (estado)" en Mis pedidos.

### 4.6 Carga por Excel (RRHH de su org; Admin de cualquier org)

- Formato **ancho**: una fila por empleado (activo y no de licencia), columnas = cada día abierto × (Principal, Postre si corresponde).
- Valores: Principal 0 = no consume, 1..5 = opción, 6 = patología, 7 = sin TACC. Postre 0, 1 o 2. Vacío = sin cambios / sin pedido.
- Dos formas de cargar: (a) **pegar** desde Excel en la grilla (TSV del portapapeles, desde la columna Nombre o desde cualquier celda, como en la maqueta); (b) **subir el .xlsx** de la plantilla descargada.
- La plantilla .xlsx se genera con `exceljs` con **listas desplegables** en cada celda con los valores válidos de ese día.
- **Validación fila por fila, en el servidor**, con los mismos mensajes de la maqueta (`validate()`): "escribí un número", "X no es una opción", "no tiene autorizada la dieta…", "postre sin principal", nombre que no está en la lista. **Si hay un solo error no se carga nada.** Se muestra la tabla de opciones del menú debajo.
- La carga se hace en una sola transacción y deja un registro "cargó N pedidos desde Excel".

### 4.7 Excel de salida

- Admin: Excel completo de lo filtrado (incluye DNI y mail).
- RRHH: Excel de su org **sin DNI ni mail**.
- Indicadores: Excel del mes filtrado.
- Toda descarga deja un registro tipo `export` en la actividad.

### 4.8 Indicadores del mes (pestaña de Reportes, alineación ISO 9001)

- Viandas del mes, reclamos (y resueltos), tiempo medio de resolución en días, calificación promedio, pedidos por organización. Filtro por mes y organización. **Sin** "% de entregas a tiempo" ni "entregas a tiempo por semana" (la maqueta los muestra, pero no hay registro de entregas).

### 4.9 Privacidad (alineación ISO 27001)

- **Primer ingreso**: diálogo bloqueante con términos y política de privacidad (texto `TERMS` de la maqueta). Sin aceptar no se puede usar la app (botón Salir). Guardar fecha de aceptación y versión del texto.
- **Descargar mis datos**: archivo (JSON + .xlsx) con perfil y todos sus pedidos, calificaciones y reclamos.
- **Pedir que borren mis datos**: crea una solicitud visible en Usuarios › Revisión de accesos. El admin "Marcar atendido" → se **anonimiza** el perfil (nombre "Usuario eliminado", sin mail/DNI/foto, cuenta de login borrada) y los pedidos quedan sin datos personales para las estadísticas.
- Datos mínimos: nombre, mail, DNI, organización, dieta, foto opcional. La dieta "patología" solo la ven el propio usuario, RRHH de su org y admins.

---

## 5. Esquema de base de datos

Una migración por bloque lógico (`0001_extensions_enums.sql`, `0002_core.sql`, …). Todas las tablas con RLS activado. `created_at timestamptz not null default now()` en todas; `updated_at` con trigger donde haya edición.

```sql
-- 0001 ───────────────────────────────────────────────────────────
create extension if not exists citext;
create extension if not exists pgtap;            -- solo para tests

create type user_role      as enum ('user','hr','admin');
create type diet_type      as enum ('general','pathology','gluten_free');
create type cutoff_day     as enum ('previous','same');
create type late_mode      as enum ('surprise','option');
create type main_choice    as enum ('option','pathology','gluten_free','surprise');
create type order_event    as enum ('created','modified','cancelled');
create type week_status    as enum ('draft','scheduled','published');
create type item_kind      as enum ('main','dessert');
create type claim_status   as enum ('open','in_progress','resolved');
create type claim_reason   as enum ('late','missing','wrong','bad_condition','other');
create type audit_kind     as enum ('change','login','export','permission','privacy');

-- 0002 ───────────────────────────────────────────────────────────
create table organizations (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null unique,           -- "PACKING S.A. - Córdoba"
  active                boolean not null default true,
  service_days          boolean[] not null default '{t,t,t,t,t,f,f}'
                        check (array_length(service_days,1) = 7), -- [lun..dom]
  has_dessert           boolean not null default true,
  diet_pathology        boolean not null default true,
  diet_gluten_free      boolean not null default true,
  cutoff_time           time not null default '12:00',
  cutoff_day            cutoff_day not null default 'previous',
  late_window_enabled   boolean not null default false,
  late_window_until     time,
  late_window_mode      late_mode not null default 'surprise',
  late_window_option    smallint check (late_window_option between 1 and 5),
  weekly_limit          integer check (weekly_limit > 0),   -- null = Sin límite
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not late_window_enabled or late_window_until > cutoff_time),
  check (late_window_mode <> 'option' or late_window_option is not null)
);

create table profiles (
  id                    uuid primary key references auth.users(id) on delete cascade,
  organization_id       uuid references organizations(id),
  role                  user_role not null default 'user',
  full_name             text not null,
  email                 citext not null unique,
  dni                   text,                       -- solo dígitos, 7-8
  diet                  diet_type not null default 'general',
  on_leave              boolean not null default false,
  active                boolean not null default true,
  photo_path            text,                       -- Storage: avatars/{id}/...
  terms_version         text,
  terms_accepted_at     timestamptz,
  deletion_requested_at timestamptz,
  deletion_done_at      timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((role = 'admin') = (organization_id is null))
);

create table app_settings (                         -- una sola fila
  id                 smallint primary key default 1 check (id = 1),
  whatsapp_number    text not null default '+54 9 351 000-0000',
  whatsapp_is_sample boolean not null default true,  -- muestra "Número de ejemplo"
  whatsapp_message   text not null default 'Hola, tengo una consulta sobre mi pedido.',
  whatsapp_enabled   boolean not null default true,
  terms_version      text not null default '2026-12',
  updated_at timestamptz not null default now(),
  updated_by uuid references profiles(id)
);

-- 0003 menús ─────────────────────────────────────────────────────
create table dishes (                               -- biblioteca de platos
  id uuid primary key default gen_random_uuid(),
  name citext not null unique,
  created_at timestamptz not null default now()
);

create table menu_weeks (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  week_start      date not null check (extract(isodow from week_start) = 1),
  status          week_status not null default 'draft',
  publish_at      timestamptz,
  orders_open_at  timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, week_start)
);

create table menu_days (
  id           uuid primary key default gen_random_uuid(),
  menu_week_id uuid not null references menu_weeks(id) on delete cascade,
  date         date not null,
  has_service  boolean not null default true,
  is_holiday   boolean not null default false,
  unique (menu_week_id, date)
);

create table menu_items (
  id          uuid primary key default gen_random_uuid(),
  menu_day_id uuid not null references menu_days(id) on delete cascade,
  kind        item_kind not null,
  position    smallint not null,
  dish_id     uuid not null references dishes(id),
  unique (menu_day_id, kind, position),
  check ((kind = 'main' and position between 1 and 5) or (kind = 'dessert' and position between 1 and 2))
);

-- 0004 pedidos ───────────────────────────────────────────────────
create table orders (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  user_id         uuid not null references profiles(id),
  service_date    date not null,
  main_choice     main_choice not null,
  main_item_id    uuid references menu_items(id),       -- si main_choice = 'option'
  main_position   smallint,                             -- 1..5 (para "repetir semana")
  main_name       text not null,                        -- snapshot
  dessert_item_id uuid references menu_items(id),       -- null = no consume
  dessert_position smallint,
  dessert_name    text,
  cancelled_at    timestamptz,
  cancelled_by    uuid references profiles(id),
  created_by      uuid not null references profiles(id),
  updated_by      uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((main_choice = 'option') = (main_item_id is not null))
);
create unique index orders_one_per_day on orders (user_id, service_date) where cancelled_at is null;
create index on orders (organization_id, service_date);

create table order_events (
  id         bigint generated always as identity primary key,
  order_id   uuid not null references orders(id) on delete cascade,
  event      order_event not null,
  actor_id   uuid references profiles(id),
  detail     text,                                     -- "cambió a Pollo al curry"
  created_at timestamptz not null default now()
);

-- 0005 calidad ───────────────────────────────────────────────────
create table ratings (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null unique references orders(id),
  user_id    uuid not null references profiles(id),
  stars      smallint not null check (stars between 1 and 5),
  comment    text check (length(comment) <= 500),
  created_at timestamptz not null default now()
);

create table claims (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null unique references orders(id),
  user_id         uuid not null references profiles(id),
  organization_id uuid not null references organizations(id),
  reason          claim_reason not null,
  description     text check (length(description) <= 1000),
  photo_path      text,                              -- Storage: claims/{id}/...
  status          claim_status not null default 'open',
  taken_by        uuid references profiles(id),
  taken_at        timestamptz,
  response        text,
  resolved_by     uuid references profiles(id),
  resolved_at     timestamptz,
  created_at timestamptz not null default now()
);

create table access_reviews (                       -- revisión trimestral de accesos
  id         uuid primary key default gen_random_uuid(),
  done_by    uuid not null references profiles(id),
  done_at    timestamptz not null default now(),
  notes      text
);

-- 0006 seguridad ─────────────────────────────────────────────────
create table audit_log (
  id          bigint generated always as identity primary key,
  at          timestamptz not null default now(),
  actor_id    uuid,                                  -- sin FK: debe sobrevivir a borrados
  actor_name  text not null,
  actor_role  user_role,
  organization_id uuid,                              -- org del actor (para filtrar "RRHH de X")
  kind        audit_kind not null,
  action      text not null,                         -- frase legible: "cambió el horario límite de PACKING S.A. a las 11:00"
  entity      text,                                  -- 'organizations', 'orders', ...
  entity_id   text,
  details     jsonb,                                 -- antes/después
  ip          inet
);

create table login_attempts (                       -- solo accesible con service_role
  id         bigint generated always as identity primary key,
  email_hash text not null,                          -- sha256(lower(email))
  ip         inet,
  success    boolean not null,
  at         timestamptz not null default now()
);
create index on login_attempts (email_hash, at desc);
create index on login_attempts (ip, at desc);
```

### 5.1 Storage

- Bucket `avatars` (privado). Ruta `{user_id}/{uuid}.webp`. Redimensionar a 256×256 en el servidor antes de subir (o en el cliente con canvas). Máx. 2 MB.
- Bucket `claims` (privado). Ruta `{claim_id}/{uuid}.{ext}`. Máx. 5 MB.
- Se sirven con **URLs firmadas** de corta duración (10 min). Políticas de Storage equivalentes a las de las tablas.

### 5.2 Funciones auxiliares (SQL, `security definer`, `stable`, `search_path = ''`)

```sql
current_role_app()   returns user_role   -- rol del usuario logueado (de profiles)
current_org()        returns uuid        -- organización del usuario logueado
is_admin()           returns boolean
order_phase(org uuid, d date, at timestamptz default now()) returns text  -- 'not_open'|'open'|'single'|'closed' (4.2)
order_status(o orders) returns text      -- 'ordered'|'modified'|'in_production'|'cancelled' (4.4)
is_served(o orders)   returns boolean   -- fecha de servicio <= hoy y no cancelado (habilita calificar y reclamar)
```

### 5.3 Escritura de pedidos solo por funciones (RPC)

Los clientes **no** hacen `insert/update/delete` directo en `orders`. Todo pasa por funciones `security definer` que validan las reglas y escriben `order_events` y `audit_log` en la misma transacción:

- `save_week_orders(p_user uuid, p_week_start date, p_days jsonb)` — el asistente "Finalizar pedido". `p_days` = `[{date, main: {choice, position}|null, dessert_position|null}]`. Valida por cada día: permiso del actor (él mismo / RRHH de la misma org / admin), org activa, usuario activo y no de licencia, día de servicio con menú publicado, **fase** (4.2, los admins la saltean), opción válida ese día, dieta autorizada, postre permitido, límite semanal. Devuelve el resumen o un error por día con mensaje en español.
- `set_order(p_user, p_date, p_main jsonb, p_dessert_position)` — un solo día (celda de la grilla RRHH, agregar/editar de admin).
- `cancel_order(p_order uuid)`.
- `import_orders(p_org uuid, p_rows jsonb)` — carga por Excel; todo o nada.

### 5.4 Políticas RLS (resumen; escribir una por operación)

| Tabla                   | Usuario                                                                                                       | RRHH                                                                                                             | Admin                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `organizations`         | select la suya                                                                                                | select la suya                                                                                                   | select todas; insert/update                          |
| `profiles`              | select su fila; update solo `photo_path`, `terms_*` y `deletion_requested_at` (el resto lo cambia RRHH/Admin) | select su org; update solo `diet`, `on_leave` y `active` (baja) de su org (no `role`, no admins; **sin insert**) | select todas; insert/update (alta, baja, `role`)     |
| `app_settings`          | select                                                                                                        | select                                                                                                           | update                                               |
| `dishes`                | —                                                                                                             | —                                                                                                                | select/insert                                        |
| `menu_weeks/days/items` | select de su org si `publish_at <= now()`                                                                     | ídem                                                                                                             | todo                                                 |
| `orders`                | select las suyas                                                                                              | select las de su org                                                                                             | select todas                                         |
| `order_events`          | select de sus pedidos                                                                                         | de su org                                                                                                        | todas                                                |
| `ratings`               | insert/select las suyas (si el pedido está servido)                                                           | select de su org                                                                                                 | select todas                                         |
| `claims`                | insert/select los suyos                                                                                       | —                                                                                                                | select/update                                        |
| `access_reviews`        | —                                                                                                             | —                                                                                                                | todo                                                 |
| `audit_log`             | —                                                                                                             | select de su org (solo acciones de RRHH de su org)                                                               | select todo. **Nadie** puede update/delete (ver 6.5) |
| `login_attempts`        | —                                                                                                             | —                                                                                                                | — (solo `service_role`)                              |

Escribir las columnas editables con `grant update (col, …)` por rol además de la política, para que RRHH no pueda cambiar `role` aunque la política le deje tocar la fila.

---

## 6. Seguridad (aprobada por Juli)

### 6.1 Ingreso

- Mail + contraseña (Supabase Auth). Contraseña mínima 10 caracteres; Supabase con "leaked password protection" activado (si el plan lo ofrece).
- Botón **mostrar contraseña** (ojo). **Recordarme**: si está tildado, cookies de sesión persistentes (30 días); si no, cookies de sesión del navegador.
- **Captcha tras 3 intentos fallidos**: el login es una server action que (1) cuenta fallos en `login_attempts` para ese mail **o** esa IP en los últimos 15 minutos; (2) si hay ≥ 3, exige y verifica el token de Turnstile en el servidor antes de intentar; (3) llama a `signInWithPassword`; (4) registra el intento. Mensaje de error único: "Mail o contraseña incorrectos" (no revelar si el mail existe). Tras 10 fallos en 15 min, bloquear 15 min.
- **¿Olvidaste tu contraseña?**: mail de Supabase (por SMTP de Resend) con link para crear una nueva. Mensaje siempre igual exista o no el mail.
- Altas de usuarios: **un admin** (cualquier perfil, individual o por Excel) o **RRHH** (solo empleados de su organización, perfil Usuario) y al usuario le llega un **mail de invitación** "Creá tu contraseña" (link de un solo uso, sin datos). No hay contraseñas provisorias.
- **Cerrar sesión en todos los dispositivos**: solo admins (para sí mismos y para cualquier usuario, desde Usuarios y desde Actividad). Implementación: función `security definer` que borra las filas de `auth.sessions` del usuario + JWT de vida corta (10 min) en la config de Auth. Mostrar cantidad de sesiones abiertas (conteo de `auth.sessions`).
- Sin 2FA y sin passkeys (decisión de Juli).
- Registrar cada ingreso en `audit_log` (`kind = 'login'`) y cada bloqueo/captcha en "Ingresos bloqueados" (panel de Actividad).

### 6.2 Página

- HTTPS siempre + **HSTS** (`max-age=63072000; includeSubDomains`).
- **CSP** con nonce generado en `middleware.ts`: `default-src 'self'`; `script-src 'self' 'nonce-…' https://challenges.cloudflare.com`; `frame-src https://challenges.cloudflare.com`; `connect-src 'self' https://<proyecto>.supabase.co`; `img-src 'self' data: blob: https://<proyecto>.supabase.co`; `frame-ancestors 'none'`; `object-src 'none'`; `base-uri 'self'`.
- Además: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- Redirigir cualquier dominio `*.vercel.app` de producción al dominio oficial.
- Rutas protegidas por rol en `middleware.ts` **y** en cada layout/página del servidor **y** por RLS.

### 6.3 Permisos de admin

**No hay permisos parciales**: todo admin puede todo (decisión de Juli). Para el servidor alcanza con `is_admin()`. Siempre debe quedar **al menos un admin activo** (la app no deja dar de baja ni cambiar el perfil del último).

### 6.4 Mails

- Remitente `Fly Kitchen <pedidos@flykitchen.com.ar>` (dominio verificado en Resend con SPF/DKIM; DMARC en el dominio).
- Ningún mail pide la contraseña ni trae links que inicien sesión con datos cargados. Pie fijo: "Fly Kitchen nunca te va a pedir tu contraseña por mail."
- Mails: confirmación de pedido, respuesta a reclamo, invitación/alta, recuperar contraseña, aviso a admins de revisión trimestral de accesos (1/1, 1/4, 1/7, 1/10, por Vercel Cron).

### 6.5 Registro de actividad inmutable

- `audit_log` sin políticas de update/delete + `revoke update, delete, truncate on audit_log from authenticated, anon, service_role` + trigger `before update or delete` que lanza excepción.
- Las escrituras se hacen desde una función `log_action(kind, action, entity, entity_id, details)` `security definer` que completa actor, rol, org e IP (IP se pasa desde el servidor Next).
- Se registra: ingresos, exportaciones, cambios de perfil, altas y bajas, todo cambio de RRHH y Admin (pedidos por otros, menús, organizaciones, configuración, empleados, licencias, dietas, cargas por Excel, reclamos), y privacidad (descarga y borrado de datos).
- Pantalla Actividad: línea de tiempo agrupada por día, filtros "Quién" (Todos / Admins de Fly Kitchen / Usuarios / RRHH de cada org) y tipo (Cambios, Ingresos, Exportaciones, Permisos), etiqueta "No se puede editar ni borrar".
- Retención: no se borra (se conserva 3 años; ver 11.1).

### 6.6 Backups

- Supabase Pro: backups diarios (7 días).
- Extra: GitHub Action semanal (`.github/workflows/backup.yml`) que hace `pg_dump` de producción, lo cifra con `age` (clave pública en el repo, privada en poder de Fly Kitchen) y lo sube a un bucket privado separado. Retención 12 semanas. Probar una **restauración** en staging una vez por trimestre (documentado en `docs/07-operacion.md`).

---

## 7. Estructura del repositorio

Ver `ESTRUCTURA-REPO.md` (documento aparte). Respetala desde la fase 0.

---

## 8. Fases

Cada fase: **objetivo → tareas → criterios de aceptación**. No empieces una fase sin terminar la anterior.

### Fase 0 · Esqueleto del proyecto

**Tareas**

1. `create-next-app` con TypeScript, App Router, ESLint, Tailwind, `src/`, alias `@/*`.
2. Prettier, `typecheck` (`tsc --noEmit`), Vitest, Playwright, Husky + lint-staged (lint y formato antes de cada commit).
3. Supabase CLI: `supabase init`, `config.toml` (zona horaria, auth: sin confirmación por mail para invitados, JWT 600 s).
4. Estructura de carpetas y documentos de `ESTRUCTURA-REPO.md` (README, `docs/`, plantillas de PR e issues, `.env.example`, `CODEOWNERS`).
5. Copiar la maqueta a `docs/maqueta/` y el PDF de funciones convertido a `docs/funciones-por-perfil.md`.
6. CI en GitHub Actions (`ci.yml`): instalar, lint, typecheck, tests unitarios, `supabase db start` + `supabase test db`, build.
7. Conectar Vercel (región `gru1`) y verificar un deploy de preview.

**Aceptación**

- [ ] `npm run dev` muestra una página "Fly Kitchen · en construcción".
- [ ] CI verde en el primer PR.
- [ ] Deploy de preview funcionando y protegido.
- [ ] README explica cómo levantar el proyecto en 5 pasos.

### Fase 1 · Sistema de diseño (paridad con la maqueta)

**Tareas**

1. `src/styles/tokens.css`: copiar **todas** las variables de `head.html` (`--or`, `--pri`, `--s0..s4`, `--ink`, `--err`, `--ok`, etc., con `light-dark()`), tipografía (Roboto 400/500/700, Montserrat 700/800), radios y elevaciones. Mapearlas en `tailwind.config`.
2. Tema claro/oscuro según el sistema (`color-scheme: light dark`) **y** selector manual en Perfil (guardar en cookie). Juli usa modo oscuro: revisar siempre los dos.
3. Logos: `logo-light.png` y `logo-dark.png` en `public/brand/`, componente `<Logo>` que cambia con el tema.
4. Componentes en `src/components/ui/` (cada uno con story simple en `/dev/componentes`, solo visible en local/staging): `Button` (filled negro / naranja en oscuro, tonal, outlined, text, danger, ícono), `IconButton`, `TextField` (con label flotante, error, ayuda), `Select`, `Switch` con título y subtítulo, `Checkbox`, `Radio list` (estilo `li` de la maqueta), `Chip`/filtros, `Tabs`, `Card` (elevated/filled), `List`/`ListItem`, `Table` (responsive "stack" en celular), `Pill` (ok/warn/err/pri), `Note` (info/ok/warn/err con ícono), `Dialog` (con modo bloqueante), `Snackbar`, `Stars` (fraccionarias + interactivo), `Avatar` (foto o iniciales), `Kpi`, `Bar` (barra de progreso), `Stepper` (pasos por día), `Timeline`, `Fab`.
5. Botones junto a campos: rectangulares y **mismo alto (56 px)** que el campo.
6. Shell (`src/components/layout/`): barra superior con logo, nombre, organización y menú de cuenta; **celular (<840 px)**: barra de navegación abajo; **escritorio**: navigation rail/drawer lateral. Entradas de menú por perfil exactamente como `NAV` en la maqueta.
7. Accesibilidad: foco visible, `aria-*` como la maqueta, contraste AA en ambos temas, objetivos táctiles ≥ 44 px.

**Aceptación**

- [ ] `/dev/componentes` muestra todos los componentes en claro y oscuro.
- [ ] Captura de cada componente comparada con la maqueta: mismos colores, tipografías y tamaños (adjuntar capturas al PR).
- [ ] Lighthouse accesibilidad ≥ 95 en `/dev/componentes`.

### Fase 2 · Base de datos, RLS y datos de prueba

**Tareas**

1. Migraciones de la sección 5 completas (tablas, índices, triggers `updated_at`, funciones auxiliares, RLS, grants por columna, Storage y sus políticas, inmutabilidad de `audit_log`).
2. Trigger `on auth.users insert` que **no** crea perfil solo: los perfiles los crea el servidor al invitar (para tener org/rol). Si un usuario de Auth no tiene perfil, no puede entrar.
3. `supabase/seed.sql` con los datos de la maqueta: 4 organizaciones (DEMO, PACKING, CORTEVA, ANJOR con sus horarios), los usuarios de `NAMES` (contraseña `demo1234`, **solo local/staging**), 3 admins, menús de la semana actual y la siguiente con los platos de `MENU`, algunos pedidos, reclamos, calificaciones y actividad.
4. Tipos TypeScript generados (`supabase gen types` → `src/lib/supabase/database.types.ts`) y script `npm run db:types`.
5. Tests pgTAP en `supabase/tests/`: por cada tabla, qué puede ver y hacer cada rol (incluye: RRHH de org A no ve nada de org B; usuario no puede cambiar su `role`; nadie puede borrar `audit_log`; admin sin `menus` no puede editar menús).

**Aceptación**

- [ ] `supabase db reset` deja la base con los datos de prueba sin errores.
- [ ] `supabase test db` pasa con ≥ 60 aserciones de RLS.
- [ ] Documentado en `docs/05-base-de-datos.md` con diagrama (Mermaid `erDiagram`).

### Fase 3 · Ingreso, sesión y permisos

**Tareas**

1. Pantalla de login idéntica a la maqueta (`login()`): panel de marca a la izquierda en escritorio, formulario, ojo, Recordarme, ¿Olvidaste tu contraseña?, captcha Turnstile tras 3 fallos (6.1). Sin la leyenda "Maqueta: …".
2. Recuperar contraseña y "Crear contraseña nueva" (también usada por la invitación).
3. `middleware.ts`: refresco de sesión de Supabase, CSP con nonce, headers de seguridad, redirección por rol (Usuario → `/inicio`, RRHH → `/rrhh/pedidos`, Admin → `/admin/reportes`).
4. Helpers de servidor `requireUser()`, `requireRole('hr')`, `requireAdmin()` que cortan con 403.
5. Diálogo bloqueante de **términos** en el primer ingreso (y cuando cambie `terms_version`).
6. Cerrar sesión; cerrar sesión en todos los dispositivos (admin).
7. Registro de ingresos y de intentos bloqueados.

**Aceptación**

- [ ] Test e2e: 3 contraseñas mal → aparece captcha; correcta + captcha → entra.
- [ ] Test e2e: un Usuario que escribe `/admin/menus` en la barra recibe 403/redirección.
- [ ] Headers verificados con un test (CSP, HSTS, frame-ancestors).
- [ ] Recordarme apagado → al cerrar el navegador hay que volver a entrar.

### Fase 4 · Motor de reglas (horario límite, fases, estados)

**Tareas**

1. `order_phase` y `order_status` en SQL; espejo en `src/lib/rules/phase.ts` y `status.ts`.
2. Tabla de casos compartida (`tests/fixtures/phase-cases.json`) usada por Vitest **y** por pgTAP: corte día anterior/mismo día, con y sin tramo único, sorpresa y opción N, domingo, cambio de mes, justo en el minuto del corte (a las 11:00:00 ya está cerrado), semana sin publicar.
3. RPC de pedidos (5.3) con todas las validaciones de 4.3 y mensajes en español.

**Aceptación**

- [ ] ≥ 30 casos de fase, idénticos en TS y SQL, todos verdes.
- [ ] Tests de RPC: no se puede pedir en `closed` (salvo admin), en `single` solo el menú del tramo, dieta no autorizada rechazada, límite semanal respetado, licencia rechazada.

### Fase 5 · Perfil Usuario

Pantallas (rutas en `src/app/(app)/`): `/inicio`, `/pedir`, `/mis-pedidos`, `/calificar`, `/perfil`, `/ayuda`.

**Tareas**

1. **Inicio** (`vInicio`): saludo, tarjeta de la semana con viandas pedidas, texto del próximo corte o tramo único, botones Nuevo pedido / Repetir semana anterior, lista "Esta semana" con estado del día (Abierto / Solo 1 menú / Cerrado), tarjetas Calificar (con "N pendientes"), Mi perfil, Atención por WhatsApp (si está activado; abre `https://wa.me/<número>?text=<mensaje>`).
2. **Pedir** (`vPedido`): paso por día de servicio + paso Confirmar; radios de principal (No consume, opciones, 6/7 si corresponde, sorpresa en tramo único), postre si hay principal; avisos de corte y tramo; días cerrados en solo lectura; resumen; **Finalizar pedido** → RPC `save_week_orders` → snackbar + mail de confirmación.
3. **Mis pedidos** (`vMis`): semana actual con estado, Seguimiento (línea de tiempo con eventos reales + calculados), Modificar / Cancelar (con confirmación) mientras esté abierto, Reportar problema en pedidos servidos, estado del reclamo; semanas anteriores con cantidad de viandas y Repetir.
4. **Calificar** (`vCalif`): una tarjeta por **pedido** servido sin calificar (muestra el día, el principal y el postre), estrellas + comentario. Texto: "Calificá cada pedido. Tu opinión llega directo a la cocina."
5. **Mi perfil** (`vPerfil`): foto (subir/cambiar/quitar), datos (mail, organización, DNI, dieta autorizada) en solo lectura, cambiar contraseña, tema claro/oscuro, términos (ver), descargar mis datos, pedir borrado.
6. **Ayuda** (`vAyuda`): textos por perfil de la maqueta.

**Aceptación**

- [ ] Test e2e completo: ingresar → pedir 3 días → finalizar → ver en Mis pedidos → modificar uno → cancelar otro.
- [ ] Con el reloj simulado después del corte, el día aparece Cerrado y la RPC rechaza el cambio.
- [ ] En tramo sorpresa solo aparece "Menú sorpresa" con el aviso de la maqueta.
- [ ] Mail de confirmación recibido (en local: Inbucket de Supabase / modo test de Resend).
- [ ] Revisado en 375 px y 1280 px, claro y oscuro.

### Fase 6 · Perfil RRHH

Rutas: `/rrhh/pedidos`, `/rrhh/empleados`, `/rrhh/reportes`, `/rrhh/cargar-excel`, más `/pedir` y `/perfil` propios.

**Tareas**

1. **Pedidos** (`vEquipo`): selector de semana (actual editable, anteriores solo lectura con aviso), KPIs (empleados y de licencia, hicieron pedido, viandas, sin pedido para el próximo día abierto), grilla empleado × día con celda tocable en días abiertos (diálogo para pedir/cambiar/anular por el empleado), Descargar Excel (sin DNI/mail), botón Cargar por Excel.
2. **Empleados** (`vEmpleados`): buscador, dar de baja (con confirmación; desactiva, no borra, cierra sus sesiones), licencia, dieta autorizada. **Con** botón "Agregar empleado" (decisión de Juli, 15/12: RRHH da de alta a empleados de su organización con perfil Usuario; le llega el mail "Creá tu contraseña"). Ayuda de RRHH: "Empleados: altas, bajas, licencias y dietas autorizadas".
3. **Reportes** (`repBody` sin columna de organizaciones): filtros semana/día, KPIs, platos más pedidos, Excel.
4. **Cargar por Excel** (`vCarga`): 3 pasos, Copiar plantilla, Descargar plantilla .xlsx, Probar con un ejemplo (solo staging), Vaciar, grilla pegable, validación en vivo (cliente) + definitiva (servidor), errores en rojo, botón "Cargar N pedidos" bloqueado si hay errores, tabla de opciones del menú.

**Aceptación**

- [ ] RRHH de PACKING no puede ver ni tocar nada de CORTEVA (test e2e manipulando IDs en la URL y en el cuerpo de la server action).
- [ ] El Excel de RRHH no tiene columnas DNI ni mail.
- [ ] Carga por Excel con 1 error no carga nada; corregido, carga todo y queda en Actividad.

### Fase 7 · Admin: menús, organizaciones y configuración

Rutas: `/admin/menus`, `/admin/organizaciones`, `/admin/configuracion`.

**Tareas**

1. **Menús** (`vMenus`): organización, semana (con estado publicada/programada/borrador), chips por día de servicio (con "sin servicio"/"feriado"/"N platos"), switches Hay servicio / Es feriado, principales y postres con autocompletado de la biblioteca, agregar/quitar, Programar (publicar el / abrir pedidos el), Biblioteca, Copiar de otra organización, Guardar borrador, Publicar ahora. Advertir si se edita un menú con pedidos ya hechos (los pedidos conservan su snapshot).
2. **Organizaciones** (`vOrgs`): selector + Nueva organización; tarjeta Horario límite con tramos y el resumen visual ("Hasta las 11:00 · Todos los menús" / "De 11:00 a 15:00 · Solo menú sorpresa" / "Desde las 15:00 · Cerrado") y el ejemplo; días de servicio; incluye postre; dietas; límite de viandas con **Sin límite activado por defecto**; organización activa; "Último cambio: …"; Guardar cambios.
3. **Configuración** (`vConfig`): número de WhatsApp (validar formato internacional), aviso "Número de ejemplo" mientras sea el de ejemplo, mensaje inicial, mostrar/ocultar botón, vista previa.

**Aceptación**

- [ ] Un menú programado para mañana no lo ve el usuario hoy; mañana a la hora indicada sí.
- [ ] Cambiar el horario de una org no cambia las demás y queda en Actividad con antes/después.
- [ ] No se puede guardar un tramo único que termine antes del horario límite (mensaje de la maqueta).

### Fase 8 · Admin: pedidos, usuarios, reclamos, reportes y actividad

Rutas: `/admin/reportes`, `/admin/pedidos`, `/admin/reclamos`, `/admin/usuarios`, `/admin/actividad`, `/admin/cargar-excel`.

**Tareas**

1. **Pedidos** (`vAPedidos`): filtros organización/día/semana/usuario, contador, tabla paginada (50 por página), Seguimiento, Editar, Eliminar (con confirmación), Agregar pedido (FAB en celular), Cargar por Excel.
2. **Usuarios** (`vUsuLista` + `vAccesos`): filtros (todas / admins / org), buscar, Importar desde Excel (columnas Organización, Nombre, DNI, Correo, Perfil, Dieta; validación previa; invitaciones), alta individual (→ mail de invitación), cambiar perfil, sesiones abiertas + Cerrar, baja (con confirmación; desactiva, no borra). Sin chips de permisos. Pestaña **Revisión de accesos**: KPIs por perfil, "sin ingresar hace 90 días o más", pedidos de borrado de datos (Marcar atendido → anonimizar), tabla, "Marcar revisión como hecha".
3. **Reclamos** (`vReclamos`): chips por estado con contadores, tarjetas, Tomar, Resolver (respuesta obligatoria → mail).
4. **Reportes** (`vReportes`): pestañas Semana (filtros, KPIs, por organización con barra de límite o "Sin límite", platos más pedidos, Excel), Indicadores del mes (4.8), Calificaciones (promedio por plato últimas 4 semanas con estrellas fraccionarias; lista de calificaciones con estrellas, comentario, persona, organización y **lo que pidió** (principal y postre), filtrable por org).
5. **Actividad** (`vActividad`): 6.5 + tarjeta Cerrar sesiones + tarjeta Ingresos bloqueados.
6. Las consultas de reportes como **vistas o funciones SQL** (no traer todo a Node).

**Aceptación**

- [ ] RRHH no puede crear usuarios (test llamando a la acción directamente) y solo puede dar de baja empleados de su organización.
- [ ] No se puede dar de baja ni cambiar de perfil al último admin activo.
- [ ] Excel descargado = exactamente lo filtrado en pantalla; descarga registrada.
- [ ] Indicadores coinciden con un cálculo manual sobre los datos de prueba (test).

### Fase 9 · Mails

**Tareas**

1. Plantillas `react-email` en `src/emails/` con logo y colores de marca, versión texto plano: confirmación de pedido (tabla de la semana), respuesta a reclamo, invitación, recuperar contraseña, aviso de revisión de accesos.
2. Plantillas de Supabase Auth (invitación, recuperación) en español, configuradas en `supabase/config.toml` y en el panel (documentar).
3. Envío con Resend desde `src/lib/mail/`; si falla, no rompe el pedido (se registra el error y se reintenta 1 vez).
4. Vercel Cron trimestral para el aviso de revisión de accesos.

**Aceptación**

- [ ] Todos los mails probados en Gmail y Outlook, claro/oscuro, celular.
- [ ] Ninguno contiene la palabra "contraseña" salvo el de recuperación y el pie de seguridad.

### Fase 10 · Endurecimiento, operación y documentación

**Tareas**

1. Revisión de seguridad completa contra la sección 6 (checklist en `docs/06-seguridad.md`). Correr `npm audit` y resolver altos/críticos.
2. Backup semanal cifrado (6.6) y procedimiento de restauración probado en staging.
3. Monitoreo: logs de Vercel y Supabase; alerta por mail si fallan el backup o el cron. (Opcional: Sentry, solo si Juli lo aprueba.)
4. Rendimiento: páginas principales < 2 s en 4G; consultas con índices (revisar con `explain`).
5. Manuales cortos por perfil en `docs/manuales/` (con capturas) y matriz ISO en `docs/08-iso-27001-9001.md`.
6. `CHANGELOG.md` con la versión 1.0.0.

**Aceptación**

- [ ] Restauración de backup probada y documentada.
- [ ] Sin vulnerabilidades altas/críticas.
- [ ] Juli puede seguir el manual de Admin sin ayuda.

### Fase 11 · Prueba con usuarios reales y salida

**Tareas**

1. Staging con datos reales de 1 organización piloto (los que pase Juli) y 1 semana de prueba.
2. Corregir lo que surja (PRs chicos).
3. Producción: migraciones, configuración de Auth/SMTP, crear el primer admin (script `scripts/crear-admin.ts`), importar organizaciones y usuarios, cargar menú, programar apertura.
4. Dominio `pedidos.flykitchen.com.ar` y botón en WordPress (lo hace Juli; ver su paso a paso).
5. Etiqueta `v1.0.0` y release en GitHub.

**Aceptación**

- [ ] Una semana completa de pedidos reales sin incidentes graves.
- [ ] `/pedidos/` de WordPress redirige a la app.

---

## 9. Variables de entorno

| Variable                                                       | Dónde                                          | Secreta             |
| -------------------------------------------------------------- | ---------------------------------------------- | ------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                                     | Vercel + local                                 | No                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` (o la nueva _publishable key_) | Vercel + local                                 | No (RLS la protege) |
| `SUPABASE_SERVICE_ROLE_KEY` (o _secret key_)                   | Vercel (solo Production/Preview según entorno) | **Sí**              |
| `RESEND_API_KEY`                                               | Vercel                                         | **Sí**              |
| `MAIL_FROM` = `Fly Kitchen <pedidos@flykitchen.com.ar>`        | Vercel                                         | No                  |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`                               | Vercel                                         | No                  |
| `TURNSTILE_SECRET_KEY`                                         | Vercel                                         | **Sí**              |
| `APP_URL` = `https://pedidos.flykitchen.com.ar`                | Vercel                                         | No                  |
| `CRON_SECRET`                                                  | Vercel                                         | **Sí**              |
| `BACKUP_DATABASE_URL`, `BACKUP_AGE_PUBLIC_KEY`                 | Secrets de GitHub Actions                      | **Sí** / No         |

`.env.example` con todas, sin valores. Nunca commitear `.env.local`.

---

## 10. Definición de "terminado" (para cada PR)

- [ ] Hace lo que dice la fase y nada más.
- [ ] Textos en español iguales a la maqueta.
- [ ] Probado en celular (375 px) y escritorio (1280 px), claro y oscuro.
- [ ] Permisos validados en servidor + test.
- [ ] Acciones de RRHH/Admin registradas en Actividad.
- [ ] Tests, lint y typecheck verdes en CI.
- [ ] Docs actualizadas (y `CHANGELOG.md` si cambia algo visible).

---

## 11. Decisiones

### 11.1 Resueltas por Juli (13/12)

| Tema                      | Decisión                                                                                                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado "Entregado"        | No existe. El seguimiento termina en "En producción".                                                                                                           |
| Permisos de admin         | Todos los admins tienen todos los permisos.                                                                                                                     |
| Altas y bajas de usuarios | Altas: admins y RRHH (RRHH solo empleados de su organización); el usuario nuevo recibe un mail "Creá tu contraseña". Bajas: admins y RRHH (de su organización). |
| Calificación              | Una por pedido, del pedido en general. El admin ve qué pidió.                                                                                                   |
| Usuario de licencia       | Puede entrar a la app, pero no pedir.                                                                                                                           |
| Retención                 | Pedidos 5 años, registro de actividad 3 años.                                                                                                                   |

### 11.2 Pendientes (datos de Juli)

| Tema                                | Cómo se resuelve                         | Antes de |
| ----------------------------------- | ---------------------------------------- | -------- |
| Número real de WhatsApp             | Lo carga un admin en Configuración       | Fase 11  |
| Organizaciones y usuarios iniciales | Juli los pasa en el Excel de importación | Fase 11  |
| Organización piloto                 | Juli la elige                            | Fase 11  |
