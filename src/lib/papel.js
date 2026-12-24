// Archivos PDF de los formularios en blanco. Los genera `npm run papel` en public/papel.
const sinTildes = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const papelDe = (encuesta, sector) => `/papel/${encuesta.slug}${encuesta.sectores ? `-${sinTildes(sector)}` : ""}.pdf`;
export const nombrePapel = (encuesta, sector) => `Encuesta ${encuesta.nombre}${encuesta.sectores ? ` - ${sector}` : ""}.pdf`;
