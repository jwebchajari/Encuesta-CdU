import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "panel";
const DURACION = 60 * 60 * 8;

function cuenta() {
  const { ROOT_USUARIO: usuario, ROOT_CLAVE: clave } = process.env;
  return usuario && clave?.length >= 12 ? { usuario, clave } : null;
}

export const accesoConfigurado = () => cuenta() !== null;

const igual = (a, b) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// Se firma con la clave: cambiarla cierra las sesiones abiertas.
const firmar = (vence) => createHmac("sha256", cuenta().clave).update(`panel:${vence}`).digest("hex");

export function credencialesCorrectas(usuario, clave) {
  const c = cuenta();
  if (!c) return false;
  const u = igual(String(usuario).trim().toLowerCase(), c.usuario.toLowerCase());
  const k = igual(String(clave), c.clave);
  return u && k;
}

export async function abrirSesion() {
  const vence = Math.floor(Date.now() / 1000) + DURACION;
  (await cookies()).set(COOKIE, `${vence}.${firmar(vence)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/panel",
    maxAge: DURACION,
  });
}

export async function cerrarSesion() {
  (await cookies()).delete({ name: COOKIE, path: "/panel" });
}

export async function haySesion() {
  const valor = (await cookies()).get(COOKIE)?.value;
  if (!valor || !accesoConfigurado()) return false;
  const [vence, firma = ""] = valor.split(".");
  return igual(firma, firmar(vence)) && Number(vence) > Date.now() / 1000;
}

// Va al principio de cada página del panel: un layout no alcanza para protegerlas.
export async function exigirSesion() {
  if (!(await haySesion())) redirect("/panel");
}
