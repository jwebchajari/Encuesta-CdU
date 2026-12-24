import Link from "next/link";
import Barra from "@/components/Barra";
import Pestanas from "@/components/Pestanas";
import Pie from "@/components/Pie";
import { sesion } from "@/lib/acceso";
import { salir } from "./acciones";
import s from "./panel.module.css";

export default async function Marco({ publico, volver, titulo, acciones, children }) {
  const quien = await sesion();
  return (
    <>
      <div className="no-imprimir"><Barra href="/panel/empleados" /></div>
      <main className={s.main}>
        <div className={`${s.navegacion} no-imprimir`}>
          <Pestanas actual={publico} base="/panel" extra={{ estadisticas: "Estadísticas", ...(quien?.root && { usuarios: "Usuarios" }) }} />
          <form action={salir}><span title="Usuario con el que entraste">{quien?.usuario}</span><button className="boton-2">Cerrar sesión</button></form>
        </div>
        {volver && <p className={`${s.volver} no-imprimir`}><Link href={volver[0]}>Volver a {volver[1]}</Link></p>}
        <div className={s.cabecera}>
          <h1>{titulo}</h1>
          {acciones && <div className={`${s.acciones} no-imprimir`}>{acciones}</div>}
        </div>
        {children}
      </main>
      <Pie instalar />
    </>
  );
}

export const SinBase = () => <p>No pudimos leer la base. Revisá la conexión y la credencial de Firebase, y recargá la página.</p>;

// Lee de la base sin romper la página si falla.
export async function intentar(leer) {
  try {
    return await leer();
  } catch (e) {
    console.error("No se pudieron leer las respuestas:", e.message);
    return null;
  }
}

const formato = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const decimal = (n) => (n === null ? "Sin puntaje" : formato.format(n));
export const personas = (n) => (n === 1 ? "1 persona" : `${n} personas`);
export const contar = (n) => (n === 1 ? "1 respuesta" : `${n} respuestas`);
