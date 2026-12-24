"use server";

import { refresh } from "next/cache";
import { esNombreRoot, exigirRoot } from "@/lib/acceso";
import { borrarUsuario, cambiarClave, crearUsuario } from "@/lib/base";
import { cifrarClave, idDe, normalizar, problemaClave, problemaUsuario } from "@/lib/firma";

// Una acción se puede llamar sin pasar por la página: cada una comprueba que sea el super root.
const SIN_BASE = "No pudimos guardar en la base. Probá de nuevo.";

async function intentar(hacer) {
  try {
    return await hacer();
  } catch (e) {
    console.error("Usuarios:", e.message);
    return { error: SIN_BASE };
  }
}

export async function crear(_previo, datos) {
  await exigirRoot();
  const usuario = normalizar(datos.get("usuario"));
  const clave = datos.get("clave");
  const error = problemaUsuario(usuario) ?? problemaClave(clave, usuario);
  if (error) return { error };
  if (esNombreRoot(usuario)) return { error: "Ese usuario ya existe." };
  const r = await intentar(async () =>
    (await crearUsuario(idDe(usuario), { usuario, ...(await cifrarClave(clave)) })) ? { ok: `Usuario ${usuario} creado.` } : { error: "Ese usuario ya existe." });
  if (r.ok) refresh();
  return r;
}

export async function cambiar(_previo, datos) {
  await exigirRoot();
  const usuario = normalizar(datos.get("usuario"));
  const clave = datos.get("clave");
  const error = problemaUsuario(usuario) ?? problemaClave(clave, usuario);
  if (error) return { error };
  return intentar(async () =>
    (await cambiarClave(idDe(usuario), { usuario, ...(await cifrarClave(clave)) })) ? { ok: `Clave de ${usuario} cambiada. Tiene que volver a entrar.` } : { error: "Ese usuario ya no existe." });
}

export async function borrar(_previo, datos) {
  await exigirRoot();
  const usuario = normalizar(datos.get("usuario"));
  if (problemaUsuario(usuario)) return { error: "Ese usuario no existe." };
  const r = await intentar(async () => { await borrarUsuario(idDe(usuario)); return { ok: `Usuario ${usuario} eliminado.` }; });
  if (r.ok) refresh();
  return r;
}
