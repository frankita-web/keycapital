import type { CSSProperties } from "react";
import type { ServicioId } from "@/lib/data";

type Bloque = {
  /** grid-area: fila inicio / columna inicio / fila fin / columna fin */
  area: string;
  /** Dirección del degradado, en grados (180 = de arriba hacia abajo). */
  angulo: number;
  /** Colores del degradado, del primero al último. */
  colores: string[];
  /** Esquina redondeada, como el bloque azul de la "K" del logo. */
  redondeado?: boolean;
};

const tinta = "var(--color-ink)";
const tinta2 = "var(--color-ink-2)";
const azul = "var(--color-brand)";
const celeste = "var(--color-brand-light)";
const arena = "var(--color-paper)";
const bronce = "var(--color-bronce)";

/**
 * Composiciones de bloques en los colores de la marca, una por servicio.
 * `columnas2` y `filas2` son las proporciones al pasar el mouse: los bloques se reacomodan (ver .arte en globals.css).
 * Primera versión hecha en código: se pueden reemplazar por imágenes diseñadas en Illustrator.
 */
const COMPOSICIONES: Record<ServicioId, { columnas: string; filas: string; columnas2: string; filas2: string; bloques: Bloque[] }> = {
  venta: {
    columnas: "3fr 2fr",
    filas: "1fr 1fr",
    columnas2: "2fr 3fr",
    filas2: "3fr 2fr",
    bloques: [
      { area: "1 / 1 / 3 / 2", angulo: 180, colores: [tinta, azul] },
      { area: "1 / 2 / 2 / 3", angulo: 135, colores: [celeste, azul], redondeado: true },
      { area: "2 / 2 / 3 / 3", angulo: 135, colores: [arena, bronce] },
    ],
  },
  adquisiciones: {
    columnas: "1fr 1fr",
    filas: "2fr 3fr",
    columnas2: "2fr 1fr",
    filas2: "3fr 2fr",
    bloques: [
      { area: "1 / 1 / 2 / 3", angulo: 90, colores: [tinta2, azul] },
      { area: "2 / 1 / 3 / 2", angulo: 160, colores: [arena, celeste], redondeado: true },
      { area: "2 / 2 / 3 / 3", angulo: 200, colores: [tinta2, tinta] },
    ],
  },
  financiamiento: {
    columnas: "1fr 2fr 1fr",
    filas: "1fr",
    columnas2: "1fr 1fr 2fr",
    filas2: "1fr",
    bloques: [
      { area: "1 / 1 / 2 / 2", angulo: 180, colores: [celeste, azul] },
      { area: "1 / 2 / 2 / 3", angulo: 0, colores: [tinta, tinta2, azul], redondeado: true },
      { area: "1 / 3 / 2 / 4", angulo: 180, colores: [bronce, arena] },
    ],
  },
  valoraciones: {
    columnas: "2fr 1fr",
    filas: "2fr 1fr",
    columnas2: "1fr 1fr",
    filas2: "1fr 1fr",
    bloques: [
      { area: "1 / 1 / 2 / 2", angulo: 135, colores: [tinta, azul], redondeado: true },
      { area: "1 / 2 / 3 / 3", angulo: 180, colores: [bronce, arena] },
      { area: "2 / 1 / 3 / 2", angulo: 90, colores: [celeste, arena] },
    ],
  },
};

/**
 * Degradado de ida y vuelta (A → B → A) en una capa del doble de tamaño que el bloque.
 * Se ve solo una mitad; al deslizar la capa, los colores fluyen (ver .degradado en globals.css).
 */
function degradado({ angulo, colores }: Bloque): CSSProperties {
  const rad = (angulo * Math.PI) / 180;
  const x = Math.round(Math.sin(rad) * 100) / 100;
  const y = Math.round(-Math.cos(rad) * 100) / 100;
  // La capa parte del lado donde nace el degradado y avanza hacia el lado contrario.
  const tramo = (eje: number) => (eje === 0 ? ["0%", "0%"] : eje > 0 ? ["0%", "-50%"] : ["-50%", "0%"]);
  const [x1, x2] = tramo(x);
  const [y1, y2] = tramo(y);
  return {
    width: x === 0 ? "100%" : "200%",
    height: y === 0 ? "100%" : "200%",
    background: `linear-gradient(${angulo}deg, ${[...colores, ...colores.slice(0, -1).reverse()].join(", ")})`,
    "--desde": `${x1} ${y1}`,
    "--hasta": `${x2} ${y2}`,
  } as CSSProperties;
}

export function ArteBloques({ id, className = "" }: { id: ServicioId; className?: string }) {
  const c = COMPOSICIONES[id];
  return (
    <div
      aria-hidden="true"
      className={`arte grid ${className}`}
      style={
        {
          "--columnas": c.columnas,
          "--filas": c.filas,
          "--columnas-2": c.columnas2,
          "--filas-2": c.filas2,
        } as CSSProperties
      }
    >
      {c.bloques.map((b, i) => (
        <div
          key={b.area}
          className="overflow-hidden"
          style={{ gridArea: b.area, borderTopLeftRadius: b.redondeado ? "2.5rem" : undefined }}
        >
          {/* Cada bloque lleva su propio ritmo, para que no se muevan todos a la vez */}
          <div className="degradado" style={{ ...degradado(b), animationDuration: `${7 + i * 2}s` }} />
        </div>
      ))}
    </div>
  );
}
