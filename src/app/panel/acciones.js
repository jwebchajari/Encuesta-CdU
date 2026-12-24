"use server";

import { redirect } from "next/navigation";
import { abrirSesion, cerrarSesion, comprobar } from "@/lib/acceso";

export async function entrar(_previo, datos) {
  const usuario = String(datos.get("usuario") ?? "").slice(0, 60);
  let quien;
  try {
    quien = await comprobar(usuario, datos.get("clave") ?? "");
  } catch (e) {
    console.error("No se pudo comprobar el usuario:", e.message);
    return { error: "No pudimos conectarnos con la base. Probá de nuevo.", usuario };
  }
  if (!quien) {
    await new Promise((r) => setTimeout(r, 1000));
    return { error: "El usuario o la clave no son correctos.", usuario };
  }
  await abrirSesion(quien);
  redirect("/panel/empleados");
}

export async function salir() {
  await cerrarSesion();
  redirect("/panel");
}
