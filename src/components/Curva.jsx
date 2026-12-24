import s from "./encuesta.module.css";

// Las respuestas del paso trazadas como en una planilla de signos vitales: una columna por pregunta, 5 niveles.
const LARGO = 264;
const Y = 28;
const M = 14;
const ancho = M * 2 + LARGO;
const alto = M * 2 + Y * 4;
const y = (v) => M + (5 - v) * Y;

export default function Curva({ preguntas, valores, ejes = false }) {
  const x = (i) => M + (i * LARGO) / (preguntas.length - 1);
  const salto = preguntas.length > 12 ? 3 : 1;
  // N/C (0) y lo que falta cortan el trazo.
  const puntos = preguntas.map((p, i) => (valores[p.id] ? [x(i), y(valores[p.id])] : null));
  const tramos = puntos.slice(1).map((b, i) => (puntos[i] && b ? [puntos[i], b] : null)).filter(Boolean);
  const izq = ejes ? 20 : 0;
  return (
    <svg className={s.curva} viewBox={`${-izq} 0 ${ancho + izq} ${alto + (ejes ? 16 : 0)}`} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((v) => (
        <g key={v}>
          <line x1={M} x2={ancho - M} y1={y(v)} y2={y(v)} className={s.rejilla} />
          {ejes && <text x={-8} y={y(v) + 4} textAnchor="middle">{v}</text>}
        </g>
      ))}
      {preguntas.map((p, i) => (
        <g key={p.id}>
          <line x1={x(i)} x2={x(i)} y1={M} y2={alto - M} className={s.rejilla} />
          {ejes && (i + 1) % salto === 0 && <text x={x(i)} y={alto + 8} textAnchor="middle">{i + 1}</text>}
        </g>
      ))}
      {tramos.map(([a, b]) => (
        <line key={a[0]} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={s.trazo} />
      ))}
      {puntos.map((p, i) => p && <circle key={i} cx={p[0]} cy={p[1]} r="4" className={s.punto} />)}
    </svg>
  );
}
