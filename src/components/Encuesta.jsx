"use client";

import { useEffect, useRef, useState } from "react";
import { buscar, contestada, itemsDe } from "@/lib/encuestas";
import Campo from "./Campos";
import Compartir from "./Compartir";
import Papel from "./Papel";
import s from "./encuesta.module.css";

// getRandomValues anda también sin https (por ejemplo, probando desde el celular en la red local).
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export default function Encuesta({ slug, children }) {
  const encuesta = buscar(slug);
  const [r, setR] = useState({});
  const [indice, setIndice] = useState(0);
  const [aviso, setAviso] = useState(null); // obligatoria | vacia | error
  const [estado, setEstado] = useState("editando"); // editando | enviando | enviada
  const envio = useRef(null);
  const titulo = useRef(null);
  const montado = useRef(false);

  const pasos = encuesta.pasos(r.sector);
  const paso = pasos[indice];
  const ultimo = indice === pasos.length - 1;
  const items = paso.bloques.flatMap((b) => b.items);
  const preguntas = paso.escala ? items.filter((i) => i.escala === paso.escala) : [];
  const hechas = preguntas.filter((p) => r[p.id] !== undefined).length;
  const enviada = estado === "enviada";
  const conDatos = !enviada && Object.values(r).some(contestada);

  const responder = (id, valor) => {
    setR((a) => ({ ...a, [id]: valor }));
    setAviso(null);
  };

  useEffect(() => {
    if (!conDatos) return;
    const avisar = (e) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [conDatos]);

  useEffect(() => {
    if (!montado.current) {
      montado.current = true;
      return;
    }
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, [indice, enviada]);

  async function avanzar(e) {
    e.preventDefault();
    if (estado === "enviando") return;
    const pendiente = items.find((i) => i.obligatoria && !contestada(r[i.id]));
    if (pendiente) {
      setAviso("obligatoria");
      document.querySelector(`input[name="${pendiente.id}"]`)?.focus();
      return;
    }
    if (!ultimo) return setIndice(indice + 1);

    // Si cambió de sector a mitad de camino, lo del sector anterior no se manda.
    const propios = itemsDe(encuesta, r.sector).filter((i) => contestada(r[i.id]));
    if (!propios.some((i) => !i.obligatoria)) return setAviso("vacia");

    setAviso(null);
    setEstado("enviando");
    // Se conserva entre reintentos para no guardar dos veces la misma respuesta.
    envio.current ??= uuid();
    try {
      const res = await fetch("/api/respuestas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, id: envio.current, respuestas: Object.fromEntries(propios.map((i) => [i.id, r[i.id]])) }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) throw new Error(res.status);
      setEstado("enviada");
    } catch {
      setEstado("editando");
      setAviso("error");
    }
  }

  function otraPersona() {
    envio.current = null;
    setR({});
    setIndice(0);
    setEstado("editando");
  }

  if (enviada) {
    return (
      <main className={s.gracias}>
        <h1 ref={titulo} tabIndex={-1}>Recibimos tu respuesta</h1>
        <p>Se guardó sin tu nombre y ya se suma a las demás. Los resultados se cotejan en conjunto.</p>
        <p>Si este equipo es compartido, limpiá la pantalla antes de dejarlo.</p>
        <button type="button" className="boton" onClick={otraPersona}>Limpiar para otra persona</button>
        <h2>Pasale la encuesta a alguien más</h2>
        <div className={s.botones}><Compartir ruta={`/${encuesta.publico}/${slug}`} titulo={encuesta.titulo} /></div>
      </main>
    );
  }

  let numero = 0;
  return (
    <main className={s.hoja} data-lateral={paso.escala ? "" : undefined}>
      {indice === 0 && children}

      {pasos.length > 1 && (
        <div className={s.encabezado}>
          <p>Paso {indice + 1}{r.sector && ` de ${pasos.length}`}</p>
          <h2 ref={titulo} tabIndex={-1}>{paso.titulo}</h2>
          {paso.nota && <p>{paso.nota}</p>}
        </div>
      )}

      {paso.escala && (
        <aside className={s.lateral} aria-labelledby="escala">
          <h2 id="escala">Qué significa cada número</h2>
          <Significado escala={paso.escala} />
          <div className={s.avance}>
            <label htmlFor="avance">Respondiste {hechas} de {preguntas.length}</label>
            <progress id="avance" max={preguntas.length} value={hechas} />
          </div>
        </aside>
      )}

      <form className={s.form} onSubmit={avanzar} noValidate>
        {paso.escala && (
          <div className={s.consigna}>
            <p>
              Elegí un número del 1 al 5 en cada pregunta: <strong>1 es {nombreDe(paso.escala, 1)}</strong> y{" "}
              <strong>5 es {nombreDe(paso.escala, 5)}</strong>.
              {paso.escala.some((e) => e.valor === 0) && <> Si no te toca, marcá <strong>N/C</strong>.</>}
            </p>
            <details><summary>Qué significa cada número</summary><Significado escala={paso.escala} /></details>
          </div>
        )}
        {paso.bloques.map((b, i) => (
          <section key={b.titulo ?? i} className={s.parte}>
            {b.titulo && <h2>{b.titulo}</h2>}
            {b.items[0].tipo === "texto" && (
              <p className={s.nota} id="nota-abiertas">
                Son opcionales. Para cuidar el anonimato, no escribas nombres ni datos que permitan reconocer a alguien.
              </p>
            )}
            {b.items.map((item) => (
              <Campo
                key={item.id}
                item={item}
                numero={preguntas.includes(item) ? ++numero : undefined}
                valor={r[item.id]}
                onChange={responder}
                error={aviso === "obligatoria" && item.obligatoria && !r[item.id] && "Elegí un sector para seguir: define las preguntas que te tocan."}
              />
            ))}
          </section>
        ))}

        <div className={s.envio}>
          <div role="alert">
            {aviso === "vacia" && <p className={s.error}>Respondé al menos una pregunta para enviar la encuesta.</p>}
            {aviso === "error" && (
              <p className={s.error}>
                No pudimos guardar tu respuesta. Lo que completaste sigue acá: revisá la conexión y volvé a enviar.
              </p>
            )}
          </div>
          {hechas < preguntas.length && (
            <p className={s.nota}>
              {preguntas.length - hechas === 1 ? "Queda 1 pregunta" : `Quedan ${preguntas.length - hechas} preguntas`} sin
              puntuar. Podés {ultimo ? "enviar" : "seguir"} igual.
            </p>
          )}
          <div className={s.botones}>
            {indice > 0 && (
              <button type="button" className="boton-2" disabled={estado === "enviando"} onClick={() => setIndice(indice - 1)}>Volver</button>
            )}
            <button type="submit" className="boton" aria-disabled={estado === "enviando"}>
              {!ultimo ? "Siguiente paso" : estado === "enviando" ? "Enviando…" : "Enviar respuesta anónima"}
            </button>
          </div>
        </div>

        {(!encuesta.sectores || r.sector) && (
          <section className={s.otras} aria-labelledby="otras">
            <h2 id="otras">En papel o para compartir</h2>
            <p className={s.nota}>Descargá la encuesta para completarla a mano{encuesta.sectores && ` (${r.sector})`}, o pasale el link a alguien.</p>
            <div className={s.botones}>
              <Papel encuesta={encuesta} sector={r.sector} />
              <Compartir ruta={`/${encuesta.publico}/${slug}`} titulo={encuesta.titulo} />
            </div>
          </section>
        )}
      </form>

      {paso.escala && (
        <div className={s.tira} aria-hidden="true">
          <span>{hechas} de {preguntas.length}</span>
          <progress max={preguntas.length} value={hechas} />
        </div>
      )}
    </main>
  );
}

const nombreDe = (escala, valor) => escala.find((e) => e.valor === valor).nombre.toLowerCase();

const Significado = ({ escala }) => (
  <dl className={s.escala}>
    {escala.toSorted((a, b) => b.valor - a.valor).map((e) => (
      <div key={e.valor}>
        <dt><span>{e.corto}</span>{e.nombre}</dt>
        {e.detalle && <dd>{e.detalle}</dd>}
      </div>
    ))}
  </dl>
);
