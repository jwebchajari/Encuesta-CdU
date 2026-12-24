import { notFound } from "next/navigation";
import Hoja from "@/components/Hoja";
import Imprimir from "@/components/Imprimir";
import { exigirSesion } from "@/lib/acceso";
import { leerRespuestas } from "@/lib/base";
import { buscar } from "@/lib/encuestas";
import Marco, { SinBase, contar, intentar } from "../../../Marco";
import s from "../../../panel.module.css";

export const metadata = { title: "Encuestas resueltas" };

// Todas las encuestas resueltas, una por hoja. Con ?id= muestra una sola.
export default async function Page({ params, searchParams }) {
  await exigirSesion();
  const { publico, slug } = await params;
  const { id } = await searchParams;
  const encuesta = buscar(slug, publico);
  if (!encuesta) notFound();
  const todas = await intentar(() => leerRespuestas(slug));
  const respuestas = id ? todas?.filter((r) => r.id === id) : todas;
  if (id && todas && !respuestas.length) notFound();
  return (
    <div className={s.soloHojas}>
      <Marco publico={publico} titulo={id ? `Encuesta ${id.slice(0, 8)}` : `Encuestas resueltas: ${encuesta.nombre}`}
        volver={[`/panel/${publico}/${slug}`, `resultados de ${encuesta.nombre}`]}
        acciones={respuestas?.length > 0 && <Imprimir>{id ? "Imprimir esta encuesta" : `Imprimir todas (${respuestas.length})`}</Imprimir>}>
        {respuestas ? !id && <p className="no-imprimir">{contar(respuestas.length)}. Cada encuesta sale en su propia hoja.</p> : <SinBase />}
        <div>{respuestas?.map((r) => <Hoja key={r.id} encuesta={encuesta} respuestas={r} />)}</div>
      </Marco>
    </div>
  );
}
