# 03 · Reglas de negocio

La definición completa está en [PLAN.md §4](PLAN.md). Resumen:

## Horario límite por tramos (por organización)

Para un pedido del día D: `C = D − 1` si `cutoff_day = previous`, o `C = D` si `same`.

1. Menú de la semana no abierto → `not_open`.
2. Antes de `C + cutoff_time` → `open` (todos los menús).
3. Si hay tramo único y antes de `C + late_window_until` → `single` (solo un menú: sorpresa u opción N).
4. Si no → `closed` (nadie pide ni modifica, salvo un Admin).

## Estados del pedido

Pedido → Modificado → En producción (y Cancelado). **No hay "Entregado".** "Servido" es solo una condición interna para calificar y reclamar.

## Glosario UI ↔ código

| En pantalla           | En código                              |
| --------------------- | -------------------------------------- |
| Organización          | `organization`                         |
| Usuario / empleado    | `profile` (rol `user`)                 |
| RRHH                  | rol `hr`                               |
| Admin                 | rol `admin`                            |
| Vianda / pedido       | `order` (una fila por usuario por día) |
| Principal / Postre    | `main` / `dessert`                     |
| Horario límite        | `cutoff`                               |
| Tramo de un solo menú | `late_window`                          |
| Menú sorpresa         | `surprise`                             |
| Licencia              | `on_leave`                             |
| Reclamo               | `claim`                                |
| Registro de actividad | `audit_log`                            |
| Semana                | `week_start` (siempre lunes)           |

Zona horaria de todo: `America/Argentina/Cordoba`.
