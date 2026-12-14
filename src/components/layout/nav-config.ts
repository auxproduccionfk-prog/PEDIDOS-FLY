export type Role = "user" | "hr" | "admin";

export type NavItem = {
  href: string;
  label: string;
  icon: string;
  badgeKey?: "pendingRatings" | "openClaims";
};

/** Navegación por perfil, igual a `NAV` de la maqueta (con las rutas reales). */
export const NAV: Record<Role, NavItem[]> = {
  user: [
    { href: "/inicio", label: "Inicio", icon: "home" },
    { href: "/pedir", label: "Pedir", icon: "restaurant" },
    { href: "/mis-pedidos", label: "Mis pedidos", icon: "receipt_long" },
    { href: "/calificar", label: "Calificar", icon: "star", badgeKey: "pendingRatings" },
    { href: "/perfil", label: "Perfil", icon: "person" },
  ],
  hr: [
    { href: "/rrhh/pedidos", label: "Pedidos", icon: "groups" },
    { href: "/rrhh/empleados", label: "Empleados", icon: "badge" },
    { href: "/rrhh/reportes", label: "Reportes", icon: "bar_chart" },
    { href: "/pedir", label: "Mi pedido", icon: "restaurant" },
    { href: "/perfil", label: "Perfil", icon: "person" },
  ],
  admin: [
    { href: "/admin/reportes", label: "Reportes", icon: "bar_chart" },
    { href: "/admin/pedidos", label: "Pedidos", icon: "receipt_long" },
    { href: "/admin/reclamos", label: "Reclamos", icon: "report", badgeKey: "openClaims" },
    { href: "/admin/menus", label: "Menús", icon: "menu_book" },
    { href: "/admin/organizaciones", label: "Organizaciones", icon: "apartment" },
    { href: "/admin/usuarios", label: "Usuarios", icon: "manage_accounts" },
    { href: "/admin/actividad", label: "Actividad", icon: "history" },
    { href: "/admin/configuracion", label: "Configuración", icon: "settings" },
  ],
};

/** Títulos de la barra superior por ruta. */
export const TITLES: Record<string, string> = {
  "/inicio": "Inicio",
  "/pedir": "Nuevo pedido",
  "/mis-pedidos": "Mis pedidos",
  "/calificar": "Calificar",
  "/perfil": "Mi perfil",
  "/ayuda": "Ayuda",
  "/dev/componentes": "Componentes",
  "/rrhh/pedidos": "Pedidos de mi organización",
  "/rrhh/empleados": "Empleados",
  "/rrhh/reportes": "Reportes",
  "/rrhh/cargar-excel": "Cargar pedidos por Excel",
  "/admin/reportes": "Reportes",
  "/admin/pedidos": "Pedidos",
  "/admin/reclamos": "Reclamos",
  "/admin/menus": "Menús por organización",
  "/admin/organizaciones": "Organizaciones",
  "/admin/usuarios": "Usuarios",
  "/admin/actividad": "Registro de actividad",
  "/admin/configuracion": "Configuración",
  "/admin/cargar-excel": "Cargar pedidos por Excel",
};

/** Título corto para celular (la maqueta usa `TC`). */
export const SHORT_TITLES: Record<string, string> = {
  "/rrhh/pedidos": "Pedidos",
  "/admin/menus": "Menús",
  "/admin/actividad": "Actividad",
  "/rrhh/cargar-excel": "Cargar por Excel",
  "/admin/cargar-excel": "Cargar por Excel",
};

/** Pantallas que no están en la navegación y a qué sección pertenecen. */
export const PARENT: Record<string, string> = {
  "/rrhh/cargar-excel": "/rrhh/pedidos",
  "/admin/cargar-excel": "/admin/pedidos",
  "/ayuda": "/inicio",
};

export function homeFor(role: Role): string {
  return role === "admin" ? "/admin/reportes" : role === "hr" ? "/rrhh/pedidos" : "/inicio";
}
