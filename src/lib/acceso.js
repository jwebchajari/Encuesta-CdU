import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { leerUsuario } from "./base";
import { ROOT, claveCorrecta, firmarSesion, idDe, igual, leerSesion, normalizar, versionDe } from "./firma";

const COOKIE = "panel";
const DURACION = 60 * 60 * 8;

// El super root sale de las variables de entorno. Los administradores los crea él y están en la base.
export const accesoConfigurado = () => !!process.env.ROOT_USUARIO && process.env.ROOT_CLAVE?.length >= 12;
export const esNombreRoot = (usuario) => normalizar(usuario) === normalizar(process.env.ROOT_USUARIO);

// Devuelve lo que hay que firmar en la cookie, o null si no coincide. Si la base no responde, lanza.
export async function comprobar(usuario, clave) {
  if (!accesoConfigurado()) return null;
  if (esNombreRoot(usuario)) return igual(String(clave), process.env.ROOT_CLAVE) ? { id: ROOT } : null;
  const id = idDe(String(usuario).slice(0, 100));
  const guardado = id ? await leerUsuario(id) : null;
  return (await claveCorrecta(String(clave).slice(0, 200), guardado)) ? { id, version: versionDe(guardado) } : null;
}

export async function abrirSesion(quien) {
  const vence = Math.floor(Date.now() / 1000) + DURACION;
  (await cookies()).set(COOKIE, firmarSesion({ ...quien, vence }, process.env), {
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

// { usuario, root } o null. A los administradores se los busca en cada visita: borrarlos o cambiarles la clave los saca al instante.
export const sesion = cache(async () => {
  if (!accesoConfigurado()) return null;
  const datos = leerSesion((await cookies()).get(COOKIE)?.value, process.env);
  if (!datos) return null;
  if (datos.id === ROOT) return { usuario: normalizar(process.env.ROOT_USUARIO), root: true };
  try {
    const guardado = await leerUsuario(datos.id);
    return guardado && versionDe(guardado) === datos.version ? { usuario: guardado.usuario, root: false } : null;
  } catch (e) {
    console.error("No se pudo comprobar la sesión:", e.message);
    return null;
  }
});

// Va al principio de cada página del panel: un layout no alcanza para protegerlas.
export async function exigirSesion() {
  const s = await sesion();
  if (!s) redirect("/panel");
  return s;
}

// Para las páginas y acciones de usuarios.
export async function exigirRoot() {
  const s = await exigirSesion();
  if (!s.root) redirect("/panel/empleados");
  return s;
}
