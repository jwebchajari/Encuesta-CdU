import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirSesion } from "@/lib/acceso";
import { leerTodas } from "@/lib/base";
import { PUBLICOS, encuestasDe } from "@/lib/encuestas";
import { promedioGeneral } from "@/lib/resultados";
import Marco, { SinBase, contar, decimal, intentar } from "../Marco";
import s from "../panel.module.css";

export const metadata = { title: "Panel de resultados" };

export default async function Page({ params }) {
  await exigirSesion();
  const { publico } = await params;
  if (!Object.hasOwn(PUBLICOS, publico)) notFound();
  const todas = await intentar(leerTodas);
  const base = `/panel/${publico}`;
  return (
    <Marco publico={publico} titulo={PUBLICOS[publico].titulo}
      acciones={<Link className="boton" href={`${base}/qr`}>QR de {PUBLICOS[publico].nombre.toLowerCase()}</Link>}>
      {!todas && <SinBase />}
      <ul className={s.encuestas}>
        {encuestasDe(publico).map((e) => {
          const r = todas?.[e.slug] ?? [];
          return (
            <li key={e.slug}>
              <div>
                <h2><Link href={`${base}/${e.slug}`}>{e.nombre}</Link></h2>
                {todas && <p>{contar(r.length)}{r.length > 0 && <>. Promedio: <strong>{decimal(promedioGeneral(e, r))}</strong> de 5</>}</p>}
              </div>
              <div className={s.acciones}>
                <Link className="boton-2" href={`${base}/${e.slug}`}>Resultados</Link>
                <Link className="boton-2" href={`${base}/${e.slug}/formulario`}>Imprimir en blanco</Link>
                <Link className="boton-2" href={`${base}/qr?encuesta=${e.slug}`}>QR</Link>
              </div>
            </li>
          );
        })}
      </ul>
    </Marco>
  );
}
