"use client";

import { useActionState, useId, useState } from "react";
import { MIN_CLAVE as MIN } from "@/lib/limites";
import { borrar, cambiar, crear } from "./acciones";
import s from "../panel.module.css";

// Sin letras ni números que se confundan al dictarlos (0/O, 1/l/I).
const LETRAS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
function generar() {
  const n = crypto.getRandomValues(new Uint32Array(16));
  return Array.from(n, (x) => LETRAS[x % LETRAS.length]).join("").replace(/(.{4})(?=.)/g, "$1-");
}

function Clave({ valor, setValor }) {
  const id = useId();
  return (
    <div className={s.campo}>
      <label htmlFor={id}>Clave</label>
      <div className={s.conBoton}>
        <input id={id} name="clave" value={valor} onChange={(e) => setValor(e.target.value)} minLength={MIN} maxLength={200} required
          autoComplete="off" autoCapitalize="none" spellCheck={false} aria-describedby={`${id}-ayuda`} />
        <button type="button" className="boton-2" onClick={() => setValor(generar())}>Generar</button>
      </div>
      <p id={`${id}-ayuda`} className={s.datos}>{MIN} caracteres o más. Anotala antes de guardar: después no se puede ver.</p>
    </div>
  );
}

const Aviso = ({ estado }) => (
  <p role="status" className={estado?.error ? s.error : s.bien}>{estado?.error ?? estado?.ok}</p>
);

export function Crear() {
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [estado, accion, enviando] = useActionState(async (previo, datos) => {
    const r = await crear(previo, datos);
    if (r?.ok) { setUsuario(""); setClave(""); }
    return r;
  }, null);
  return (
    <form action={accion} className={s.alta}>
      <div className={s.campo}>
        <label htmlFor="nuevo">Usuario</label>
        <input id="nuevo" name="usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} minLength={3} maxLength={60} required
          autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <p className={s.datos}>Un nombre corto, como admin, o un mail.</p>
      </div>
      <Clave valor={clave} setValor={setClave} />
      <button className="boton" disabled={enviando}>{enviando ? "Creando…" : "Crear administrador"}</button>
      <Aviso estado={estado} />
    </form>
  );
}

export function Administrador({ usuario }) {
  const [clave, setClave] = useState("");
  const [cambio, accionCambiar, cambiando] = useActionState(async (previo, datos) => {
    const r = await cambiar(previo, datos);
    if (r?.ok) setClave("");
    return r;
  }, null);
  const [baja, accionBorrar, borrando] = useActionState(borrar, null);
  return (
    <li>
      <div className={s.titular}><h3>{usuario}</h3><p>Administrador. Ve todo y no maneja usuarios.</p></div>
      <div className={s.gestion}>
        <details>
          <summary>Cambiar la clave</summary>
          <form action={accionCambiar} className={s.alta}>
            <input type="hidden" name="usuario" value={usuario} />
            <Clave valor={clave} setValor={setClave} />
            <button className="boton" disabled={cambiando}>{cambiando ? "Guardando…" : "Guardar clave"}</button>
            <Aviso estado={cambio} />
          </form>
        </details>
        <form action={accionBorrar} onSubmit={(e) => { if (!confirm(`¿Eliminar a ${usuario}? Deja de entrar al panel en el momento.`)) e.preventDefault(); }}>
          <input type="hidden" name="usuario" value={usuario} />
          <button className="boton-2" disabled={borrando}>Eliminar<span className="oculto"> a {usuario}</span></button>
          {baja?.error && <p role="alert" className={s.error}>{baja.error}</p>}
        </form>
      </div>
    </li>
  );
}
