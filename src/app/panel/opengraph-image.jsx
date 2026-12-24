import { TAMANO, tarjeta } from "@/lib/tarjeta";

export const alt = "Panel de resultados de las encuestas de la Clínica de la Unión";
export const size = TAMANO;
export const contentType = "image/png";

export default function Imagen() {
  return tarjeta("Panel de resultados", "Se entra con usuario y contraseña");
}
