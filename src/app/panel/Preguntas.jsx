import { GRUPOS, porcentajes } from "@/lib/resultados";
import { decimal, personas } from "./Marco";
import { BarraVotos, Referencia } from "./Satisfaccion";
import s from "./panel.module.css";

// Las preguntas puntuadas en tres grupos, para saber de un vistazo qué atender primero.
export default function Preguntas({ grupos }) {
  return (
    <>
      <ul className={s.semaforo}>
        {GRUPOS.map(({ id, titulo, color }) => {
          const n = grupos[id].length;
          const dentro = <><strong className={s[color]}>{n}</strong>{titulo}</>;
          return <li key={id}>{n ? <a href={`#${id}`}>{dentro}</a> : <span>{dentro}</span>}</li>;
        })}
      </ul>
      <Referencia />
      {GRUPOS.filter(({ id }) => grupos[id].length).map(({ id, titulo }) => (
        <div key={id} id={id} className={s.grupoPreguntas}>
          <h3>{titulo}</h3>
          <ol className={s.filas}>{grupos[id].map((f) => <Pregunta key={f.id} f={f} buena={id === "bien"} />)}</ol>
        </div>
      ))}
    </>
  );
}

function Pregunta({ f, buena }) {
  const { votos, total, cuenta } = f;
  const n = buena ? votos.satisfechos : votos.insatisfechos;
  return (
    <li className={s.fila}>
      <div>
        <h4>{f.resumen ?? f.texto}</h4>
        <p>
          <strong className={s[`n${f.nivel}`]}>{f.nombreNivel}.</strong>{" "}
          {n ? `${n} de ${personas(total)} ${n === 1 ? "votó" : "votaron"}` : `De ${personas(total)}, nadie votó`} {buena ? "4 o 5" : "1 o 2"}.
        </p>
      </div>
      <p className={s.promedio}><strong>{porcentajes(votos).satisfechos}%</strong> <span>satisfechos</span></p>
      <div className={s.ancha}><BarraVotos votos={votos} /></div>
      <details className={`${s.ancha} ${s.delUnoAlCinco} no-imprimir`}>
        <summary>Ver votos del 1 al 5<span className="oculto"> de {f.resumen ?? f.texto}</span></summary>
        <p>Promedio: <strong>{decimal(f.promedio)}</strong> de 5</p>
        <ul className={s.participacion}>
          {cuenta.map((c, i) => (
            <li key={i}>
              <b>{i + 1}. {f.escala.find((e) => e.valor === i + 1).nombre}</b>
              <div aria-hidden="true"><i className={s[`b${i + 1}`]} style={{ width: `${(100 * c) / total}%` }} /></div>
              <span>{c ? personas(c) : "Nadie"}</span>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}
