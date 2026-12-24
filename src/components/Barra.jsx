import Image from "next/image";
import Link from "next/link";
import s from "./encuesta.module.css";

export default function Barra({ href }) {
  return (
    <div className={s.barra}>
      <div className={s.marca}>
        <Link href={href}>
          <Image src="/logo.png" alt="" width={48} height={48} priority />
          Clínica de la Unión
        </Link>
      </div>
    </div>
  );
}
