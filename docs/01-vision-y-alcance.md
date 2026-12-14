# 01 · Visión y alcance

## Qué resuelve

Hoy los pedidos de viandas se hacen en un formulario abierto de WordPress (`/pedidos/`) y un acceso para clientes (`/accesoclientes/`). La app nueva reemplaza ambos: cada persona entra con su usuario, pide su semana, y Fly Kitchen y la RRHH de cada empresa ven y gestionan los pedidos.

WordPress sigue como sitio institucional, con un botón "Hacer mi pedido" que lleva a `https://pedidos.flykitchen.com.ar`.

## Volumen

Unas 500 viandas por semana, 4 a 10 organizaciones, algunos cientos de usuarios.

## Decidido

- Se arranca de cero: no se migran pedidos de WordPress.
- Todos entran con usuario (mail + contraseña). No hay pedidos anónimos.
- Alineada con ISO 27001 y 9001 (se alinea, no se certifica).

## Queda afuera

- Precios y facturación.
- Estado "Entregado" y registro de entregas o demoras.
- 2FA y passkeys.
- Hojas de producción, etiquetas y hoja de reparto.
- Recordatorios automáticos a quienes no pidieron.
- Entrar "como" otro usuario.
- Permisos parciales de admin.
