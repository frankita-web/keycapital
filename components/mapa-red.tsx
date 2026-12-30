"use client";

import { Fragment, useState, type PointerEvent, type ReactNode } from "react";

export type PuntoRed = {
  tipo: "aliado" | "comprador";
  nombre: string;
  operaciones: string[];
  x: number;
  y: number;
  /** Línea desde Santiago (atributo d de un <path>). */
  arco: string;
};

const COLOR = {
  aliado: { linea: "stroke-brand-light/70", punto: "fill-brand-light", muestra: "bg-brand-light" },
  comprador: { linea: "stroke-bronce", punto: "fill-bronce", muestra: "bg-bronce" },
} as const;

/**
 * Mapa de la red: al pasar el mouse, tocar un punto o elegir un país de la lista,
 * se destaca su línea y se muestra su nombre y, si las hay, las operaciones cerradas.
 */
export function MapaRed({
  puntos,
  origen,
  ancho,
  alto,
  textos: t,
  fondo,
  children,
}: {
  puntos: PuntoRed[];
  origen: { x: number; y: number };
  ancho: number;
  alto: number;
  textos: Record<"mapa" | "aliados" | "compradores" | "aliado" | "comprador" | "ayuda" | "y", string>;
  fondo: ReactNode;
  children: ReactNode;
}) {
  // El mouse manda mientras está encima; al salir, queda el país elegido con un clic o toque.
  const [encima, setEncima] = useState<string | null>(null);
  const [elegido, setElegido] = useState<string | null>(null);
  const activo = puntos.find((p) => p.nombre === (encima ?? elegido)) ?? null;

  const eventos = (nombre: string) => ({
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType === "mouse") setEncima(nombre);
    },
    onPointerLeave: () => setEncima(null),
    onClick: () => setElegido((actual) => (actual === nombre ? null : nombre)),
  });

  const lista = (tipo: PuntoRed["tipo"]) => {
    const grupo = puntos.filter((p) => p.tipo === tipo);
    return grupo.map((p, i) => (
      <Fragment key={p.nombre}>
        {i > 0 && (i === grupo.length - 1 ? ` ${t.y} ` : ", ")}
        <button
          type="button"
          aria-pressed={elegido === p.nombre}
          className={`cursor-pointer py-0.5 underline decoration-dotted underline-offset-4 transition-colors hover:text-white ${
            activo === p ? "text-white decoration-white" : "decoration-white/30"
          }`}
          {...eventos(p.nombre)}
        >
          {p.nombre}
        </button>
        {i === grupo.length - 1 && "."}
      </Fragment>
    ));
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-12 lg:items-center lg:px-10 lg:py-24">
      <div className="lg:col-span-4">
        {children}
        <div className="mt-8 space-y-4 text-sm">
          {(["aliado", "comprador"] as const).map((tipo) => (
            <div key={tipo} className="flex gap-3">
              <span className={`mt-2 size-2 shrink-0 rounded-full ${COLOR[tipo].muestra}`} aria-hidden="true" />
              <p className="leading-relaxed text-white/80">
                <span className="font-semibold text-white">{tipo === "aliado" ? t.aliados : t.compradores}</span>{" "}
                {lista(tipo)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="relative">
          <svg viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label={t.mapa} className="h-auto w-full">
            {fondo}
            {puntos.map((p) => (
              <path
                key={p.nombre}
                d={p.arco}
                pathLength={1}
                strokeWidth={activo === p ? 0.4 : 0.2}
                className={`trazo fill-none transition-opacity duration-300 ${COLOR[p.tipo].linea} ${
                  activo && activo !== p ? "opacity-20" : ""
                }`}
              />
            ))}
            {activo && (
              <path
                key={`viaje-${activo.nombre}`}
                d={activo.arco}
                pathLength={1}
                strokeWidth={0.5}
                className="viaje fill-none stroke-white"
              />
            )}
            {puntos.map((p) => (
              <circle
                key={p.nombre}
                cx={p.x}
                cy={p.y}
                r={activo === p ? 1.1 : 0.6}
                className={`transition-all duration-300 ${COLOR[p.tipo].punto} ${activo && activo !== p ? "opacity-30" : ""}`}
              />
            ))}
            <circle cx={origen.x} cy={origen.y} r={1.6} className="fill-white/15" />
            <circle cx={origen.x} cy={origen.y} r={0.8} className="fill-white" />
            {/* Zonas invisibles, más grandes que los puntos, para que sea fácil acertarles */}
            {puntos.map((p) => (
              <circle
                key={p.nombre}
                cx={p.x}
                cy={p.y}
                r={1.7}
                className="cursor-pointer fill-transparent"
                {...eventos(p.nombre)}
              />
            ))}
          </svg>
          {activo && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-[170%] rounded-full bg-white px-3 py-1 text-xs font-medium whitespace-nowrap text-ink shadow-lg"
              style={{ left: `${(activo.x / ancho) * 100}%`, top: `${(activo.y / alto) * 100}%` }}
            >
              {activo.nombre}
            </span>
          )}
        </div>
        {/* Alto fijo: la página no salta al cambiar de país */}
        <div aria-live="polite" className="mt-4 min-h-20 text-center text-sm leading-relaxed text-white/60">
          {activo ? (
            <>
              <p className="text-white">
                <span className="font-semibold">{activo.nombre}</span> · {t[activo.tipo]}
              </p>
              {activo.operaciones.map((o) => (
                <p key={o}>{o}</p>
              ))}
            </>
          ) : (
            <p>{t.ayuda}</p>
          )}
        </div>
      </div>
    </div>
  );
}
