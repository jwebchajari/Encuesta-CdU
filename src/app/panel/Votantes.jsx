import Link from "next/link";
import Icono from "@/components/Iconos";
import { contestada, itemsDe, todosLosItems } from "@/lib/encuestas";
import { contarVotos, participacion, promedioDe, promedioDeItem } from "@/lib/resultados";
import { decimal, personas } from "./Marco";
import { BarraVotos, veredicto } from "./Satisfaccion";
import s from "./panel.module.css";

export const corto = (id) => id.slice(0, 8);
const animo = (votos) => (votos.total ? veredicto(votos) : "No puntuó ninguna pregunta");

// Una ficha por persona: su código al azar, cómo votó y cuánto respondió.
// Con muchas, quedan a la vista las menos satisfechas y el resto se despliega.
const A_LA_VISTA = 6;
export function Fichas({ encuesta, respuestas, base }) {
  const orden = respuestas.map((r) => [promedioDe(encuesta, r) ?? 6, r]).toSorted((a, b) => a[0] - b[0]).map(([, r]) => r);
  const resto = orden.slice(A_LA_VISTA);
  return (
    <>
      <Grilla {...{ encuesta, base }} respuestas={orden.slice(0, A_LA_VISTA)} />
      {resto.length > 0 && (
        <details className={s.masFichas}>
          <summary>Ver {resto.length === 1 ? "1 persona más" : `${resto.length} personas más`}</summary>
          <Grilla {...{ encuesta, base }} respuestas={resto} />
        </details>
      )}
    </>
  );
}

