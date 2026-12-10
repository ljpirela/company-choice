import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6A00]">
          TrackFlow Tech · Los Ángeles &amp; Zaragoza
        </p>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Backoffice Interno de Operaciones
        </h1>
        <p className="text-sm text-gray-400 max-w-2xl">
          Herramientas internas para el equipo de operaciones y experiencia del
          cliente. Selecciona un módulo desde el menú superior o accede
          directamente abajo.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Disponible · CX Postventa
            </span>
            <h2 className="text-xl font-bold text-white">
              Analizador de Incidencias
            </h2>
            <p className="text-sm text-gray-400">
              Carga archivos CSV de incidentes internamente sin exponer datos
              sensibles, valida registros corruptos, revisa métricas por
              categoría, estado, país y satisfacción, y descarga el reporte.
            </p>
          </div>

          <div>
            <Link
              href="/incidents"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold bg-[#FF6A00] hover:bg-[#e55f00] text-white shadow-lg shadow-[#FF6A00]/20 transition-colors"
            >
              Abrir analizador →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}