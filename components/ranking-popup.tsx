"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Modal } from "@/components/modal";
import type { ranking as datosRanking } from "@/lib/data";

const CLAVE = "keycapital-popup-ranking-visto";

/** Rojo de las páginas de ranking de Leaders League. */
const ROJO = "#a81f24";

/**
 * Pop up del ranking: aparece al entrar a Inicio, una vez por visita.
 * Muestra lo mismo que la página de Leaders League, pero solo la fila de KeyCapital.
 */
export function RankingPopup({
  ranking,
  accion,
  cerrar,
}: {
  ranking: typeof datosRanking;
  accion: string;
  cerrar: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const cerrarPopup = useCallback(() => setAbierto(false), []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(CLAVE)) return;
    } catch {
      // Sin acceso al almacenamiento del navegador: se muestra igual.
    }
    const espera = setTimeout(() => setAbierto(true), 500);
    return () => clearTimeout(espera);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    try {
      sessionStorage.setItem(CLAVE, "1");
    } catch {
      // Sin acceso al almacenamiento: volverá a aparecer en la próxima carga.
    }
  }, [abierto]);

  return (
    <Modal abierto={abierto} onCerrar={cerrarPopup} tituloId="popup-ranking-titulo" cerrar={cerrar} discreto>
      <div className="px-6 py-12 sm:px-10">
        <Image
          src="/leaders-league.svg"
          alt={ranking.organizacion}
          width={179}
          height={57}
          unoptimized
          className="mx-auto h-auto w-40"
        />
        <div className="mt-6 text-center text-sm text-muted">
          <p>{ranking.area}</p>
          <p className="my-0.5 text-lg font-semibold text-ink">{ranking.especialidad}</p>
          <p>
            {ranking.segmento} · {ranking.anio}
          </p>
        </div>

        <h2 id="popup-ranking-titulo" className="mt-7 rounded-full bg-[#e5e5e5] px-5 py-2.5 text-center font-semibold text-ink">
          {ranking.categoria}
        </h2>
        <div className="mt-3 border-l-2 py-3 pl-5" style={{ borderColor: ROJO }}>
          <p className="tracking-wide text-ink uppercase">{ranking.firma}</p>
          <p className="text-sm text-muted">{ranking.persona}</p>
        </div>

        <p className="mt-7 text-center text-sm">
          <a
            href={ranking.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline underline-offset-4 transition-colors hover:text-brand"
          >
            {accion}
          </a>
        </p>
      </div>
    </Modal>
  );
}
