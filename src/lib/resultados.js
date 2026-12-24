import { NIVELES, contestada, itemsDe, todosLosItems } from "./encuestas.js";

const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const esDeCinco = (item) => item.tipo === "escala" && item.escala.at(-1).valor <= 5;

// Promedio de una respuesta. El 0 es "N/C" y no cuenta.
export function promedioDe(encuesta, r) {
  return media(itemsDe(encuesta, r.sector).filter(esDeCinco).map((i) => r[i.id]).filter((v) => v >= 1));
}

export function promedioGeneral(encuesta, respuestas) {
  return media(respuestas.map((r) => promedioDe(encuesta, r)).filter((v) => v !== null));
}

// Cuántas preguntas respondió una persona, de las que le tocaban. El sector no es una pregunta: ubica.
export function participacion(encuesta, r) {
  const items = itemsDe(encuesta, r.sector).filter((i) => i.id !== "sector");
  return { votadas: items.filter((i) => contestada(r[i.id])).length, total: items.length };
}

// Promedio de una pregunta puntuada. En la escala de 1 a 5 el 0 es "N/C" y no cuenta; en la de 0 a 10, sí.
export const promedioDeItem = (item, respuestas) => media(respuestas.map((r) => r[item.id]).filter((v) => v >= (esDeCinco(item) ? 1 : 0)));

// Un promedio intermedio no puede tapar que la mayoría está disconforme.
const nivelDe = (promedio, mayoriaBaja) => (mayoriaBaja ? Math.min(Math.round(promedio), 2) : Math.round(promedio));

// Preguntas de 1 a 5 con al menos una respuesta, de la más urgente a la mejor.
export function resumirEscalas(items, respuestas) {
  return items
    .filter(esDeCinco)
    .map((item) => {
      const valores = respuestas.map((r) => r[item.id]).filter((v) => v >= 1);
      const cuenta = [1, 2, 3, 4, 5].map((v) => valores.filter((x) => x === v).length);
      const total = valores.length;
      const promedio = media(valores);
      const mayoriaBaja = total > 0 && (cuenta[0] + cuenta[1]) / total > 0.5;
      const nivel = nivelDe(promedio, mayoriaBaja);
      return { ...item, cuenta, total, promedio, mayoriaBaja, nivel, nombreNivel: NIVELES[nivel - 1] };
    })
    .filter((f) => f.total)
    .sort((a, b) => a.nivel - b.nivel || a.promedio - b.promedio);
}

export function resumirOpciones(items, respuestas) {
  return items
    .filter((i) => i.tipo === "una" || i.tipo === "varias")
    .map((item) => {
      const dadas = respuestas.map((r) => r[item.id]).filter((v) => v !== undefined);
      return { ...item, total: dadas.length, cuenta: item.opciones.map((o) => [o, dadas.filter((v) => [v].flat().includes(o)).length]) };
    })
    .filter((f) => f.total);
}

// Escala de 0 a 10: porcentaje de 9 y 10 menos porcentaje de 0 a 6.
export function recomendacion(items, respuestas) {
  const item = items.find((i) => i.tipo === "escala" && i.escala.at(-1).valor === 10);
  const v = item ? respuestas.map((r) => r[item.id]).filter((x) => x !== undefined) : [];
  if (!v.length) return null;
  return { ...item, total: v.length, promedio: media(v), indice: Math.round((100 * (v.filter((x) => x >= 9).length - v.filter((x) => x <= 6).length)) / v.length) };
}

// ---------- Tasa de satisfacción ----------
// Cada pregunta puntuada de 1 a 5 es un voto: 4 y 5 satisfecho, 3 neutro, 1 y 2 insatisfecho. N/C no vota.
export const VOTOS = [
  { id: "satisfechos", nombre: "Satisfechos" },
  { id: "neutros", nombre: "Neutros" },
  { id: "insatisfechos", nombre: "Insatisfechos" },
];

export function contarVotos(encuesta, respuestas) {
  const v = { satisfechos: 0, neutros: 0, insatisfechos: 0, total: 0 };
  for (const r of respuestas)
    for (const i of itemsDe(encuesta, r.sector).filter(esDeCinco)) {
      const n = r[i.id];
      if (!(n >= 1)) continue;
      v[n >= 4 ? "satisfechos" : n === 3 ? "neutros" : "insatisfechos"]++;
      v.total++;
    }
  return v;
}

