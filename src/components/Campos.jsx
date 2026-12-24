import { MAX_TEXTO } from "@/lib/encuestas";
import { Cara } from "./Iconos";
import s from "./encuesta.module.css";

export default function Campo({ item, ...props }) {
  if (item.tipo === "escala") return <Escala {...item} {...props} />;
  if (item.tipo === "texto") return <Texto {...item} {...props} />;
  return <Opciones {...item} {...props} />;
}

// Una fila de valores. En pantallas chicas los nombres van a los costados.
function Escala({ id, numero, texto, escala, valor, onChange }) {
  const elegida = escala.find((e) => e.valor === valor);
  const numeros = escala.filter((e) => e.corto !== "N/C");
  const conCaras = numeros.length === 5;
  return (
    <fieldset className={s.pregunta}>
      <legend className={numero ? undefined : s.sinNumero}>
        {numero && <span className={s.numero}>{numero}</span>}
        {texto}
      </legend>
      <div className={s.opciones} data-cantidad={escala.length}>
        {escala.map((e) => (
          <label key={e.valor}>
            <input type="radio" name={id} value={e.valor} checked={valor === e.valor} onChange={() => onChange(id, e.valor)} />
            {conCaras && e.valor > 0 && <Cara valor={e.valor} />}
            <span className={s.valor}>{e.corto}</span>
            {e.nombre && <span className={s.nombre}>{e.nombre}</span>}
          </label>
        ))}
      </div>
      <p className={s.extremos} aria-hidden="true">
        {elegida?.nombre ? <strong>{elegida.nombre}</strong> : <><span>{numeros[0].nombre}</span><span>{numeros.at(-1).nombre}</span></>}
      </p>
    </fieldset>
  );
}

function Opciones({ id, tipo, texto, opciones, valor, onChange, error }) {
  const varias = tipo === "varias";
  const elegidas = [valor ?? []].flat();
  const cambiar = (o) => {
    if (!varias) return onChange(id, o);
    const nuevas = elegidas.includes(o) ? elegidas.filter((x) => x !== o) : [...elegidas, o];
    onChange(id, nuevas.length ? nuevas : undefined);
  };
  return (
    <fieldset
      className={s.pregunta}
      role={varias ? undefined : "radiogroup"}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <legend className={s.sinNumero}>{texto}</legend>
      <div className={s.lista}>
        {opciones.map((o) => (
          <label key={o}>
            <input type={varias ? "checkbox" : "radio"} name={id} value={o} checked={elegidas.includes(o)} onChange={() => cambiar(o)} />
            {o}
          </label>
        ))}
      </div>
      {error && <p id={`${id}-error`} className={s.error} role="alert">{error}</p>}
    </fieldset>
  );
}

function Texto({ id, texto, valor, onChange }) {
  return (
    <div className={s.abierta}>
      <label htmlFor={id}>{texto}</label>
      <textarea
        id={id}
        rows={4}
        maxLength={MAX_TEXTO}
        autoComplete="off"
        aria-describedby="nota-abiertas"
        value={valor ?? ""}
        onChange={(e) => onChange(id, e.target.value)}
      />
    </div>
  );
}
