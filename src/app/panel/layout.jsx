import { metadatosApp } from "@/lib/instalable";
import { metadatosVista } from "@/lib/vistas";

export const metadata = { ...metadatosApp("panel"), ...metadatosVista("/panel") };

export default function Layout({ children }) {
  return children;
}
