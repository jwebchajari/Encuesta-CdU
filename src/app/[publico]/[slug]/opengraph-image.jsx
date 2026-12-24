import { ENCUESTAS, buscar } from "@/lib/encuestas";
import { TAMANO, tarjeta } from "@/lib/tarjeta";

export const alt = "Encuesta anónima de la Clínica de la Unión";
export const size = TAMANO;
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () => ENCUESTAS.map(({ publico, slug }) => ({ publico, slug }));

export default async function Imagen({ params }) {
  const { nombre, sectores } = buscar((await params).slug);
  return tarjeta(nombre, sectores ? "Anónima, para todos los sectores" : "Encuesta de satisfacción anónima");
}
