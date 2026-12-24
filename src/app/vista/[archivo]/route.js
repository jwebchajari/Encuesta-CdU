import { tarjeta } from "@/lib/tarjeta";
import { VISTAS } from "@/lib/vistas";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => VISTAS.map(({ archivo }) => ({ archivo }));

export async function GET(_, { params }) {
  const { archivo } = await params;
  const { cartel, bajada } = VISTAS.find((v) => v.archivo === archivo);
  return tarjeta(cartel, bajada);
}
