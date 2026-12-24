import Link from "next/link";
import { notFound } from "next/navigation";
import Compartir from "@/components/Compartir";
import Icono from "@/components/Iconos";
import Imprimir from "@/components/Imprimir";
import Papel from "@/components/Papel";
import { exigirSesion } from "@/lib/acceso";
import { leerRespuestas } from "@/lib/base";
import { NIVELES, PUBLICOS, buscar, todosLosItems } from "@/lib/encuestas";
import { contarVotos, promedioGeneral, recomendacion, resumirEscalas, resumirOpciones } from "@/lib/resultados";
import Marco, { SinBase, contar, decimal, intentar, personas } from "../../Marco";
import { BarraVotos, Referencia, veredicto } from "../../Satisfaccion";
import { Fichas } from "../../Votantes";
import s from "../../panel.module.css";

export const metadata = { title: "Resultados" };

export default async function Page({ params }) {
  await exigirSesion();
  const { publico, slug } = await params;
  const encuesta = buscar(slug, publico);
  if (!encuesta) notFound();
  const respuestas = await intentar(() => leerRespuestas(slug));
  const base = `/panel/${publico}/${slug}`;
  return (
    <Marco publico={publico} titulo={`Resultados: ${encuesta.nombre}`} volver={[`/panel/${publico}`, PUBLICOS[publico].nombre.toLowerCase()]}
      acciones={<>
        {respuestas?.length > 0 && <>
          <Imprimir>Imprimir resumen</Imprimir>
          <Link className="boton-2" href={`${base}/respuestas`}>Ver todos los votos</Link>
        </>}
        <Link className="boton-2" href={`/panel/${publico}/qr?encuesta=${slug}`}><Icono nombre="qr" />Cartel QR</Link>
        <Compartir ruta={`/${publico}/${slug}`} titulo={encuesta.titulo} />
        {encuesta.sectores
          ? <Link className="boton-2" href={`${base}/formulario`}><Icono nombre="descargar" />En papel</Link>
          : <Papel encuesta={encuesta}>En papel</Papel>}
      </>}>
      {!respuestas ? <SinBase /> : respuestas.length ? <Resumen {...{ encuesta, respuestas, base }} /> : (
        <p>Todavía no hay respuestas. Compartí el <Link href={`/panel/${publico}/qr?encuesta=${slug}`}>QR de esta encuesta</Link> para empezar.</p>
      )}
    </Marco>
  );
}

function Resumen({ encuesta, respuestas, base }) {
  const items = todosLosItems(encuesta);
  const filas = resumirEscalas(items, respuestas);
  const opciones = resumirOpciones(items, respuestas);
  const reco = recomendacion(items, respuestas);
  const votos = contarVotos(encuesta, respuestas);
  const textos = items.filter((i) => i.tipo === "texto").map((i) => ({ ...i, dichos: respuestas.filter((r) => r[i.id]) }));
  return (
    <>
      <section className={`${s.seccion} no-imprimir`}>
        <h2>{respuestas.length === 1 ? "Participó" : "Participaron"} {personas(respuestas.length)}</h2>
        <p className={s.lectura}>Cada ficha es una persona, con un ID al azar: no se sabe quién es ni cuándo respondió. Tocala para ver qué votó en cada pregunta y cuáles dejó sin votar.</p>
        <Referencia />
        <Fichas encuesta={encuesta} respuestas={respuestas} base={base} />
      </section>

      <section className={s.tarjeta}>
        <p className={s.datos}>Resultado general</p>
        <h2>{veredicto(votos)}</h2>
        <BarraVotos votos={votos} />
        {votos.total > 0 && <Referencia votos={votos} />}
        <p className={s.datos}>{contar(respuestas.length)}. Promedio general: <strong>{decimal(promedioGeneral(encuesta, respuestas))}</strong> de 5.</p>
      </section>

      {filas.length > 0 && (
        <section className={s.seccion}>
          <h2>De lo más urgente a lo mejor puntuado</h2>
          <ul className={s.referencia}>
            {[1, 2, 3, 4, 5].map((v) => <li key={v}><span className={s[`b${v}`]} />Respondió {v}</li>)}
          </ul>
          <ol className={s.filas}>
            {filas.map((f) => (
              <li key={f.id} className={s.fila}>
                <div>
                  <h3>{f.resumen ?? f.texto}</h3>
                  <p><strong className={s[`n${f.nivel}`]}>{f.nombreNivel}.</strong>{f.mayoriaBaja && " Más de la mitad respondió 1 o 2."}</p>
                </div>
                <p className={s.promedio}><strong>{decimal(f.promedio)}</strong> de 5</p>
                <div className={s.barra} aria-hidden="true">
                  {f.cuenta.map((c, i) => c > 0 && <span key={i} className={s[`b${i + 1}`]} style={{ flexGrow: c }}>{c}</span>)}
                </div>
                <p className="oculto">{f.cuenta.map((c, i) => `Respondió ${i + 1}: ${c}`).join(", ")}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {(opciones.length > 0 || reco) && (
        <section className={s.seccion}>
          <h2>Otras preguntas</h2>
          {reco && (
            <p>{reco.texto} Promedio: <strong>{decimal(reco.promedio)}</strong> de 10. Índice de recomendación: <strong>{reco.indice}</strong>, en una escala de -100 a 100.</p>
          )}
          {opciones.map((o) => (
            <div key={o.id}>
              <h3>{o.texto}</h3>
              <ul className={s.conteo}>
                {o.cuenta.filter(([, n]) => n > 0).toSorted((a, b) => b[1] - a[1]).map(([nombre, n]) => (
                  <li key={nombre}>{nombre}: <strong>{n}</strong> de {o.total}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      <section className={s.seccion}>
        <h2>Comentarios</h2>
        {textos.map((t) => (
          <div key={t.id} className={s.comentarios}>
            <h3>{t.texto}</h3>
            {t.dichos.length ? <ul>{t.dichos.map((r) => <li key={r.id}>{r[t.id]}</li>)}</ul> : <p>Nadie respondió esta pregunta todavía.</p>}
          </div>
        ))}
      </section>

      <section className={s.seccion}>
        <h2>Cómo interpretar los resultados</h2>
        <dl className={s.niveles}>
          {NIVELES.map((n, i) => <div key={n}><dt>{i + 1}. {n}</dt><dd>{encuesta.acciones[i]}</dd></div>)}
        </dl>
        {encuesta.ejemplo && <p>{encuesta.ejemplo}</p>}
        <p>El nivel sale del promedio redondeado. Si más de la mitad respondió 1 o 2, la pregunta no pasa de &quot;{NIVELES[1]}&quot;, aunque el promedio sea más alto.</p>
      </section>
    </>
  );
}
