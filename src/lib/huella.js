// Huella de lo que sale impreso. Si cambia y no se corrió `npm run papel`, los PDF quedaron viejos y el test avisa.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { ENCUESTAS } from "./encuestas.js";
import { papelDe } from "./papel.js";

export const HOJAS = ENCUESTAS.flatMap((e) => (e.sectores ?? [undefined]).map((sector) => ({ encuesta: e, sector, archivo: papelDe(e, sector) })));

export function huella(raiz) {
  const h = createHash("sha256").update(JSON.stringify(HOJAS.map(({ encuesta, sector }) => [encuesta.titulo, encuesta.pasos(sector)])));
  for (const f of ["src/components/Hoja.jsx", "src/components/hoja.module.css"]) h.update(readFileSync(new URL(f, raiz), "utf8").replace(/\r\n/g, "\n"));
  return h.digest("hex");
}
