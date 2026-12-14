# 0004 · Horario límite por tramos

- Fecha: 2026-12-13
- Estado: Aceptada
- Decidió: Juli

## Decisión

Cada organización tiene un horario límite (hora y día: anterior o mismo día) y un tramo opcional posterior donde solo se puede pedir un único menú (sorpresa u opción N). Después, cerrado: nadie modifica salvo un Admin. No existe "pedido fuera de horario".

## Consecuencias

La función de fase existe en SQL (la que manda) y en TypeScript (solo para mostrar), con casos de prueba compartidos.
