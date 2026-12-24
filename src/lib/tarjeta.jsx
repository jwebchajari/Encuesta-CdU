// Imagen que muestra WhatsApp al compartir un link. Todo centrado: algunas vistas previas la recortan en cuadrado.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const TAMANO = { width: 1200, height: 630 };

export async function tarjeta(titulo, bajada) {
  const logo = `data:image/png;base64,${await readFile(join(process.cwd(), "public/logo.png"), "base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", background: "#f3f7f4", color: "#16261b", padding: "0 60px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={190} height={190} alt="" />
        <div style={{ fontSize: 38, marginTop: 20, color: "#4a5a4f", display: "flex" }}>Clínica de la Unión</div>
        <div style={{ fontSize: titulo.length > 18 ? 76 : 96, lineHeight: 1.1, marginTop: 16, display: "flex" }}>{titulo}</div>
        <div style={{ fontSize: 42, marginTop: 20, color: "#2f6b3a", display: "flex" }}>{bajada}</div>
      </div>
    ),
    TAMANO,
  );
}
