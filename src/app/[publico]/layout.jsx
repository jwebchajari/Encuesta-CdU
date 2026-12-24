import { metadatosApp } from "@/lib/instalable";

export async function generateMetadata({ params }) {
  return metadatosApp((await params).publico);
}

export default function Layout({ children }) {
  return children;
}
