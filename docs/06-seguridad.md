# 06 · Seguridad

Medidas aprobadas: [PLAN.md §6](PLAN.md). Checklist de verificación (se tilda en la fase 10):

- [ ] Contraseña mínima 10 caracteres; captcha tras 3 fallos; bloqueo tras 10 en 15 min
- [ ] Mensaje de error único en el ingreso
- [ ] HTTPS + HSTS; CSP con nonce; headers de seguridad
- [ ] Rutas protegidas por rol en proxy, en el servidor y por RLS
- [ ] `service_role` solo en servidor
- [ ] `audit_log` inmutable
- [ ] Un solo dominio oficial; redirección de `*.vercel.app`
- [ ] Mails sin links con datos y sin pedir contraseña; SPF, DKIM, DMARC
- [ ] Backups diarios + semanal cifrado; restauración probada
- [ ] `npm audit` sin altas/críticas
