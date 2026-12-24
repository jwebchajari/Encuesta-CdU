import Link from "next/link";
import { PUBLICOS } from "@/lib/encuestas";
import s from "./pestanas.module.css";

export default function Pestanas({ actual, base = "" }) {
  return (
    <nav className={`${s.pestanas} no-imprimir`} aria-label="Tipo de encuesta">
      {Object.entries(PUBLICOS).map(([id, p]) => (
        <Link key={id} href={`${base}/${id}`} aria-current={id === actual ? "page" : undefined}>{p.nombre}</Link>
      ))}
    </nav>
  );
}
