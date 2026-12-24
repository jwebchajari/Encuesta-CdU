import { PUBLICOS } from "@/lib/encuestas";
import { TAMANO, tarjeta } from "@/lib/tarjeta";

export const alt = "Encuestas anónimas de la Clínica de la Unión";
export const size = TAMANO;
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PUBLICOS).map((publico) => ({ publico }));

export default async function Imagen({ params }) {
  return tarjeta(PUBLICOS[(await params).publico].titulo, "Son anónimas");
}
