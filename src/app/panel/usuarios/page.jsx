import { exigirRoot } from "@/lib/acceso";
import { leerUsuarios } from "@/lib/base";
import Marco, { SinBase, intentar } from "../Marco";
import { Administrador, Crear } from "./Usuarios";
import s from "../panel.module.css";

export const metadata = { title: "Usuarios" };

export default async function Page() {
  const { usuario } = await exigirRoot();
  // Al navegador va solo el nombre, nunca la clave cifrada.
  const nombres = (await intentar(leerUsuarios))?.map((u) => u.usuario).toSorted();
  return (
    <Marco publico="usuarios" titulo="Usuarios">
      <section className={s.tarjeta}>
        <h2>Crear un administrador</h2>
        <p className={s.lectura}>Ve lo mismo que vos: resultados, encuestas resueltas, estadísticas, QR y formularios. No puede crear, cambiar ni eliminar usuarios.</p>
        <Crear />
      </section>
      <section className={s.seccion}>
        <h2>Quiénes entran al panel</h2>
        {!nombres && <SinBase />}
        <ul className={s.encuestas}>
          <li><div className={s.titular}><h3>{usuario}</h3><p>Super root. Es tu usuario y el único que crea otros.</p></div></li>
          {nombres?.map((n) => <Administrador key={n} usuario={n} />)}
        </ul>
        {nombres?.length === 0 && <p className={s.datos}>Todavía no creaste administradores.</p>}
      </section>
    </Marco>
  );
}
