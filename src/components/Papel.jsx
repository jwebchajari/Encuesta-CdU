import { nombrePapel, papelDe } from "@/lib/papel";
import Icono from "./Iconos";

export default function Papel({ encuesta, sector, children = "Descargar en papel", className = "boton-2" }) {
  return (
    <a className={className} href={papelDe(encuesta, sector)} download={nombrePapel(encuesta, sector)}>
      <Icono nombre="descargar" />{children}<span className="oculto"> {encuesta.nombre}{sector && `, ${sector}`} (PDF)</span>
    </a>
  );
}
