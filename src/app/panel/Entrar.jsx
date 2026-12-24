"use client";

import { useActionState } from "react";
import { entrar } from "./acciones";
import s from "./panel.module.css";

export default function Entrar() {
  const [estado, accion, enviando] = useActionState(entrar, null);
  const mal = estado?.error ? true : undefined;
  return (
    <form action={accion} className={s.entrar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" defaultValue={estado?.usuario} autoComplete="username" autoCapitalize="none" spellCheck={false} required aria-invalid={mal} aria-describedby="entrar-error" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" autoComplete="current-password" required aria-invalid={mal} aria-describedby="entrar-error" />
      <p id="entrar-error" role="alert" className={s.error}>{estado?.error}</p>
      <button className="boton" aria-disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}
