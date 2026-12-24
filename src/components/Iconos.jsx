const TRAZOS = {
  copiar: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4V6a2 2 0 0 1 2-2h9v1" /></>,
  listo: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  compartir: <><path d="M12 15V4m0 0L8 8m4-4 4 4" /><path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></>,
  descargar: <><path d="M12 4v11m0 0-4-4m4 4 4-4" /><path d="M5 19.5h14" /></>,
  imprimir: <><path d="M7 9V4h10v5M7 17H5a1.5 1.5 0 0 1-1.5-1.5V11A2 2 0 0 1 5.500 9h13a2 2 0 0 1 2 2v4.500A1.500 1.500 0 0 1 19 17h-2" /><path d="M7 14h10v6H7z" /></>,
  qr: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2.500v2.500M20 14v2m-6 4h2m2-1h2v1" /></>,
  celular: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>,
  persona: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6" /></>,
  flecha: <path d="m9 5 7 7-7 7" />,
};

export default function Icono({ nombre, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
      {TRAZOS[nombre]}
    </svg>
  );
}

// La boca acompaña el valor, de 1 (muy mal) a 5 (muy bien).
const BOCAS = { 1: "M7.500 18c.8-4.400 8.200-4.400 9 0z", 2: "M8.500 16.500c1.200-1.200 5.800-1.200 7 0", 3: "M8.500 15.800h7", 4: "M8.500 15c1.200 1.400 5.800 1.400 7 0", 5: "M7.500 14c.8 4.400 8.200 4.400 9 0z" };
export const Cara = ({ valor }) => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9.500" />
    <path d="M9 10v.3M15 10v.3" strokeWidth="2.200" />
    <path d={BOCAS[valor]} fill={valor === 1 || valor === 5 ? "currentColor" : "none"} />
    {valor === 1 && <path d="m7.200 6.800 2.800 1.300M16.800 6.800 14 8.100" />}
  </svg>
);
