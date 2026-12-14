# 0003 · Sin segundo factor ni passkeys

- Fecha: 2026-12-13
- Estado: Aceptada
- Decidió: Juli

## Contexto

La versión 2 de funciones proponía passkeys y 2FA (obligatorio para admins).

## Decisión

Se sacan. Seguridad de ingreso: contraseña de 10+ caracteres, captcha tras 3 intentos fallidos, bloqueo temporal tras 10, registro de ingresos y cierre de sesión en todos los dispositivos (solo admins).

## Consecuencias

Menos fricción para admins; el riesgo se mitiga con el registro de actividad inmutable y la revisión trimestral de accesos.
