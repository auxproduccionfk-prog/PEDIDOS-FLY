import type { Metadata, Viewport } from "next";
import { Montserrat, Roboto } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Fly Kitchen · Pedidos", template: "%s · Fly Kitchen" },
  description: "Pedí tus viandas de la semana.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Tema elegido a mano (cookie `theme`); sin cookie se sigue al sistema.
  const theme = (await cookies()).get("theme")?.value;
  const dataTheme = theme === "light" || theme === "dark" ? theme : undefined;
  return (
    <html
      lang="es-AR"
      data-theme={dataTheme}
      className={`${roboto.variable} ${montserrat.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
