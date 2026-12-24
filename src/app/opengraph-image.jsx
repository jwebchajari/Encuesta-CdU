import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Encuestas anónimas de la Clínica de la Unión";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Imagen() {
  const logo = `data:image/png;base64,${await readFile(join(process.cwd(), "public/logo.png"), "base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", background: "#f3f7f4", color: "#16261b" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={230} height={230} alt="" />
        <div style={{ fontSize: 72, marginTop: 32, display: "flex" }}>Clínica de la Unión</div>
        <div style={{ fontSize: 42, marginTop: 12, color: "#2f6b3a", display: "flex" }}>Encuestas anónimas</div>
      </div>
    ),
    size,
  );
}