function Grilla({ encuesta, respuestas, base }) {
  return (
    <ul className={s.fichas}>
      {respuestas.map((r) => {
        const votos = contarVotos(encuesta, [r]);
        const { votadas, total } = participacion(encuesta, r);
        return (
          <li key={r.id}>
            <Link href={`${base}/respuestas?id=${r.id}`}>
              <span className={s.id}><Icono nombre="persona" />ID {corto(r.id)}</span>
              <span className={s.nota}>{votos.total > 0 && <><strong>{decimal(promedioDe(encuesta, r))}</strong> de 5</>}</span>
              <span>{r.sector && `${r.sector}. `}{animo(votos)}</span>
              <BarraVotos votos={votos} />
              <span>Respondió {votadas} de {total}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const Referencias = ({ sector }) => (
  <ul className={s.referencia}>
    {[1, 2, 3, 4, 5].map((v) => <li key={v}><span className={s[`b${v}`]} />Votó {v}</li>)}
    <li><span className={s.vacio} />No votó</li>
    {sector && <li>·&nbsp; No era de su sector</li>}
  </ul>
);

// Todos los votos juntos: una fila por pregunta y una columna por persona.
export function TablaVotos({ encuesta, respuestas, base }) {
  const suyas = new Map(respuestas.map((r) => [r.id, new Set(itemsDe(encuesta, r.sector).map((i) => i.id))]));
  return (
    <>
      <Referencias sector={!!encuesta.sectores} />
      <div className={s.marcoTabla} tabIndex={0} role="region" aria-label="Todos los votos">
        <table className={s.tablaVotos}>
          <thead>
            <tr>
              <th scope="col">Pregunta</th>
              {respuestas.map((r) => <th key={r.id} scope="col"><Link href={`${base}/respuestas?id=${r.id}`}>{corto(r.id)}</Link></th>)}
            </tr>
          </thead>
          <tbody>
            {todosLosItems(encuesta).filter((i) => i.id !== "sector").map((i) => (
              <tr key={i.id}>
                <th scope="row">{i.resumen ?? i.texto}</th>
                {respuestas.map((r) => <Celda key={r.id} item={i} valor={r[i.id]} suya={suyas.get(r.id).has(i.id)} />)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Celda({ item, valor, suya }) {
  if (!suya) return <td><span aria-label="No era de su sector">·</span></td>;
  if (!contestada(valor)) return <td><span className={s.vacio}>No votó</span></td>;
  if (item.tipo !== "escala") return <td><span className={s.escrita}>{item.tipo === "texto" ? "Escribió" : "Eligió"}</span></td>;
  const color = item.escala.at(-1).valor <= 5 && valor >= 1 ? s[`b${valor}`] : s.escrita;
  return <td><span className={color}>{item.escala.find((e) => e.valor === valor)?.corto ?? valor}</span></td>;
}

// Lo que votó una persona, pregunta por pregunta, al lado del promedio de todos.
export function Votante({ encuesta, r, todas, base }) {
  const { votadas, total } = participacion(encuesta, r);
  const votos = contarVotos(encuesta, [r]);
  const n = todas.findIndex((x) => x.id === r.id);
  const [antes, despues] = [todas[n - 1], todas[n + 1]];
  return (
    <>
      {todas.length > 1 && (
        <nav className={s.acciones} aria-label="Otros votantes">
          {antes && <Link className="boton-2" href={`${base}/respuestas?id=${antes.id}`}>Anterior: {corto(antes.id)}</Link>}
          {despues && <Link className="boton-2" href={`${base}/respuestas?id=${despues.id}`}>Siguiente: {corto(despues.id)}</Link>}
        </nav>
      )}
      <section className={s.tarjeta}>
        <h2>{animo(votos)}</h2>
        <BarraVotos votos={votos} />
        <p className={s.datos}>
          {r.sector && <>Sector: {r.sector}. </>}
          Respondió <strong>{votadas}</strong> de {total} preguntas{total > votadas && <> y dejó <strong>{total - votadas}</strong> sin votar</>}.
          {votos.total > 0 && <> Su promedio: <strong>{decimal(promedioDe(encuesta, r))}</strong> de 5.</>}
        </p>
      </section>
      {encuesta.pasos(r.sector).filter((p) => p.id !== "datos").flatMap((p) => p.bloques.map((b, i) => (
        <section key={`${p.id}${i}`} className={s.seccion}>
          <h2>{b.titulo ?? p.titulo}</h2>
          <ul className={s.filas}>{b.items.map((item) => <Voto key={item.id} item={item} valor={r[item.id]} todas={todas} />)}</ul>
        </section>
      )))}
    </>
  );
}

function Voto({ item, valor, todas }) {
  const voto = contestada(valor);
  const elegido = item.tipo === "escala" && voto && item.escala.find((e) => e.valor === valor);
  const puntos = item.tipo === "escala" ? item.escala.filter((e) => e.valor >= 1 || item.escala.at(-1).valor > 5) : [];
  const deCinco = puntos.length === 5;
  const grupo = item.tipo === "escala" && todas.length > 1 ? promedioDeItem(item, todas) : null;
  return (
    <li className={s.voto}>
      <h3>{item.resumen ?? item.texto}</h3>
      {item.tipo === "escala" ? <>
        <p>
          {elegido ? <strong>{valor >= 1 || !deCinco ? `Votó ${valor}` : elegido.nombre}{valor >= 1 && elegido.nombre && `: ${elegido.nombre}`}</strong> : <span className={s.vacio}>No votó</span>}
          {grupo !== null && <span className={s.grupo}>Promedio de todos: {decimal(grupo)}</span>}
        </p>
        <div className={s.puntos} aria-hidden="true">
          {puntos.map((e) => <span key={e.valor} className={voto && e.valor === valor ? s[deCinco ? `b${valor}` : "b5"] : undefined}>{e.valor}</span>)}
        </div>
      </> : <p className={s.dicho}>{voto ? [valor].flat().join(", ") : <span className={s.vacio}>No votó</span>}</p>}
    </li>
  );
}

// Cuántas personas respondieron cada encuesta. Las que nadie respondió también se ven.
export function Participacion({ filas }) {
  const max = Math.max(1, ...filas.map((f) => f.personas));
  return (
    <ul className={s.participacion}>
      {filas.map((f) => (
        <li key={f.href}>
          <Link href={f.href}>{f.nombre}</Link>
          <div aria-hidden="true"><i style={{ width: `${(100 * f.personas) / max}%` }} /></div>
          <span>{f.personas ? personas(f.personas) : "Nadie todavía"}</span>
        </li>
      ))}
    </ul>
  );
}
