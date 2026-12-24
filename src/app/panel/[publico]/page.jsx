import Link from "next/link";
import { notFound } from "next/navigation";
import Compartir from "@/components/Compartir";
import Icono from "@/components/Iconos";
import Papel from "@/components/Papel";
import { exigirSesion } from "@/lib/acceso";
import { leerTodas } from "@/lib/base";
import { PUBLICOS, encuestasDe } from "@/lib/encuestas";
import { contarVotos, promedioGeneral } from "@/lib/resultados";
import Marco, { SinBase, contar, decimal, intentar } from "../Marco";
import { BarraVotos, Referencia, veredicto } from "../Satisfaccion";
import s from "../panel.module.css";

export const metadata = { title: "Panel de resultados" };

export default async function Page({ params }) {
  await exigirSesion();
  const { publico } = await params;
  if (!Object.hasOwn(PUBLICOS, publico)) notFound();
  const todas = await intentar(leerTodas);
  const base = `/panel/${publico}`;
  const nombre = PUBLICOS[publico].nombre.toLowerCase();
  const encuestas = encuestasDe(publico);
  const hay = encuestas.some((e) => todas?.[e.slug]?.length);
  return (
    <Marco publico={publico} titulo={PUBLICOS[publico].titulo}
      acciones={<>
        <Link className="boton" href={`${base}/qr`}><Icono nombre="qr" />Cartel QR de {nombre}</Link>
        <Compartir ruta={`/${publico}`} titulo={`Encuestas para ${nombre} de la Clínica de la Unión`} />
      </>}>
      {!todas && <SinBase />}
      {hay && <Referencia />}
      <ul className={s.encuestas}>
        {encuestas.map((e) => {
          const r = todas?.[e.slug] ?? [];
          const votos = contarVotos(e, r);
          return (
            <li key={e.slug}>
              <div className={s.titular}>
                <h2><Link href={`${base}/${e.slug}`}>{e.nombre}</Link></h2>
                {todas && <p>{contar(r.length)}{votos.total > 0 && <>. {veredicto(votos)}. Promedio: <strong>{decimal(promedioGeneral(e, r))}</strong> de 5</>}</p>}
              </div>
              <BarraVotos votos={votos} />
              <div className={s.botonera}>
                <Link className="boton-2" href={`${base}/${e.slug}`}>Ver resultados<span className="oculto"> de {e.nombre}</span></Link>
                <Link className="boton-2" href={`${base}/qr?encuesta=${e.slug}`}><Icono nombre="qr" />Cartel QR<span className="oculto"> de {e.nombre}</span></Link>
                <Compartir ruta={`/${publico}/${e.slug}`} titulo={e.titulo} />
                {e.sectores
                  ? <Link className="boton-2" href={`${base}/${e.slug}/formulario`}><Icono nombre="descargar" />En papel<span className="oculto">, elegir sector</span></Link>
                  : <Papel encuesta={e}>En papel</Papel>}
              </div>
            </li>
          );
        })}
      </ul>
    </Marco>
  );
}
