// Lo que muestra WhatsApp al compartir cada página: título, texto, dirección e imagen.
import { ENCUESTAS, PUBLICOS } from "./encuestas.js";

const vista = (ruta, titulo, descripcion, cartel, bajada) => ({ ruta, titulo, descripcion, cartel, bajada, archivo: `${ruta.slice(1).replace("/", "-")}.png` });

export const VISTAS = [
  vista("/panel", "Panel de resultados", "Resultados de las encuestas. Se entra con usuario y contraseña.", "Panel de resultados", "Se entra con usuario y contraseña"),
  ...Object.entries(PUBLICOS).map(([publico, { titulo, ayuda }]) =>
    vista(`/${publico}`, titulo, `${ayuda} Es anónima: no pedimos nombre ni documento.`, titulo, "Son anónimas")),
  ...ENCUESTAS.map(({ publico, slug, titulo, nombre, sectores }) =>
    vista(`/${publico}/${slug}`, titulo,
      `Es totalmente anónima: no pedimos ${publico === "pacientes" ? "nombre, documento ni habitación" : "nombre, legajo, matrícula ni turno"}.`,
      nombre, sectores ? "Anónima, para todos los sectores" : "Encuesta de satisfacción anónima")),
];

export function metadatosVista(ruta) {
  const { titulo, descripcion, archivo } = VISTAS.find((v) => v.ruta === ruta);
  const images = [{ url: `/vista/${archivo}`, width: 1200, height: 630, type: "image/png", alt: `${titulo}. Clínica de la Unión` }];
  return {
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: { title: titulo, description: descripcion, url: ruta, siteName: "Clínica de la Unión", type: "website", locale: "es_AR", images },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion, images },
  };
}
