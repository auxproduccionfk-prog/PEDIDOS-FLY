/** Textos de Ayuda por perfil (de la maqueta, con los ajustes del PLAN: sin "Entregado"). */
export type HelpItem = { icon: string; title: string; text: string };

export const HELP: Record<"user" | "hr" | "admin", HelpItem[]> = {
  user: [
    {
      icon: "restaurant",
      title: "Hacer el pedido",
      text: "Tocá Pedir, elegí principal y postre para cada día abierto y al final tocá Finalizar pedido.",
    },
    {
      icon: "schedule",
      title: "Horario límite",
      text: "Cada día se cierra a la hora que fijó tu empresa. Después no se puede pedir ni cambiar.",
    },
    {
      icon: "edit",
      title: "Cambiar o cancelar",
      text: "En Mis pedidos, mientras el día siga abierto.",
    },
    {
      icon: "timeline",
      title: "Seguimiento",
      text: "En Mis pedidos ves si tu pedido está pedido, modificado o en producción.",
    },
    {
      icon: "report",
      title: "Reportar un problema",
      text: "Desde el día de servicio, en Mis pedidos tocá Reportar problema. Te avisamos cuando se resuelva.",
    },
    { icon: "star", title: "Calificar", text: "Puntuá cada pedido: nos ayuda a mejorar el menú." },
  ],
  hr: [
    {
      icon: "groups",
      title: "Ver los pedidos",
      text: "En Pedidos ves la semana actual y las anteriores. Tocá una celda abierta para pedir o anular por alguien.",
    },
    {
      icon: "upload_file",
      title: "Cargar por Excel",
      text: "Copiá la plantilla, completala con números y pegala. Si hay errores se marcan en rojo.",
    },
    {
      icon: "badge",
      title: "Empleados",
      text: "Bajas, licencias y dietas autorizadas. También podés agregar empleados nuevos: les llega un mail para crear su contraseña.",
    },
    {
      icon: "download",
      title: "Descargar",
      text: "El Excel de tu organización no incluye DNI ni mails.",
    },
  ],
  admin: [
    {
      icon: "menu_book",
      title: "Menús",
      text: "Cada organización tiene su menú. Programá cuándo se publica y cuándo se abren los pedidos.",
    },
    {
      icon: "apartment",
      title: "Organizaciones",
      text: "Horario límite, días, dietas y límite de viandas de cada empresa.",
    },
    {
      icon: "report",
      title: "Reclamos",
      text: "Tomá el reclamo, resolvelo y escribí la respuesta: al usuario le llega por mail.",
    },
    {
      icon: "bar_chart",
      title: "Indicadores",
      text: "En Reportes, la pestaña Indicadores del mes muestra viandas, reclamos, tiempo de resolución y calificación.",
    },
    {
      icon: "manage_accounts",
      title: "Revisión de accesos",
      text: "Cada trimestre revisá quién tiene cada perfil y dá de baja a quien ya no lo necesita.",
    },
    {
      icon: "history",
      title: "Actividad",
      text: "Todo lo que hacen admins y RRHH queda registrado y no se puede borrar.",
    },
    {
      icon: "settings",
      title: "Configuración",
      text: "Datos generales de la app, como el número de WhatsApp de atención.",
    },
  ],
};

export const ORDER_STATUS_LABEL = {
  ordered: "Pedido",
  modified: "Modificado",
  in_production: "En producción",
} as const;

export function whatsappUrl(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
