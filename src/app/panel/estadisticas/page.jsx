import Link from "next/link";
import Imprimir from "@/components/Imprimir";
import { exigirSesion } from "@/lib/acceso";
import { leerTodas } from "@/lib/base";
import { PUBLICOS, encuestasDe } from "@/lib/encuestas";
import { estadisticas, porcentajes } from "@/lib/resultados";
import Marco, { SinBase, contar, decimal, intentar } from "../Marco";
import { BarraVotos, Referencia, veredicto } from "../Satisfaccion";
import { Participacion } from "../Votantes";
import s from "../panel.module.css";

export const metadata = { title: "Estadísticas" };

const POCAS = 5;

export default async function Page() {
  await exigirSesion();
  const todas = await intentar(leerTodas);
  const grupos = todas && Object.entries(PUBLICOS).map(([id, p]) => ({ id, ...p, ...estadisticas(encuestasDe(id), todas) }));
  const hay = grupos?.some((g) => g.votos.total);
  return (
    <Marco publico="estadisticas" titulo="Estadísticas" acciones={hay && <Imprimir>Imprimir estadísticas</Imprimir>}>
      {!grupos && <SinBase />}
      {grupos && !hay && <p>Todavía no hay respuestas. Cuando lleguen, acá vas a ver si la mayoría de los votos son satisfechos o insatisfechos.</p>}
      {hay && <>
        <section className={s.tarjeta}>
          <h2>¿Cuántas personas participaron?</h2>
          <p className={s.tasa}><strong>{grupos.reduce((a, g) => a + g.respuestas, 0)}</strong> en total. {grupos.map((g) => `${g.nombre}: ${g.respuestas}`).join(". ")}.</p>
          <Participacion filas={grupos.flatMap((g) => g.filas.map((f) => ({ nombre: f.encuesta.nombre, personas: f.respuestas, href: `/panel/${g.id}/${f.encuesta.slug}` })))} />
          <p className={`${s.datos} no-imprimir`}>Tocá una encuesta para ver qué votó cada persona.</p>
        </section>
        <div className={s.grupos}>{grupos.map((g) => <Tarjeta key={g.id} {...g} />)}</div>
        <Comparacion grupos={grupos} />
        {grupos.filter((g) => g.votos.total).map((g) => <Detalle key={g.id} {...g} />)}
        <section className={s.seccion}>
          <h2>Cómo se calcula</h2>
          <p className={s.lectura}>
            Cada pregunta puntuada es un voto. 4 y 5 cuentan como satisfecho, 3 como neutro, y 1 y 2 como insatisfecho. &quot;No
            corresponde&quot; y las preguntas sin responder no cuentan. Hay mayoría cuando un grupo supera la mitad de los votos.
          </p>
          <p className={s.lectura}>
            El promedio va de 1 a 5 y cada encuesta completada pesa lo mismo, sin importar cuántas preguntas tenga.
          </p>
        </section>
      </>}
    </Marco>
  );
}

function Tarjeta({ nombre, votos, respuestas, promedio }) {
  const p = porcentajes(votos);
  return (
    <section className={s.tarjeta}>
      <h2>{nombre}</h2>
      {p ? <>
        <p className={s.tasa}><strong>{p.satisfechos}%</strong> de satisfacción</p>
        <p className={s.veredicto}>{veredicto(votos)}</p>
        <BarraVotos votos={votos} />
        <Referencia votos={votos} />
        <p className={s.datos}>
          Promedio: <strong>{decimal(promedio)}</strong> de 5. {contar(respuestas)}, {votos.total} votos.
          {respuestas < POCAS && " Son pocas respuestas: tomalo como un primer dato."}
        </p>
      </> : <p>Todavía no hay respuestas.</p>}
    </section>
  );
}

function Comparacion({ grupos: [a, b] }) {
  const [pa, pb] = [porcentajes(a.votos), porcentajes(b.votos)];
  if (!pa || !pb) return null;
  const dif = Math.abs(pa.satisfechos - pb.satisfechos);
  const [mas, menos] = pa.satisfechos > pb.satisfechos ? [a, b] : [b, a];
  return (
    <p className={s.comparacion}>
      {dif === 0
        ? "Empleados y pacientes tienen la misma satisfacción."
        : <>La satisfacción de los <strong>{mas.nombre.toLowerCase()}</strong> está {dif} {dif === 1 ? "punto" : "puntos"} por encima de la de los {menos.nombre.toLowerCase()}.</>}
    </p>
  );
}

function Detalle({ id, nombre, filas, peores, mejores }) {
  const conVotos = filas.filter((f) => f.votos.total).toSorted((x, y) => x.votos.satisfechos / x.votos.total - y.votos.satisfechos / y.votos.total);
  const sinVotos = filas.filter((f) => !f.votos.total);
  return (
    <section className={s.seccion}>
      <h2>{nombre}: encuesta por encuesta</h2>
      <Referencia />
      <ul className={s.filas}>
        {conVotos.map((f) => (
          <li key={f.encuesta.slug} className={s.fila}>
            <div>
              <h3><Link href={`/panel/${id}/${f.encuesta.slug}`}>{f.encuesta.nombre}</Link></h3>
              <p>{veredicto(f.votos)}. {contar(f.respuestas)}.</p>
            </div>
            <p className={s.promedio}><strong>{decimal(f.promedio)}</strong> de 5</p>
            <div className={s.ancha}><BarraVotos votos={f.votos} /></div>
          </li>
        ))}
      </ul>
      {sinVotos.length > 0 && <p className={s.datos}>Sin respuestas todavía: {sinVotos.map((f) => f.encuesta.nombre).join(", ")}.</p>}
      <div className={s.extremos}>
        <Ranking titulo="Lo que más hay que mejorar" filas={peores} vacio="Ninguna pregunta promedia menos de 3,5." />
        <Ranking titulo="Lo mejor valorado" filas={mejores} vacio="Ninguna pregunta llega a 3,5 de promedio." />
      </div>
    </section>
  );
}

function Ranking({ titulo, filas, vacio }) {
  return (
    <div>
      <h3>{titulo}</h3>
      {filas.length ? (
        <ol className={s.ranking}>
          {filas.map((f) => (
            <li key={`${f.encuesta.slug}-${f.id}`}>
              <strong>{decimal(f.promedio)}</strong>
              <div>{f.resumen ?? f.texto}<span>{f.encuesta.nombre}. {contar(f.total)}.</span></div>
            </li>
          ))}
        </ol>
      ) : <p className={s.datos}>{vacio}</p>}
    </div>
  );
}
