import test from "node:test";
import assert from "node:assert/strict";
import { ENCUESTAS, MAX_TEXTO, buscar, itemsDe, todosLosItems, validarEnvio } from "./encuestas.js";
import { existsSync, readFileSync } from "node:fs";
import { HOJAS, huella } from "./huella.js";
import { agruparPreguntas, contarVotos, estadisticas, mayoria, participacion, porcentajes, promedioDe, promedioDeItem, recomendacion, resumirEscalas, resumirOpciones } from "./resultados.js";

const id = "3b241101-e2bb-4255-8caf-4136c566a962";
const cuenta = (e, tipo, sector) => itemsDe(e, sector).filter((i) => i.tipo === tipo).length;

test("cada encuesta tiene las preguntas del documento original", () => {
  const esperado = { enfermeria: [12, 3], uci: [14, 4], quirofano: [15, 4], guardia: [14, 4], "mucama-cocina": [12, 4], administrativos: [14, 4], internacion: [14, 3] };
  for (const [slug, [escalas, textos]] of Object.entries(esperado)) {
    assert.equal(cuenta(buscar(slug), "escala"), escalas, slug);
    assert.equal(cuenta(buscar(slug), "texto"), textos, slug);
    assert.equal(buscar(slug).acciones.length, 5);
  }
  assert.equal(ENCUESTAS.length, 8);
  assert.equal(new Set(ENCUESTAS.map((e) => e.slug)).size, 8);
  assert.ok(!JSON.stringify(ENCUESTAS.map((e) => [e, todosLosItems(e)])).toLowerCase().includes("sanatorio"));
});

test("la general cambia según el sector y no pide turno ni antigüedad", () => {
  const g = buscar("general");
  assert.equal(cuenta(g, "escala"), 24 + 10 + 2);
  assert.equal(cuenta(g, "escala", "Enfermería"), 24 + 9 + 10 + 2);
  assert.equal(cuenta(g, "escala", "Guardia médica"), 24 + 12 + 10 + 2);
  assert.equal(todosLosItems(g).filter((i) => i.tipo === "escala").length, 24 + 78 + 10 + 2);
  assert.ok(!todosLosItems(g).some((i) => ["turno", "antiguedad"].includes(i.id)));
});

test("acepta respuestas parciales y descarta lo ajeno", () => {
  assert.deepEqual(validarEnvio({ slug: "uci", id, respuestas: { p1: 3, a1: " hola ", a2: "  ", p99: 1, nombre: "x" }, ip: "1" }),
    { slug: "uci", id, respuestas: { p1: 3, a1: "hola" } });
  assert.deepEqual(validarEnvio({ slug: "general", id, respuestas: { sector: "Farmacia", A1: 0, FA1: 5, EN1: 3, D2: 0, C3: ["Trato"] } }).respuestas,
    { sector: "Farmacia", A1: 0, FA1: 5, D2: 0, C3: ["Trato"] });
});

test("rechaza envíos vacíos o inválidos", () => {
  const uci = (respuestas) => validarEnvio({ slug: "uci", id, respuestas });
  for (const r of [{}, { a1: "  " }, { p1: 0 }, { p1: 6 }, { p1: "3" }, { p1: 2.5 }, { a1: 5 }, { a1: "x".repeat(MAX_TEXTO + 1) }, null]) assert.equal(uci(r), null, JSON.stringify(r)?.slice(0, 40));
  const gen = (respuestas) => validarEnvio({ slug: "general", id, respuestas });
  for (const r of [{ A1: 3 }, { sector: "Farmacia" }, { sector: "x", A1: 3 }, { sector: "Farmacia", D2: 11 }, { sector: "Farmacia", C3: ["Trato", "Trato"] }, { sector: "Farmacia", C3: "Trato" }]) assert.equal(gen(r), null, JSON.stringify(r));
  assert.equal(validarEnvio({ slug: "../x", id, respuestas: { p1: 3 } }), null);
  assert.equal(validarEnvio({ slug: "uci", id: "../x", respuestas: { p1: 3 } }), null);
  assert.equal(validarEnvio(null), null);
});

test("resume de lo más urgente a lo mejor, sin que el promedio tape a la mayoría", () => {
  const e = buscar("uci");
  const filas = resumirEscalas(itemsDe(e), [2, 2, 2, 5, 5].map((v) => ({ p1: v, p2: 5, p3: 4 })));
  assert.deepEqual(filas.map((f) => f.id), ["p1", "p3", "p2"]);
  assert.equal(filas[0].promedio, 3.2);
  assert.equal(filas[0].nombreNivel, "Problema frecuente");
  assert.equal(filas[2].nombreNivel, "Punto fuerte");
  assert.equal(promedioDe(e, { p1: 1, p2: 4 }), 2.5);
});

