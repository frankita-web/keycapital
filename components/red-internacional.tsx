import DottedMap from "dotted-map";
import { MapaRed, type PuntoRed } from "@/components/mapa-red";
import { Eyebrow } from "@/components/page-hero";
import { textos, type Idioma } from "@/lib/i18n";

const SANTIAGO = { lat: -33.45, lng: -70.67 };

type Lugar = {
  lat: number;
  lng: number;
  nombre: Record<Idioma, string>;
  /** Operaciones cerradas con compradores de ese país (las mismas de lib/data.ts). */
  operaciones?: string[];
};

/** Bancos de inversión aliados (texto "Red" del documento de recomendaciones). */
const ALIADOS: Lugar[] = [
  { lat: -12.05, lng: -77.04, nombre: { es: "Perú", en: "Peru" } }, // Lima
  { lat: 4.71, lng: -74.07, nombre: { es: "Colombia", en: "Colombia" } }, // Bogotá
  { lat: -34.6, lng: -58.38, nombre: { es: "Argentina", en: "Argentina" } }, // Buenos Aires
  { lat: -23.55, lng: -46.63, nombre: { es: "Brasil", en: "Brazil" } }, // São Paulo
  { lat: 19.43, lng: -99.13, nombre: { es: "México", en: "Mexico" } }, // Ciudad de México
  { lat: 8.98, lng: -79.52, nombre: { es: "Centroamérica", en: "Central America" } }, // Panamá
  { lat: 40.71, lng: -74.0, nombre: { es: "Estados Unidos", en: "United States" } }, // Nueva York
  { lat: 40.42, lng: -3.7, nombre: { es: "Europa", en: "Europe" } }, // Madrid
  { lat: 31.23, lng: 121.47, nombre: { es: "Asia", en: "Asia" } }, // Shanghái
];

/** Países de compradores en operaciones cerradas. */
const COMPRADORES: Lugar[] = [
  {
    lat: 48.86,
    lng: 2.35,
    nombre: { es: "Francia", en: "France" },
    operaciones: ["FISA → GL Events (2018)", "La Vaquita → Parmalat (Lactalis, 2017)"],
  },
  {
    lat: 47.05,
    lng: 8.31,
    nombre: { es: "Suiza", en: "Switzerland" },
    operaciones: ["Quillayes + Surlat (Emmi, 2020)"],
  },
  {
    lat: 45.5,
    lng: -73.57,
    nombre: { es: "Canadá", en: "Canada" },
    operaciones: ["Bio Energía Los Pinos → EBI (2024)"],
  },
];

// La grilla del mapa se calcula una sola vez, al armar la página.
const mapa = new DottedMap({ height: 60, grid: "diagonal" });
const puntos = mapa.getPoints();
const { width: ancho, height: alto } = mapa.image;
function pin(c: { lat: number; lng: number }) {
  const p = mapa.getPin(c);
  if (!p) throw new Error(`Coordenada fuera del mapa: ${c.lat}, ${c.lng}`);
  return p;
}
const origen = pin(SANTIAGO);

function arco(destino: { x: number; y: number }) {
  const dx = destino.x - origen.x;
  const dy = destino.y - origen.y;
  const largo = Math.hypot(dx, dy);
  // Punto de control hacia arriba de la línea recta, más alto cuanto más lejos.
  const cx = origen.x + dx / 2 + (dy / largo) * largo * 0.25;
  const cy = origen.y + dy / 2 - Math.abs(dx / largo) * largo * 0.25;
  return `M${origen.x} ${origen.y} Q${cx} ${cy} ${destino.x} ${destino.y}`;
}

const redondear = (n: number) => Math.round(n * 100) / 100;

const puntosDe = (lugares: Lugar[], tipo: PuntoRed["tipo"], idioma: Idioma): PuntoRed[] =>
  lugares.map((l) => {
    const p = pin(l);
    return {
      tipo,
      nombre: l.nombre[idioma],
      operaciones: l.operaciones ?? [],
      x: redondear(p.x),
      y: redondear(p.y),
      arco: arco(p),
    };
  });

/** El mapa se calcula acá, en el servidor; `MapaRed` solo recibe los puntos y maneja la interacción. */
export function RedInternacional({ idioma }: { idioma: Idioma }) {
  const t = textos[idioma].inicio;

  return (
    <section className="bg-ink text-white">
      <MapaRed
        puntos={[...puntosDe(ALIADOS, "aliado", idioma), ...puntosDe(COMPRADORES, "comprador", idioma)]}
        origen={{ x: origen.x, y: origen.y }}
        ancho={ancho}
        alto={alto}
        textos={{
          mapa: t.redEyebrow,
          aliados: t.redAliados,
          compradores: t.redCompradores,
          aliado: t.redAliado,
          comprador: t.redComprador,
          ayuda: t.redAyuda,
          y: t.y,
        }}
        fondo={puntos.map((p) => (
          <circle key={`${p.x}-${p.y}`} cx={p.x} cy={p.y} r={0.24} className="fill-white/15" />
        ))}
      >
        <Eyebrow light>{t.redEyebrow}</Eyebrow>
        <h2 className="mt-4 font-display text-4xl leading-[1.1] text-balance md:text-5xl">{t.redTitulo}</h2>
        <p className="mt-6 leading-relaxed text-pretty text-white/70">{t.redTexto}</p>
      </MapaRed>
    </section>
  );
}
