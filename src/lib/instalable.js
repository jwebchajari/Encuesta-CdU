// Tres apps instalables, una por público: cada persona abre directo lo suyo.
// `corto` va debajo del ícono: más de 12 letras se cortan. No cambiar `id`: el celular la tomaría como otra app.
export const APPS = {
  empleados: { corto: "Encuesta CdU", nombre: "Encuestas para el personal | Clínica de la Unión" },
  pacientes: { corto: "Pacientes", nombre: "Encuestas para pacientes | Clínica de la Unión" },
  panel: { corto: "Panel CdU", nombre: "Panel de resultados | Clínica de la Unión" },
};

export const manifiesto = (seccion) => ({
  id: `/${seccion}`,
  start_url: `/${seccion}`,
  scope: `/${seccion}`,
  name: APPS[seccion].nombre,
  short_name: APPS[seccion].corto,
  lang: "es-AR",
  display: "standalone",
  background_color: "#ffffff",
  theme_color: "#ffffff",
  icons: [
    { src: "/iconos/192.png", sizes: "192x192", type: "image/png" },
    { src: "/iconos/512.png", sizes: "512x512", type: "image/png" },
    { src: "/iconos/512-recortable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});

export const metadatosApp = (seccion) => ({
  manifest: `/app/${seccion}`,
  appleWebApp: { capable: true, title: APPS[seccion].corto, statusBarStyle: "default" },
});
