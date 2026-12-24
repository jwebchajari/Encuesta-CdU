import { GRUPOS, porcentajes } from "@/lib/resultados";
import { decimal, personas } from "./Marco";
import { BarraVotos, Referencia } from "./Satisfaccion";
import s from "./panel.module.css";

// Las preguntas puntuadas en tres grupos, para saber de un vistazo qué atender primero.
// `prefijo` separa los enlaces si hay más de una lista en la página. Con `limite`, el resto de cada grupo se despliega.
export default function Preguntas({ grupos, prefijo = "", limite = Infinity }) {
  return (
    <>
      <ul className={s.semaforo}>
        {GRUPOS.map(({ id, titulo, color }) => {
          const n = grupos[id].length;
          const dentro = <><strong className={s[color]}>{n}</strong>{titulo}</>;
          return <li key={id}>{n ? <a href={`#${prefijo}${id}`}>{dentro}</a> : <span>{dentro}</span>}</li>;
        })}
      </ul>
      {!prefijo && <Referencia />}
      {GRUPOS.filter(({ id }) => grupos[id].length).map(({ id, titulo }) => {
        const resto = grupos[id].slice(limite);
        const mas = resto.length === 1 ? "1 pregunta más" : `${resto.length} preguntas más`;
        return (
          <div key={id} id={prefijo + id} className={s.grupoPreguntas}>
            <h3>{titulo}</h3>
            <Lista filas={grupos[id].slice(0, limite)} buena={id === "bien"} />
            {resto.length > 0 && <>
              <details className={`${s.masFichas} no-imprimir`}>
                <summary>Ver {mas}<span className="oculto"> en {titulo}</span></summary>
                <Lista filas={resto} buena={id === "bien"} />
              </details>
              <p className={s.soloPapel}>Hay {mas} en el panel.</p>
            </>}
          </div>
        );
      })}
    </>
  );
}

const Lista = ({ filas, buena }) => (
  <ol className={s.filas}>{filas.map((f) => <Pregunta key={`${f.encuesta?.slug}-${f.id}`} f={f} buena={buena} />)}</ol>
);

function Pregunta({ f, buena }) {
  const { votos, total, cuenta } = f;
  const n = buena ? votos.satisfechos : votos.insatisfechos;
  return (
    <li className={s.fila}>
      <div>
        <h4>{f.resumen ?? f.texto}</h4>
        {f.encuesta && <p>{f.encuesta.nombre}</p>}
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
