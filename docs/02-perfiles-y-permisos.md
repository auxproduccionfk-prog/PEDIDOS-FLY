# 02 · Perfiles y permisos

Jerarquía: Admin > RRHH > Usuario. Todo permiso se valida en el servidor (RLS en Postgres + chequeo en la acción).

| Perfil                | Alcance                  | Puede                                                                                                                                                                                                                                 |
| --------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Usuario**           | Solo lo suyo             | Pedir, modificar/cancelar antes del corte, repetir semana anterior, ver seguimiento, reportar problema, calificar cada pedido, Mi perfil, Ayuda, WhatsApp.                                                                            |
| **RRHH**              | Solo su organización     | Lo del Usuario + grilla semanal de su org, pedir/anular por un empleado en días abiertos, cargar por Excel, empleados (ver, **dar de baja**, licencia, dieta; **sin alta**), reportes de su org, Excel de su org sin DNI ni mails.    |
| **Admin Fly Kitchen** | Todas las organizaciones | Reportes, pedidos de cualquiera (aun con el día cerrado), carga por Excel, reclamos, menús por organización, organizaciones, usuarios (alta, baja, perfil, importar, cerrar sesiones, revisión de accesos), actividad, configuración. |

- **Todos los admins tienen todos los permisos.** Siempre queda al menos un admin activo.
- **Solo los admins dan de alta usuarios.** RRHH puede dar de baja a empleados de su organización.
- Cerrar sesión en todos los dispositivos: solo admins.
