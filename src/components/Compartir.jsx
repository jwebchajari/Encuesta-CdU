"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Icono from "./Iconos";
import s from "./compartir.module.css";

const nunca = () => () => {};
// La dirección pública manda: un link a una versión de prueba no le sirve a nadie.
// La barra final lleva a la misma página. WhatsApp recuerda la vista previa de cada dirección exacta, y de varias
// sin barra quedó guardada una vacía, de antes de que existieran las imágenes.
const absoluta = (ruta) => new URL(`${ruta}/`, process.env.NEXT_PUBLIC_SITE_URL || window.location.origin).href;

// Copiar el link y compartirlo; con `soloCompartir`, nada más que el segundo botón.
// Donde el navegador no tiene menú para compartir, abre WhatsApp.
export default function Compartir({ ruta, titulo, soloCompartir = false }) {
  const [aviso, setAviso] = useState(null);
  const reloj = useRef(null);
  const nativo = useSyncExternalStore(nunca, () => typeof navigator.share === "function", () => true);
  useEffect(() => () => clearTimeout(reloj.current), []);

  async function copiar() {
    clearTimeout(reloj.current);
    const url = absoluta(ruta);
    try {
      await navigator.clipboard.writeText(url);
      setAviso({ ok: true, texto: "Link copiado" });
      reloj.current = setTimeout(() => setAviso(null), 2500);
    } catch {
      setAviso({ ok: false, texto: `No se pudo copiar. El link es ${url}` });
    }
  }

  async function compartir() {
    const url = absoluta(ruta);
    const texto = `${titulo}. Es anónima.`;
    if (!nativo) return void window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, "_blank", "noopener");
    try {
      await navigator.share({ title: titulo, text: texto, url });
    } catch (e) {
      // Cerrar el menú sin elegir nada no es un error.
      if (e.name !== "AbortError") copiar();
    }
  }

  const estado = <span role="status" className={s.aviso} data-mal={aviso && !aviso.ok ? "" : undefined}>{aviso?.texto}</span>;
  const boton = (
    <button type="button" className="boton-2" onClick={compartir}>
      <Icono nombre="compartir" />
      <span className={soloCompartir ? s.corto : undefined}>{nativo ? "Compartir" : "WhatsApp"}</span>
      <span className="oculto"> {titulo}</span>
    </button>
  );
  if (soloCompartir) return <span className={s.copia}>{boton}{estado}</span>;
  return (
    <>
      <span className={s.copia}>
        <button type="button" className="boton-2" onClick={copiar}>
          <Icono nombre={aviso?.ok ? "listo" : "copiar"} />Copiar link<span className="oculto"> de {titulo}</span>
        </button>
        {estado}
      </span>
      {boton}
    </>
  );
}
