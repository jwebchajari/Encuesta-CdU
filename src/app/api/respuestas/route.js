import { guardarRespuesta } from "@/lib/base";
import { validarEnvio } from "@/lib/encuestas";

const MAX_CUERPO = 40_000;

export async function POST(request) {
  const origen = request.headers.get("sec-fetch-site");
  if (origen && origen !== "same-origin") return Response.json({ error: "origen" }, { status: 403 });
  if (Number(request.headers.get("content-length")) > MAX_CUERPO) return Response.json({ error: "tamano" }, { status: 413 });

  const envio = validarEnvio(await request.json().catch(() => null));
  if (!envio) return Response.json({ error: "datos" }, { status: 400 });

  try {
    await guardarRespuesta(envio);
  } catch (e) {
    // Solo el motivo: nunca el contenido de la respuesta.
    console.error("No se guardó una respuesta:", e.message);
    return Response.json({ error: "base" }, { status: 503 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
