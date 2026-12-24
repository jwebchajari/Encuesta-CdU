// Los robots pueden leer las páginas para armar la vista previa; los buscadores no las muestran por el `noindex` del layout.
export default function robots() {
  return { rules: { userAgent: "*", allow: "/" } };
}
