import { notFound } from "next/navigation";
import Hoja from "@/components/Hoja";
import Imprimir from "@/components/Imprimir";
import { exigirSesion } from "@/lib/acceso";
import { leerRespuestas } from "@/lib/base";
import { buscar } from "@/lib/encuestas";
import Marco, { SinBase, intentar, personas } from "../../../Marco";
import { TablaVotos, Votante, corto } from "../../../Votantes";
import s from "../../../panel.module.css";

export const metadata = { title: "Votos por persona" };

// En pantalla, todos los votos en una tabla o, con ?id=, los de una persona. Al imprimir sale la encuesta marcada, una por hoja.
export default async function Page({ params, searchParams }) {
  await exigirSesion();
  const { publico, slug } = await params;
  const { id } = await searchParams;
  const encuesta = buscar(slug, publico);
  if (!encuesta) notFound();
  const todas = await intentar(() => leerRespuestas(slug));
  const respuestas = id ? todas?.filter((r) => r.id === id) : todas;
  if (id && todas && !respuestas.length) notFound();
  const base = `/panel/${publico}/${slug}`;
  return (
    <div className={s.soloHojas}>
      <Marco publico={publico} titulo={id ? `Votante ID ${corto(id)}` : `Todos los votos: ${encuesta.nombre}`}
        volver={[base, `resultados de ${encuesta.nombre}`]}
        acciones={respuestas?.length > 0 && <Imprimir>{id ? "Imprimir esta encuesta" : `Imprimir todas (${respuestas.length})`}</Imprimir>}>
        {!respuestas && <SinBase />}
        {respuestas && !id && (respuestas.length ? (
          <div className={`${s.seccion} no-imprimir`}>
            <p>Participaron {personas(respuestas.length)}. Cada columna es una persona, con un ID al azar. Tocá un ID para ver su encuesta completa.</p>
            <TablaVotos encuesta={encuesta} respuestas={respuestas} base={base} />
          </div>
        ) : <p>Todavía no hay respuestas.</p>)}
        {respuestas && id && <div className={`${s.votante} no-imprimir`}><Votante encuesta={encuesta} r={respuestas[0]} todas={todas} base={base} /></div>}
        <div className={s.soloPapel}>{respuestas?.map((r) => <Hoja key={r.id} encuesta={encuesta} respuestas={r} />)}</div>
      </Marco>
    </div>
  );
}
