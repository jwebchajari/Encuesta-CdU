import { redirect } from "next/navigation";
import Barra from "@/components/Barra";
import Pie from "@/components/Pie";
import { accesoConfigurado, sesion } from "@/lib/acceso";
import Entrar from "./Entrar";
import s from "./panel.module.css";

export const metadata = { title: "Panel de resultados" };

export default async function Page() {
  if (await sesion()) redirect("/panel/empleados");
  return (
    <>
      <Barra href="/" />
      <main className={s.main}>
        <h1>Panel de resultados</h1>
        {accesoConfigurado() ? <Entrar /> : <p>Falta configurar ROOT_USUARIO y ROOT_CLAVE en el servidor. La clave lleva 12 caracteres o más.</p>}
      </main>
      <Pie instalar />
    </>
  );
}
