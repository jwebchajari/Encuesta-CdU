import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import Compartir from "@/components/Compartir";
import Icono from "@/components/Iconos";
import Imprimir from "@/components/Imprimir";
import Papel from "@/components/Papel";
import { exigirSesion } from "@/lib/acceso";
import { PUBLICOS, buscar } from "@/lib/encuestas";
import Marco from "../../Marco";
import s from "../../panel.module.css";

export const metadata = { title: "Código QR" };

async function direccion() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return `${h.get("x-forwarded-proto") ?? (/^(localhost|127\.)/.test(host) ? "http" : "https")}://${host}`;
}

const TEXTO = {
  empleados: ["Tu opinión mejora el trabajo de todos", "Escaneá el código con la cámara del celular y completá la encuesta."],
  pacientes: ["¿Cómo te atendimos?", "Escaneá el código con la cámara del celular y contanos tu experiencia."],
};

// Cartel A4 con el QR de la pestaña, o de una encuesta con ?encuesta=
/* eslint-disable @next/next/no-img-element */
export default async function Page({ params, searchParams }) {
  await exigirSesion();
  const { publico } = await params;
  if (!Object.hasOwn(PUBLICOS, publico)) notFound();
  const { encuesta: slug } = await searchParams;
  const encuesta = slug ? buscar(slug, publico) : null;
  if (slug && !encuesta) notFound();

  const url = `${await direccion()}/${publico}${encuesta ? `/${encuesta.slug}` : ""}`;
  const qr = await QRCode.toDataURL(url, { errorCorrectionLevel: "M", margin: 4, width: 1200 });
  const enEstaPc = /^https?:\/\/(localhost|127\.|10\.|192\.168\.)/.test(url);
  const [titulo, ayuda] = TEXTO[publico];
  const nombre = encuesta?.nombre ?? PUBLICOS[publico].nombre;
  return (
    <div className={s.soloHojas}>
      <Marco publico={publico} titulo={`Cartel QR: ${nombre}`} volver={[`/panel/${publico}`, PUBLICOS[publico].nombre.toLowerCase()]}
        acciones={<>
          <Imprimir>Imprimir cartel</Imprimir>
          <a className="boton-2" href={qr} download={`qr-${encuesta?.slug ?? publico}.png`}><Icono nombre="descargar" />Descargar QR</a>
          <Compartir ruta={`/${publico}${encuesta ? `/${encuesta.slug}` : ""}`} titulo={encuesta?.titulo ?? `Encuestas para ${nombre.toLowerCase()} de la Clínica de la Unión`} />
          {encuesta && !encuesta.sectores && <Papel encuesta={encuesta} />}
        </>}>
        {enEstaPc && (
          <p className={`${s.aviso} no-imprimir`} role="status">
            No imprimas este QR todavía: apunta a una dirección de prueba que no funciona desde otros celulares. Primero hay que publicar la web.
          </p>
        )}
        <article className={s.cartel}>
          <img src="/logo.png" alt="Clínica de la Unión" width={130} height={130} />
          <h2>{titulo}</h2>
          {encuesta && <p className={s.para}>{encuesta.nombre}</p>}
          <p>{ayuda}</p>
          <img className={s.qr} src={qr} alt={`Código QR que abre ${url}`} width={380} height={380} />
          <p className={s.url}>{url.replace(/^https?:\/\//, "")}</p>
          <p><strong>Es totalmente anónima.</strong> No pedimos tu nombre.</p>
        </article>
      </Marco>
    </div>
  );
}
