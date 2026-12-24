"use client";

import Icono from "./Iconos";

export default function Imprimir({ children = "Imprimir", className = "boton" }) {
  return <button type="button" className={`${className} no-imprimir`} onClick={() => window.print()}><Icono nombre="imprimir" />{children}</button>;
}
