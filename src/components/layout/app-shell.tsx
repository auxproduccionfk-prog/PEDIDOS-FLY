"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Avatar } from "@/components/ui/surfaces";
import { Icon } from "@/components/ui/icon";
import { SnackbarProvider } from "@/components/ui/snackbar";
import { Logo } from "./logo";
import { NAV, PARENT, SHORT_TITLES, TITLES, type NavItem, type Role } from "./nav-config";

export type ShellUser = { name: string; email: string; photoUrl?: string | null };
export type ShellBadges = { pendingRatings?: number; openClaims?: number };

type Props = {
  role: Role;
  user: ShellUser;
  badges?: ShellBadges;
  /** Server action que cierra la sesión. */
  logoutAction?: () => void | Promise<void>;
  /** Server action (solo admins) para cerrar la sesión en todos los dispositivos. */
  logoutAllAction?: () => void | Promise<void>;
  children: ReactNode;
};

function isCurrent(pathname: string, href: string): boolean {
  const here = PARENT[pathname] ?? pathname;
  return here === href || here.startsWith(href + "/");
}

function NavButton({
  item,
  current,
  badges,
}: {
  item: NavItem;
  current: boolean;
  badges?: ShellBadges;
}) {
  const n = item.badgeKey ? badges?.[item.badgeKey] : 0;
  return (
    <Link href={item.href} aria-current={current ? "page" : undefined}>
      <i>
        <Icon name={item.icon} />
        {n ? (
          <span className="dot" aria-label={`${n} pendientes`}>
            {n}
          </span>
        ) : null}
      </i>
      {item.label}
    </Link>
  );
}

/**
 * Estructura de la app: barra superior, barra de navegación inferior (celular, <840 px)
 * o riel lateral (escritorio), como la maqueta.
 */
export function AppShell({ role, user, badges, logoutAction, logoutAllAction, children }: Props) {
  const pathname = usePathname();
  const nav = NAV[role];
  // Menú y hoja "Más" se cierran solos al navegar: recuerdan en qué ruta se abrieron.
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const [sheetAt, setSheetAt] = useState<string | null>(null);
  const menu = menuAt === pathname;
  const sheet = sheetAt === pathname;
  const setMenu = (open: boolean | ((v: boolean) => boolean)) => {
    const next = typeof open === "function" ? open(menu) : open;
    setMenuAt(next ? pathname : null);
  };
  const setSheet = (open: boolean) => setSheetAt(open ? pathname : null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuAt(null);
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuAt(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [menu]);

  const title = TITLES[pathname] ?? "";
  const shortTitle = SHORT_TITLES[pathname] ?? title;
  const isHome = pathname === nav[0].href;
  const parentHref = PARENT[pathname];
  const bottomItems = nav.length > 5 ? nav.slice(0, 4) : nav;
  const moreItems = nav.length > 5 ? nav.slice(4) : [];

  return (
    <SnackbarProvider>
      <div className="app">
        <div className="shell">
          <nav className="rail" aria-label="Secciones">
            {role === "user" && (
              <Link className="fab" href="/pedir" aria-label="Nuevo pedido">
                <Icon name="edit_square" />
              </Link>
            )}
            {nav.map((item) => (
              <NavButton
                key={item.href}
                item={item}
                current={isCurrent(pathname, item.href)}
                badges={badges}
              />
            ))}
          </nav>

          <header className="top">
            {parentHref ? (
              <Link className="ib" href={parentHref} aria-label="Volver">
                <Icon name="arrow_back" />
              </Link>
            ) : isHome ? (
              <span className="hide-x">
                <Logo height={40} />
              </span>
            ) : null}
            <h1 className={cx("ttl", pathname === "/inicio" && "hide")}>
              <span className="hide-x">{shortTitle}</span>
              <span className="hide-c">{title}</span>
            </h1>
            <button
              type="button"
              className="ib"
              aria-label="Cuenta"
              aria-expanded={menu}
              aria-haspopup="menu"
              onClick={() => setMenu((v) => !v)}
            >
              <Avatar name={user.name} src={user.photoUrl} size={32} />
            </button>
          </header>

          <main className="main" id="main" tabIndex={-1}>
            {children}
          </main>

          <nav className="nav" aria-label="Secciones">
            {bottomItems.map((item) => (
              <NavButton
                key={item.href}
                item={item}
                current={isCurrent(pathname, item.href)}
                badges={badges}
              />
            ))}
            {moreItems.length > 0 && (
              <button
                type="button"
                aria-current={
                  moreItems.some((m) => isCurrent(pathname, m.href)) ? "page" : undefined
                }
                aria-haspopup="dialog"
                onClick={() => setSheet(true)}
              >
                <i>
                  <Icon name="more_horiz" />
                </i>
                Más
              </button>
            )}
          </nav>
        </div>

        {menu && (
          <div className="menu" role="menu" ref={menuRef}>
            <div className="li" style={{ border: 0 }}>
              <Avatar name={user.name} src={user.photoUrl} />
              <div className="tx">
                <div>{user.name}</div>
                <div className="bs">{user.email}</div>
              </div>
            </div>
            <hr />
            <Link href="/perfil" role="menuitem">
              <Icon name="person" />
              Mi perfil
            </Link>
            <Link href="/ayuda" role="menuitem">
              <Icon name="help" />
              Ayuda
            </Link>
            {logoutAction && (
              <form action={logoutAction}>
                <button type="submit" role="menuitem">
                  <Icon name="logout" />
                  Cerrar sesión
                </button>
              </form>
            )}
            {role === "admin" && logoutAllAction && (
              <form action={logoutAllAction}>
                <button type="submit" role="menuitem">
                  <Icon name="devices" />
                  Cerrar sesión en todos los dispositivos
                </button>
              </form>
            )}
          </div>
        )}

        {sheet && (
          <>
            <div
              className="scrim"
              style={{ placeItems: "end stretch", padding: 0 }}
              onClick={() => setSheet(false)}
            />
            <div className="sheet" role="dialog" aria-label="Más secciones">
              <div className="hd" />
              {moreItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </SnackbarProvider>
  );
}
