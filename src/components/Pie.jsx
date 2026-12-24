import Link from "next/link";
import Instalar from "./Instalar";
import s from "./encuesta.module.css";

export default function Pie({ panel = false, instalar = false }) {
  return (
    <footer className={`${s.pie} no-imprimir`}>
      {instalar && <Instalar />}
      {panel && <p><Link href="/panel" rel="nofollow">Panel de resultados</Link></p>}
      <p>
        Creado por{" "}
        <a href="https://www.instagram.com/juanmatoniolo/" target="_blank" rel="noopener noreferrer">
          JuanmaToniolo (@juanmatoniolo)
        </a>
        <span aria-hidden> · </span>
        <a href="https://wa.me/5493412275598" target="_blank" rel="noopener noreferrer">
          Consultas: 3412275598
        </a>
      </p>
    </footer>
  );
}
