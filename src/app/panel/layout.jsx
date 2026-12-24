import { metadatosApp } from "@/lib/instalable";

export const metadata = { ...metadatosApp("panel"), description: "Resultados de las encuestas. Se entra con usuario y contraseña." };

export default function Layout({ children }) {
  return children;
}