test("N/C no cuenta en el promedio; opciones y recomendación se resumen", () => {
  const g = buscar("general"), items = todosLosItems(g);
  const rs = [{ sector: "Farmacia", A1: 0, A2: 4, D2: 10, C3: ["Trato", "Demoras"] }, { sector: "Farmacia", A2: 2, D2: 3, C3: ["Trato"] }];
  assert.equal(promedioDe(g, rs[0]), 4);
  assert.deepEqual(resumirEscalas(items, rs).map((f) => [f.id, f.promedio]), [["A2", 3]]);
  assert.equal(recomendacion(items, rs).indice, 0);
  assert.equal(resumirOpciones(items, rs).find((o) => o.id === "C3").cuenta.find(([o]) => o === "Trato")[1], 2);
});

test("la tasa de satisfacción cuenta votos, no N/C, y suma 100", () => {
  const g = buscar("general");
  assert.deepEqual(contarVotos(g, [{ sector: "Farmacia", A1: 0, A2: 5, A3: 3, FA1: 1, EN1: 5, D2: 10 }]), { satisfechos: 1, neutros: 1, insatisfechos: 1, total: 3 });
  assert.deepEqual(porcentajes({ satisfechos: 1, neutros: 1, insatisfechos: 1, total: 3 }), { satisfechos: 34, neutros: 33, insatisfechos: 33 });
  assert.equal(porcentajes({ satisfechos: 0, neutros: 0, insatisfechos: 0, total: 0 }), null);
  assert.equal(mayoria({ satisfechos: 2, neutros: 1, insatisfechos: 1, total: 4 }), "ninguna");
  assert.equal(mayoria({ satisfechos: 3, neutros: 1, insatisfechos: 1, total: 5 }), "satisfechos");
  assert.equal(mayoria({ satisfechos: 0, neutros: 1, insatisfechos: 2, total: 3 }), "insatisfechos");
});

test("las estadísticas juntan encuestas y separan lo peor de lo mejor", () => {
  const e = estadisticas([buscar("uci"), buscar("guardia")], { uci: [{ p1: 5, p2: 1 }, { p1: 5 }], guardia: [{ p1: 4, a1: "x" }] });
  assert.deepEqual([e.respuestas, e.votos.total, e.votos.satisfechos], [3, 4, 3]);
  assert.equal(e.promedio, (3 + 5 + 4) / 3);
  const ids = (g) => e.grupos[g].map((p) => [p.encuesta.slug, p.id]);
  assert.deepEqual([ids("resolver"), ids("mejorar"), ids("bien")], [[["uci", "p2"]], [], [["uci", "p1"], ["guardia", "p1"]]]);
  assert.deepEqual(e.puntuadas.map((f) => [f.encuesta.slug, f.grupo.id]), [["uci", "bien"], ["guardia", "bien"]]);
  assert.equal(estadisticas([buscar("uci")], {}).promedio, null);
});

test("los PDF en papel están al día (si falla: npm run build && npm run papel)", () => {
  const raiz = new URL("../../", import.meta.url);
  assert.equal(new Set(HOJAS.map((h) => h.archivo)).size, HOJAS.length);
  for (const h of HOJAS) assert.ok(existsSync(new URL("public" + h.archivo, raiz)), h.archivo);
  assert.equal(readFileSync(new URL("public/papel/huella.txt", raiz), "utf8").trim(), huella(raiz));
});

test("por persona se sabe qué votó y qué dejó sin votar", () => {
  const e = buscar("enfermeria");
  const total = itemsDe(e).length;
  assert.deepEqual(participacion(e, { p1: 4, p2: 1, a1: "hola" }), { votadas: 3, total });
  const g = buscar("general");
  // El sector no cuenta como pregunta y el "No corresponde" sí es una respuesta.
  const una = itemsDe(g, "Farmacia").find((i) => i.escala?.some((x) => x.valor === 0));
  assert.deepEqual(participacion(g, { sector: "Farmacia", [una.id]: 0 }), { votadas: 1, total: itemsDe(g, "Farmacia").length - 1 });
  assert.equal(promedioDeItem(itemsDe(e)[0], [{ p1: 2 }, { p1: 4 }, {}]), 3);
  assert.equal(promedioDeItem(itemsDe(e)[0], [{}]), null);
});

test("las preguntas se agrupan en resolver, mejorar y funciona bien", () => {
  const e = buscar("uci");
  // p1: todos mal. p2: promedio 2,6 pero la mayoría votó 2. p3: todo 3. p4: bien.
  const r = [{ p1: 1, p2: 2, p3: 3, p4: 5 }, { p1: 2, p2: 2, p3: 3, p4: 4 }, { p1: 1, p2: 4, p3: 3, p4: 5 }];
  const g = agruparPreguntas(itemsDe(e), r);
  assert.deepEqual([g.resolver, g.mejorar, g.bien].map((x) => x.map((f) => f.id)), [["p1", "p2"], ["p3"], ["p4"]]);
  assert.deepEqual(g.resolver[1].votos, { satisfechos: 1, neutros: 0, insatisfechos: 2, total: 3 });
});
