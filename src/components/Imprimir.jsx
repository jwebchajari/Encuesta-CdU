"use client";

export default function Imprimir({ children = "Imprimir" }) {
  return <button type="button" className="boton no-imprimir" onClick={() => window.print()}>{children}</button>;
}
