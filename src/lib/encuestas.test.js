import test from "node:test";
import assert from "node:assert/strict";
import { ENCUESTAS, MAX_TEXTO, buscar, itemsDe, todosLosItems, validarEnvio } from "./encuestas.js";
import { promedioDe, recomendacion, resumirEscalas, resumirOpciones } from "./resultados.js";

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
