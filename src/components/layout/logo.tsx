import { cx } from "@/lib/cx";

/** Logo de marca: cambia solo entre claro y oscuro (clases `.lgl` / `.lgd` de la maqueta). */
export function Logo({ height = 40, forceDark }: { height?: number; forceDark?: boolean }) {
  const w = Math.round((height * 360) / 128);
  return (
    <span className={cx("logo", forceDark && "on-dark")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="lgl"
        src="/brand/logo-light.png"
        alt="Fly Kitchen S.A. Catering"
        width={w}
        height={height}
        style={{ height, width: "auto" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="lgd"
        src="/brand/logo-dark.png"
        alt=""
        aria-hidden
        width={w}
        height={height}
        style={{ height, width: "auto" }}
      />
    </span>
  );
}