// Porcentajes enteros que siempre suman 100.
export function porcentajes(v) {
  if (!v.total) return null;
  const partes = VOTOS.map(({ id }) => ({ id, exacto: (100 * v[id]) / v.total }));
  const resto = 100 - partes.reduce((a, p) => a + Math.floor(p.exacto), 0);
  const suben = new Set(partes.toSorted((a, b) => (b.exacto % 1) - (a.exacto % 1)).slice(0, resto).map((p) => p.id));
  return Object.fromEntries(partes.map((p) => [p.id, Math.floor(p.exacto) + (suben.has(p.id) ? 1 : 0)]));
}

// Mayoría es más de la mitad de los votos, contada sobre los votos y no sobre el porcentaje redondeado.
export function mayoria(v) {
  if (!v.total) return null;
  if (v.satisfechos * 2 > v.total) return "satisfechos";
  if (v.insatisfechos * 2 > v.total) return "insatisfechos";
  return "ninguna";
}

// Qué hacer con cada pregunta, según su nivel (1 a 5).
export const GRUPOS = [
  { id: "resolver", titulo: "Hay que resolver", color: "insatisfechos", desde: 1 },
  { id: "mejorar", titulo: "Se puede mejorar", color: "neutros", desde: 3 },
  { id: "bien", titulo: "Funciona bien", color: "satisfechos", desde: 4 },
];

// Las preguntas de 1 a 5 repartidas en GRUPOS; en cada uno, primero la que tiene menos gente satisfecha.
export const agruparPreguntas = (items, respuestas) => repartir(conVotos(items, respuestas));

const grupoDe = (nivel) => GRUPOS.findLast((g) => nivel >= g.desde);
const menosSatisfechos = (x, y) => x.votos.satisfechos / x.votos.total - y.votos.satisfechos / y.votos.total || x.promedio - y.promedio;
const conVotos = (items, respuestas) =>
  resumirEscalas(items, respuestas).map((f) => {
    const [a, b, c, d, e] = f.cuenta;
    return { ...f, votos: { satisfechos: d + e, neutros: c, insatisfechos: a + b, total: f.total } };
  });
const repartir = (filas) => {
  const orden = filas.toSorted(menosSatisfechos);
  return Object.fromEntries(GRUPOS.map(({ id }) => [id, orden.filter((f) => grupoDe(f.nivel).id === id)]));
};

// Junta todas las encuestas de un público. `todas` es { slug: [respuestas] }.
export function estadisticas(encuestas, todas) {
  const filas = encuestas.map((encuesta) => {
    const respuestas = todas[encuesta.slug] ?? [];
    const votos = contarVotos(encuesta, respuestas);
    const promedio = promedioGeneral(encuesta, respuestas);
    const nivel = votos.total ? nivelDe(promedio, mayoria(votos) === "insatisfechos") : null;
    const preguntas = conVotos(todosLosItems(encuesta), respuestas).map((p) => ({ ...p, encuesta }));
    return { encuesta, respuestas: respuestas.length, votos, promedio, nivel, grupo: nivel && grupoDe(nivel), preguntas };
  });
  const votos = { satisfechos: 0, neutros: 0, insatisfechos: 0, total: 0 };
  for (const f of filas) for (const k in votos) votos[k] += f.votos[k];
  // Entre varias encuestas, primero lo que tiene más gente disconforme: 1 de 1 no va antes que 25 de 41.
  const { resolver, mejorar, bien } = repartir(filas.flatMap((f) => f.preguntas));
  const masGente = (voto) => (x, y) => y.votos[voto] - x.votos[voto];
  return {
    filas,
    // Las encuestas con votos, primero la que tiene menos satisfechos.
    puntuadas: filas.filter((f) => f.votos.total).toSorted(menosSatisfechos),
    grupos: { resolver: resolver.toSorted(masGente("insatisfechos")), mejorar: mejorar.toSorted(masGente("insatisfechos")), bien: bien.toReversed().toSorted(masGente("satisfechos")) },
    votos,
    respuestas: filas.reduce((a, f) => a + f.respuestas, 0),
    // Promedio de personas: cada encuesta completada pesa lo mismo, tenga 12 o 40 preguntas.
    promedio: media(encuestas.flatMap((e) => (todas[e.slug] ?? []).map((r) => promedioDe(e, r))).filter((x) => x !== null)),
  };
}
