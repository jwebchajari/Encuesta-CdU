import Link from "next/link";
import { PUBLICOS } from "@/lib/encuestas";
import s from "./pestanas.module.css";

export default function Pestanas({ actual, base = "", extra = {} }) {
  return (
    <nav className={`${s.pestanas} no-imprimir`} aria-label="Secciones">
      {[...Object.entries(PUBLICOS).map(([id, p]) => [id, p.nombre]), ...Object.entries(extra)].map(([id, nombre]) => (
        <Link key={id} href={`${base}/${id}`} aria-current={id === actual ? "page" : undefined}>{nombre}</Link>
      ))}
    </nav>
  );
}
