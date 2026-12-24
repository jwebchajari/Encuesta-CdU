import Link from "next/link";
import Barra from "@/components/Barra";
import Pestanas from "@/components/Pestanas";
import Pie from "@/components/Pie";
import s from "@/components/encuesta.module.css";
import { PUBLICOS, encuestasDe } from "@/lib/encuestas";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PUBLICOS).map((publico) => ({ publico }));

export async function generateMetadata({ params }) {
  return { title: PUBLICOS[(await params).publico].titulo };
}

export default async function Page({ params }) {
  const { publico } = await params;
  const { titulo, ayuda } = PUBLICOS[publico];
  return (
    <>
      <Barra href={`/${publico}`} />
      <main className={s.portada}>
        <Pestanas actual={publico} />
        <div>
          <h1>{titulo}</h1>
          <p className={s.bajada}>{ayuda} Es anónima: no pedimos nombre ni documento.</p>
        </div>
        <ul className={s.tarjetas}>
          {encuestasDe(publico).map((e) => (
            <li key={e.slug}>
              <Link href={`/${publico}/${e.slug}`}>
                <h2>{e.nombre}</h2>
                {e.descripcion && <p>{e.descripcion}</p>}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Pie panel />
    </>
  );
}
