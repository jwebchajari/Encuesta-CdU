import { TAMANO, tarjeta } from "@/lib/tarjeta";

export const alt = "Encuestas anónimas de la Clínica de la Unión";
export const size = TAMANO;
export const contentType = "image/png";

export default function Imagen() {
  return tarjeta("Encuestas", "Son anónimas");
}
