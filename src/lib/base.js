import "server-only";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";

function credencial() {
  const crudo = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (crudo) return cert(JSON.parse(crudo.startsWith("{") ? crudo : Buffer.from(crudo, "base64").toString("utf8")));
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return applicationDefault();
  if (process.env.FIREBASE_DATABASE_EMULATOR_HOST) return undefined;
  throw new Error("Falta la credencial de Firebase (ver .env.example)");
}

// respuestas/<encuesta>/<id al azar> = { p1: 3, a1: "..." }
// usuarios/<id> = { usuario, sal, hash }: los administradores del panel
function raiz(nodo = "respuestas") {
  if (!getApps().length) {
    const databaseURL = process.env.FIREBASE_DATABASE_URL;
    if (!databaseURL) throw new Error("Falta FIREBASE_DATABASE_URL");
    const credential = credencial();
    initializeApp(credential ? { credential, databaseURL } : { databaseURL, projectId: "demo" });
  }
  return getDatabase().ref(nodo);
}

// Sin respuesta de Firebase, el SDK reintenta para siempre: cortamos nosotros.
function conLimite(promesa, ms = 9000) {
  let reloj;
  const limite = new Promise((_, no) => {
    reloj = setTimeout(() => no(new Error("Firebase no respondió a tiempo")), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(reloj));
}

// Anonimato: no se guarda fecha, IP ni navegador, y el id es al azar, así que tampoco queda el orden de llegada.
// El id lo genera el navegador: reintentar el mismo envío lo pisa, no lo duplica.
export async function guardarRespuesta({ slug, id, respuestas }) {
  await conLimite(raiz().child(`${slug}/${id}`).set(respuestas));
}

const lista = (nodo) => Object.entries(nodo ?? {}).map(([id, r]) => ({ ...r, id }));

export async function leerRespuestas(slug) {
  return lista((await conLimite(raiz().child(slug).get())).val());
}

export async function leerTodas() {
  const todo = (await conLimite(raiz().get())).val() ?? {};
  return Object.fromEntries(Object.entries(todo).map(([slug, nodo]) => [slug, lista(nodo)]));
}

// ---------- Administradores ----------
const usuarios = () => raiz("usuarios");

export const leerUsuario = async (id) => (await conLimite(usuarios().child(id).get())).val();
export const leerUsuarios = async () => Object.values((await conLimite(usuarios().get())).val() ?? {});
export const borrarUsuario = (id) => conLimite(usuarios().child(id).remove());

// Con transacción: dos altas a la vez no se pisan, y cambiar la clave de alguien ya borrado no lo vuelve a crear.
export async function crearUsuario(id, datos) {
  return (await conLimite(usuarios().child(id).transaction((actual) => (actual ? undefined : datos)))).committed;
}
export async function cambiarClave(id, datos) {
  // La primera pasada puede llegar con null aunque exista: devolver null hace que la base conteste con el valor real.
  const r = await conLimite(usuarios().child(id).transaction((actual) => (actual ? datos : null)));
  return r.committed && r.snapshot.exists();
}
