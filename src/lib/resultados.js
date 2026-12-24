import { NIVELES, itemsDe } from "./encuestas.js";

const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const esDeCinco = (item) => item.tipo === "escala" && item.escala.at(-1).valor <= 5;

// Promedio de una respuesta. El 0 es "N/C" y no cuenta.
export function promedioDe(encuesta, r) {
  return media(itemsDe(encuesta, r.sector).filter(esDeCinco).map((i) => r[i.id]).filter((v) => v >= 1));
}

export function promedioGeneral(encuesta, respuestas) {
  return media(respuestas.map((r) => promedioDe(encuesta, r)).filter((v) => v !== null));
}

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
      // Un promedio intermedio no puede tapar que la mayoría está disconforme.
      const nivel = mayoriaBaja ? Math.min(Math.round(promedio), 2) : Math.round(promedio);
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
