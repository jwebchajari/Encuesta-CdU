"use server";

import { redirect } from "next/navigation";
import { abrirSesion, cerrarSesion, credencialesCorrectas } from "@/lib/acceso";

export async function entrar(_previo, datos) {
  if (!credencialesCorrectas(datos.get("usuario") ?? "", datos.get("clave") ?? "")) {
    await new Promise((r) => setTimeout(r, 1000));
    return { error: "El usuario o la clave no son correctos.", usuario: String(datos.get("usuario") ?? "").slice(0, 60) };
  }
  await abrirSesion();
  redirect("/panel/empleados");
}

export async function salir() {
  await cerrarSesion();
  redirect("/panel");
}
