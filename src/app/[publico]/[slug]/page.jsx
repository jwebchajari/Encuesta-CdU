import Barra from "@/components/Barra";
import Encuesta from "@/components/Encuesta";
import Pie from "@/components/Pie";
import s from "@/components/encuesta.module.css";
import { ENCUESTAS, buscar } from "@/lib/encuestas";
import { metadatosVista } from "@/lib/vistas";

export const dynamicParams = false;
export const generateStaticParams = () => ENCUESTAS.map(({ publico, slug }) => ({ publico, slug }));

export async function generateMetadata({ params }) {
  const { publico, slug } = await params;
  return { title: buscar(slug).titulo, ...metadatosVista(`/${publico}/${slug}`) };
}

export default async function Page({ params }) {
  const { publico, slug } = await params;
  const { titulo, objetivo } = buscar(slug);
  return (
    <>
      <Barra href={`/${publico}`} />
      <Encuesta slug={slug}>
        <header className={s.intro}>
          <h1>{titulo}</h1>
          <p className={s.bajada}>{objetivo}</p>
          <ul className={s.garantias}>
            <li>
              <strong>Es totalmente anónima.</strong>{" "}
              {publico === "pacientes" ? "No pedimos nombre, documento ni habitación" : "No pedimos nombre, legajo, matrícula ni turno"}, y
              tu respuesta se guarda sin fecha ni hora.
            </li>
            <li>
              <strong>Se coteja con las demás.</strong> La clínica lee todas las respuestas para saber qué mejorar, sin saber
              quién escribió cada una.
            </li>
          </ul>
        </header>
      </Encuesta>
      <Pie />
    </>
  );
}
