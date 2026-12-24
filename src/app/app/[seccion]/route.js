import { APPS, manifiesto } from "@/lib/instalable";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(APPS).map((seccion) => ({ seccion }));

export async function GET(_, { params }) {
  return Response.json(manifiesto((await params).seccion), { headers: { "Content-Type": "application/manifest+json" } });
}
