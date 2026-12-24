import { VOTOS, mayoria, porcentajes } from "@/lib/resultados";
import s from "./panel.module.css";

const VEREDICTO = {
  satisfechos: "Mayoría de votos satisfechos",
  insatisfechos: "Mayoría de votos insatisfechos",
  ninguna: "Sin una mayoría clara",
};
export const veredicto = (votos) => VEREDICTO[mayoria(votos)] ?? "Todavía no hay votos";

// Barra de satisfechos, neutros e insatisfechos. El número va escrito: el color nunca es el único dato.
export function BarraVotos({ votos }) {
  const p = porcentajes(votos);
  if (!p) return null;
  const detalle = VOTOS.map(({ id, nombre }) => `${nombre}: ${p[id]}% (${votos[id]} de ${votos.total} votos)`);
  return (
    <div className={s.votos} role="img" aria-label={detalle.join(". ")}>
      {VOTOS.map(({ id }, i) => votos[id] > 0 && (
        <span key={id} className={s[id]} style={{ flexGrow: votos[id] }} title={detalle[i]}><b>{p[id]}%</b></span>
      ))}
    </div>
  );
}

export const Referencia = ({ votos }) => {
  const p = votos && porcentajes(votos);
  return (
    <ul className={s.referencia}>
      {VOTOS.map(({ id, nombre }) => <li key={id}><span className={s[id]} />{nombre}{p && <strong>{p[id]}%</strong>}</li>)}
    </ul>
  );
};
