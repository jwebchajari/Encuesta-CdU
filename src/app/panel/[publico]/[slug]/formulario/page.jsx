import { notFound } from "next/navigation";
import Hoja from "@/components/Hoja";
import Imprimir from "@/components/Imprimir";
import Papel from "@/components/Papel";
import { exigirSesion } from "@/lib/acceso";
import { PUBLICOS, buscar } from "@/lib/encuestas";
import Marco from "../../../Marco";
import s from "../../../panel.module.css";

export const metadata = { title: "Formulario para imprimir" };

export default async function Page({ params, searchParams }) {
  await exigirSesion();
  const { publico, slug } = await params;
  const encuesta = buscar(slug, publico);
  if (!encuesta) notFound();
  const pedido = (await searchParams).sector;
  const sector = encuesta.sectores?.find((x) => x === pedido) ?? encuesta.sectores?.[0];
  return (
    <div className={s.soloHojas}>
      <Marco publico={publico} titulo={`Formulario en blanco: ${encuesta.nombre}`} volver={[`/panel/${publico}`, PUBLICOS[publico].nombre.toLowerCase()]}
        acciones={<><Imprimir>Imprimir formulario</Imprimir><Papel encuesta={encuesta} sector={sector}>Descargar PDF</Papel></>}>
        {encuesta.sectores && (
          <form className={`${s.elegir} no-imprimir`}>
            <label htmlFor="sector">Sector</label>
            <select id="sector" name="sector" defaultValue={sector} key={sector}>
              {encuesta.sectores.map((x) => <option key={x}>{x}</option>)}
            </select>
            <button className="boton-2">Mostrar</button>
          </form>
        )}
        <Hoja encuesta={encuesta} sector={sector} />
      </Marco>
    </div>
  );
}
