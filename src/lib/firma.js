// Firma de la sesión del panel y claves de los administradores. Sin dependencias de Next, para poder probarlo.
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { MIN_CLAVE } from "./limites.js";

const derivar = promisify(scrypt);
export const ROOT = "-"; // no puede coincidir con el id de un administrador

export const igual = (a, b) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// La credencial de Firebase le da fuerza al secreto: sin ella, quien tenga una cookie propia podría probar claves del root sin conexión.
// Cambiar cualquiera de las dos cierra todas las sesiones.
const secreto = (env) => createHash("sha256").update(JSON.stringify([env.ROOT_CLAVE, env.FIREBASE_SERVICE_ACCOUNT ?? ""])).digest();
const sello = (datos, env) => createHmac("sha256", secreto(env)).update(`panel:${datos}`).digest("hex");

export function firmarSesion({ id, version = "0", vence }, env) {
  const datos = `${vence}.${id}.${version}`;
  return `${datos}.${sello(datos, env)}`;
}

export function leerSesion(valor, env, ahora = Date.now() / 1000) {
  const [vence, id, version, firma, ...resto] = String(valor ?? "").split(".");
  if (!firma || resto.length || !igual(firma, sello(`${vence}.${id}.${version}`, env)) || !(Number(vence) > ahora)) return null;
  return { id, version };
}

export async function cifrarClave(clave) {
  const sal = randomBytes(16).toString("hex");
  return { sal, hash: (await derivar(clave, sal, 32)).toString("hex") };
}
export async function claveCorrecta(clave, guardada) {
  // Aunque el usuario no exista se hace la misma cuenta, para no delatarlo por el tiempo de respuesta.
  const { sal, hash } = guardada ?? { sal: "0".repeat(32), hash: "" };
  return igual((await derivar(clave, sal, 32)).toString("hex"), hash) && !!guardada;
}
// Cambia al cambiar la clave: las sesiones abiertas con la anterior dejan de valer.
export const versionDe = ({ hash }) => createHash("sha256").update(hash).digest("hex").slice(0, 16);

export const normalizar = (usuario) => String(usuario ?? "").trim().toLowerCase();
export const idDe = (usuario) => Buffer.from(normalizar(usuario)).toString("base64url");

// Devuelve el problema en palabras, o null si está bien.
export function problemaUsuario(usuario) {
  return /^[a-z0-9._@+-]{3,60}$/.test(usuario) ? null : "El usuario lleva de 3 a 60 caracteres: letras sin tilde, números, punto, guion o un mail.";
}
export function problemaClave(clave, usuario) {
  if (typeof clave !== "string" || clave.length < MIN_CLAVE || clave.length > 200) return `La clave lleva ${MIN_CLAVE} caracteres o más.`;
  if (clave.toLowerCase().includes(usuario)) return "La clave no puede contener el nombre de usuario.";
  return null;
}
