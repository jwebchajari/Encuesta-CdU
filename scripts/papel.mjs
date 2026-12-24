// Genera los PDF de los formularios en blanco en public/papel. Necesita `npm run build` antes y Chrome instalado.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import puppeteer from "puppeteer-core";
import { ROOT, firmarSesion } from "../src/lib/firma.js";
import { HOJAS, huella } from "../src/lib/huella.js";

const raiz = new URL("../", import.meta.url);
const puerto = process.env.PUERTO ?? "3177";
const base = `http://localhost:${puerto}`;
const clave = randomBytes(24).toString("hex"); // solo para este servidor temporal
const servidor = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", puerto], {
  cwd: raiz, stdio: "ignore", env: { ...process.env, ROOT_USUARIO: "papel", ROOT_CLAVE: clave, FIREBASE_SERVICE_ACCOUNT: "" },
});
let navegador;
try {
  for (let i = 0; ; i++) {
    if (servidor.exitCode !== null) throw new Error("El servidor no arrancó. ¿Corriste npm run build? ¿El puerto está ocupado?");
    if (await fetch(`${base}/panel`).then((r) => r.ok, () => false)) break;
    if (i > 60) throw new Error("El servidor no respondió");
    await new Promise((r) => setTimeout(r, 500));
  }
  navegador = await puppeteer.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  const vence = Math.floor(Date.now() / 1000) + 600;
  await navegador.setCookie({ name: "panel", value: firmarSesion({ id: ROOT, vence }, { ROOT_CLAVE: clave, FIREBASE_SERVICE_ACCOUNT: "" }), domain: "localhost", path: "/panel", httpOnly: true });
  mkdirSync(new URL("public/papel/", raiz), { recursive: true });
  const pagina = await navegador.newPage();
  for (const { encuesta, sector, archivo } of HOJAS) {
    await pagina.goto(`${base}/panel/${encuesta.publico}/${encuesta.slug}/formulario${sector ? `?sector=${encodeURIComponent(sector)}` : ""}`, { waitUntil: "networkidle0" });
    const titulo = await pagina.$eval("article h1", (h) => h.textContent);
    if (titulo !== encuesta.titulo) throw new Error(`Se esperaba "${encuesta.titulo}" y salió "${titulo}"`);
    // El título de la pestaña queda en las propiedades del PDF.
    await pagina.evaluate((t) => { document.title = t; }, titulo);
    writeFileSync(new URL(`public${archivo}`, raiz), await pagina.pdf({ preferCSSPageSize: true, printBackground: true }));
    console.log(archivo);
  }
  writeFileSync(new URL("public/papel/huella.txt", raiz), huella(raiz));
} finally {
  await navegador?.close();
  servidor.kill();
}
