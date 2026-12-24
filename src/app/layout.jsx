import { Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";

const fuente = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--fuente", display: "swap" });

const enVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const sitio = process.env.NEXT_PUBLIC_SITE_URL || (enVercel && `https://${enVercel}`);
const titulo = "Encuestas anónimas | Clínica de la Unión";
const descripcion = "Contanos tu experiencia en la clínica. No pedimos nombre ni documento.";

export const metadata = {
  ...(sitio ? { metadataBase: new URL(sitio) } : {}),
  title: { default: titulo, template: "%s | Clínica de la Unión" },
  description: descripcion,
  // Se llega por QR o por link: no tiene que aparecer en buscadores.
  // Solo a buscadores: un `noindex` general también lo leen los robots que arman la vista previa de los links.
  other: { googlebot: "noindex, nofollow", bingbot: "noindex, nofollow" },
  openGraph: { siteName: "Clínica de la Unión", type: "website", locale: "es_AR" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#ffffff" };

export default function Layout({ children }) {
  return (
    <html lang="es-AR" className={fuente.variable}>
      <body>{children}</body>
    </html>
  );
}
