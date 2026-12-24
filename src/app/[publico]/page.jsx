import Link from "next/link";
import Barra from "@/components/Barra";
import Compartir from "@/components/Compartir";
import Icono from "@/components/Iconos";
import Pestanas from "@/components/Pestanas";
import Pie from "@/components/Pie";
import s from "@/components/encuesta.module.css";
import { PUBLICOS, encuestasDe, itemsDe } from "@/lib/encuestas";
import { metadatosVista } from "@/lib/vistas";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PUBLICOS).map((publico) => ({ publico }));

export async function generateMetadata({ params }) {
  const { publico } = await params;
  return { title: PUBLICOS[publico].titulo, ...metadatosVista(`/${publico}`) };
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
                <div>
                  <h2>{e.nombre}</h2>
                  {e.descripcion && <p>{e.descripcion}</p>}
                  {!e.sectores && <p>{itemsDe(e).filter((i) => i.tipo === "escala").length} preguntas, del 1 al 5</p>}
                </div>
                <Icono nombre="flecha" size={24} />
              </Link>
              <Compartir ruta={`/${publico}/${e.slug}`} titulo={e.titulo} soloCompartir />
            </li>
          ))}
        </ul>
      </main>
      <Pie panel instalar />
    </>
  );
}
