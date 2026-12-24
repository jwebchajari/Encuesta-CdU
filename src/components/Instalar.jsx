"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Icono from "./Iconos";
import s from "./instalar.module.css";

const PASOS = {
  interno: ["Tocá el menú de esta ventana (los tres puntos).", "Elegí abrir en el navegador: Safari en iPhone, Chrome en Android.", "Ahí, volvé a tocar “Instalar la app”."],
  iphone: ["Tocá Compartir, el cuadrado con la flecha hacia arriba. Si no lo ves, está en el menú de los tres puntos.", "Elegí “Agregar a inicio”.", "Tocá “Agregar”."],
  mac: ["En Safari, abrí el menú Archivo.", "Elegí “Agregar al Dock”."],
  otro: ["Abrí el menú del navegador (los tres puntos).", "Elegí “Instalar app” o “Agregar a pantalla principal”.", "Si no aparece, abrí esta página en Chrome."],
};

function equipo() {
  const ua = navigator.userAgent;
  if (/FBAN|FBAV|Instagram/.test(ua)) return "interno";
  // El iPad se presenta como Mac.
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "iphone";
  return /Macintosh/.test(ua) && !/Chrome|Firefox|Edg/.test(ua) ? "mac" : "otro";
}

const instalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const seccionDe = (ruta) => ruta.split("/")[1];

// El navegador ofrece instalar una sola vez por carga: se guarda acá para no perderlo al cambiar de página.
let oferta = null;
const oyentes = new Set();
const guardar = (x) => { oferta = x; oyentes.forEach((f) => f()); };
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    guardar({ evento: e, seccion: seccionDe(location.pathname) });
  });
  window.addEventListener("appinstalled", () => guardar({ hecha: true, seccion: seccionDe(location.pathname) }));
}
const escuchar = (f) => { oyentes.add(f); return () => oyentes.delete(f); };

export default function Instalar() {
  const id = useId();
  const seccion = seccionDe(usePathname());
  const [abierto, setAbierto] = useState(false);
  const actual = useSyncExternalStore(escuchar, () => oferta, () => null);
  const visible = useSyncExternalStore(escuchar, () => !instalada(), () => false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
  }, []);

  if (!visible) return null;
  // Empleados, pacientes y panel son apps distintas: la oferta de una no sirve para otra.
  const propia = actual?.seccion === seccion ? actual : null;
  if (propia?.hecha) return <p className={s.caja} role="status">App instalada. Buscala entre tus aplicaciones.</p>;

  async function instalar() {
    if (!propia) return setAbierto(!abierto);
    guardar(null);
    await propia.evento.prompt();
  }

  return (
    <div className={s.caja}>
      <button type="button" className="boton-2" onClick={instalar} aria-expanded={propia ? undefined : abierto} aria-controls={propia ? undefined : id}>
        <Icono nombre="celular" />Instalar la app
      </button>
      <ol id={id} hidden={!abierto || !!propia}>
        {PASOS[visible ? equipo() : "otro"].map((p) => <li key={p}>{p}</li>)}
      </ol>
    </div>
  );
}
