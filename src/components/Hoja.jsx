import { Fragment } from "react";
import s from "./hoja.module.css";

// Una encuesta en papel (A4). Sin `respuestas` sale en blanco para completar a mano; con ellas, sale marcada.
/* eslint-disable @next/next/no-img-element */
export default function Hoja({ encuesta, sector, respuestas }) {
  const r = respuestas;
  const quien = r?.sector ?? sector;
  let numero = 0;
  return (
    <article className={s.hoja}>
      <header className={s.cabecera}>
        <img src="/logo.png" alt="" width={64} height={64} />
        <div>
          <p>Clínica de la Unión</p>
          <h1>{encuesta.titulo}</h1>
          {encuesta.sectores && quien && <p>Sector: {quien}</p>}
        </div>
        {r && <p className={s.codigo}>Respuesta {r.id.slice(0, 8)}</p>}
      </header>
      {!r && (
        <p className={s.instrucciones}>
          Esta encuesta es totalmente anónima: no escribas tu nombre ni ningún dato que te identifique. Marcá con una cruz una
          sola opción por pregunta.
        </p>
      )}

      {encuesta.pasos(quien).filter((p) => p.id !== "datos").map((paso, _, todos) => (
        <section key={paso.id} className={s.paso}>
          {todos.length > 1 && <h2>{paso.titulo}</h2>}
          {paso.nota && <p>{paso.nota}</p>}
          {paso.escala && (
            <p className={s.escala}>
              {paso.escala.map((e) => <span key={e.valor}><strong>{e.corto}</strong> {e.nombre}</span>)}
            </p>
          )}
          {paso.bloques.map((b, i) => {
            const enTabla = b.items.filter((it) => paso.escala && it.escala === paso.escala);
            const sueltos = b.items.filter((it) => !enTabla.includes(it));
            return (
              <Fragment key={i}>
                {enTabla.length > 0 && (
                  <table className={s.tabla}>
                    <thead>
                      <tr>
                        <th scope="col" colSpan={2}>{b.titulo ?? "Pregunta"}</th>
                        {paso.escala.map((e) => <th key={e.valor} scope="col" className={s.celda}>{e.corto}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {enTabla.map((it) => (
                        <tr key={it.id}>
                          <td className={s.num}>{++numero}</td>
                          <th scope="row">{it.texto}</th>
                          {paso.escala.map((e) => <td key={e.valor} className={s.celda}><Casilla marcada={r?.[it.id] === e.valor} /></td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {!enTabla.length && b.titulo && <h3>{b.titulo}</h3>}
                {sueltos.map((it) => <Suelta key={it.id} item={it} valor={r?.[it.id]} llena={!!r} />)}
              </Fragment>
            );
          })}
        </section>
      ))}
    </article>
  );
}

function Casilla({ marcada }) {
  return <span className={s.casilla}>{marcada ? <span aria-label="Marcada">✕</span> : null}</span>;
}

function Suelta({ item, valor, llena }) {
  return (
    <div className={s.suelta}>
      <p><strong>{item.texto}</strong></p>
      {item.tipo === "texto" ? (
        llena ? <p className={s.escrito}>{valor ?? "Sin respuesta"}</p> : <div className={s.renglones} aria-hidden="true"><i /><i /><i /></div>
      ) : (
        <ul>
          {(item.opciones?.map((o) => [o, o]) ?? item.escala.map((e) => [e.valor, e.nombre ? `${e.corto} (${e.nombre})` : e.corto])).map(([v, nombre]) => (
            <li key={v}><Casilla marcada={[valor].flat().includes(v)} /> {nombre}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
