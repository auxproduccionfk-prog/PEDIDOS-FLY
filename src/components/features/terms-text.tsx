/** Texto de términos y privacidad (docs/privacidad/terminos-y-privacidad.md, versión 2026-12). */
export function TermsText() {
  return (
    <>
      <p className="bm" style={{ color: "var(--ink)" }}>
        Fly Kitchen S.A. usa tus datos (nombre, DNI, mail, organización, dieta y pedidos) solo para
        preparar, rotular y entregar tus viandas, y para que tu empresa vea los pedidos de su gente.
      </p>
      <ul className="bm" style={{ paddingLeft: 18, margin: "8px 0" }}>
        <li>No compartimos tus datos con nadie fuera de Fly Kitchen y tu empresa.</li>
        <li>Tu dieta especial solo la ven RRHH de tu empresa y la cocina.</li>
        <li>Podés descargar tus datos o pedir que los borremos desde Mi perfil.</li>
        <li>Nunca te vamos a pedir tu contraseña por mail.</li>
      </ul>
    </>
  );
}
