import test from "node:test";
import assert from "node:assert/strict";
import { ROOT, cifrarClave, claveCorrecta, firmarSesion, idDe, leerSesion, problemaClave, problemaUsuario, versionDe } from "./firma.js";

const env = { ROOT_CLAVE: "una-clave-larga", FIREBASE_SERVICE_ACCOUNT: "x" };
const vence = 2_000_000_000;

test("la sesión no se puede falsificar ni ascender a root", () => {
  const c = firmarSesion({ id: idDe("admin"), version: "abc", vence }, env);
  assert.deepEqual(leerSesion(c, env), { id: idDe("admin"), version: "abc" });
  assert.equal(leerSesion(c.replace(idDe("admin"), ROOT), env), null);
  assert.equal(leerSesion(c, { ...env, ROOT_CLAVE: "otra-clave-larga" }), null);
  assert.equal(leerSesion(c, { ...env, FIREBASE_SERVICE_ACCOUNT: "y" }), null);
  assert.equal(leerSesion(c, env, vence + 1), null);
  for (const v of [undefined, "", "a.b", "1.2.3.4", c + ".x"]) assert.equal(leerSesion(v, env), null);
});

test("las claves se guardan cifradas y cambiarlas cambia la versión", async () => {
  const a = await cifrarClave("clave-segura-1"), b = await cifrarClave("clave-segura-1");
  assert.ok(!JSON.stringify(a).includes("clave-segura-1"));
  assert.notEqual(a.hash, b.hash);
  assert.notEqual(versionDe(a), versionDe(b));
  assert.equal(await claveCorrecta("clave-segura-1", a), true);
  assert.equal(await claveCorrecta("clave-segura-2", a), false);
  assert.equal(await claveCorrecta("", null), false);
});

test("valida usuario y clave", () => {
  for (const u of ["admin", "ana.perez@mail.com"]) assert.equal(problemaUsuario(u), null);
  for (const u of ["", "ab", "con espacio", "a/b", "ñandú", "x".repeat(61)]) assert.ok(problemaUsuario(u), u);
  assert.equal(problemaClave("abcdefghij", "ana"), null);
  for (const c of ["corta", null, "x".repeat(201), "soy-admin-2026"]) assert.ok(problemaClave(c, "admin"));
  assert.notEqual(idDe("admin"), ROOT);
});
