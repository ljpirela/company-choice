"use client";

import type { IncidentAnalysisResponse } from "@/types/incidents";

interface AnalysisResultsProps {
  analysis: IncidentAnalysisResponse;
  onExport: () => void;
  isExporting: boolean;
  exportError: string | null;
}

const SCORE_LABELS: Record<number, string> = {
  1: "Very dissatisfied",
  2: "Dissatisfied",
  3: "Neutral",
  4: "Satisfied",
  5: "Very satisfied",
};

function formatPercent(count: number, total: number): string {
  if (total === 0) return "0.0%";
  return `${((count / total) * 100).toFixed(1)}%`;
}

function BreakdownCard({
  title,
  subtitle,
  data,
  total,
}: {
  title: string;
  subtitle?: string;
  data: Record<string, number>;
  total: number;
}) {
  const entries = Object.entries(data);

  return (
    <div className="rounded-xl border border-[#363a43] bg-[#2a2e35] p-5 space-y-4">
      <div>
        <h3 className="text-base font-bold text-white">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="space-y-3">
        {entries.map(([key, count]) => {
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-gray-200">
                  {key}
                </span>
                <span className="text-gray-300">
                  <strong className="text-white">{count}</strong>{" "}
                  <span className="text-gray-400">
                    ({formatPercent(count, total)})
                  </span>
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#1a1c21] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#FF6A00]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AnalysisResults({
  analysis,
  onExport,
  isExporting,
  exportError,
}: AnalysisResultsProps) {
  const triggeredInvalidRules = Object.entries(analysis.invalid_by_rule).filter(
    ([, count]) => count > 0
  );

  return (
    <div className="space-y-6">
      {/* Cabecera de resultados y botón de exportación */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#363a43] bg-[#2a2e35] p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6A00]">
            Resumen generado
          </p>
          <h2 className="text-lg font-bold text-white mt-0.5">
            Archivo: <span className="font-mono">{analysis.filename}</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={onExport}
          disabled={isExporting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF6A00] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#FF6A00]/20 transition-colors hover:bg-[#e55f00] disabled:opacity-50"
        >
          {isExporting ? "Exportando..." : "Descargar resultados (CSV)"}
        </button>
      </div>

      {exportError && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-300"
        >
          {exportError}
        </div>
      )}

      {/* Métricas generales */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#363a43] bg-[#2a2e35] p-5">
          <p className="text-xs text-gray-400">Total de registros</p>
          <p className="mt-1 text-3xl font-black text-white">
            {analysis.total}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[#2a2e35] p-5">
          <p className="text-xs text-emerald-400">Registros válidos</p>
          <p className="mt-1 text-3xl font-black text-emerald-300">
            {analysis.valid}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            {formatPercent(analysis.valid, analysis.total)} del total
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-[#2a2e35] p-5">
          <p className="text-xs text-amber-400">Registros inválidos</p>
          <p className="mt-1 text-3xl font-black text-amber-300">
            {analysis.invalid}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Excluidos del análisis principal
          </p>
        </div>

        <div className="rounded-xl border border-[#FF6A00]/40 bg-[#2a2e35] p-5">
          <p className="text-xs text-[#FF6A00]">Satisfacción media</p>
          <p className="mt-1 text-3xl font-black text-white">
            {analysis.satisfaction.average.toFixed(2)}{" "}
            <span className="text-base font-medium text-gray-400">/ 5.00</span>
          </p>
          <p className="mt-1 text-xs text-gray-400">
            {analysis.satisfaction.scored} de {analysis.satisfaction.closed}{" "}
            cerrados con puntuación
          </p>
        </div>
      </section>

      {/* Aviso de registros inválidos */}
      {analysis.invalid > 0 ? (
        <section
          aria-label="Detalle de registros inválidos"
          className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-amber-300">
              Se detectaron {analysis.invalid} registros inválidos o incompletos
            </h3>
            <span className="text-xs text-amber-200/80">
              No se incluyen en los desgloses de registros válidos
            </span>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {triggeredInvalidRules.map(([rule, count]) => (
              <li
                key={rule}
                className="flex items-center justify-between rounded-lg border border-amber-500/25 bg-[#1a1c21] px-3.5 py-2.5 text-xs"
              >
                <span className="text-gray-200">
                  {analysis.invalid_rule_labels[rule] ?? rule}
                </span>
                <span className="ml-3 rounded-full bg-amber-500/20 px-2.5 py-0.5 font-bold text-amber-300">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-sm text-emerald-300">
          Todos los registros del archivo superaron la validación sin errores.
        </section>
      )}

      {/* Desgloses por categoría, estado y país */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <BreakdownCard
          title="Por categoría"
          subtitle="Sobre registros válidos"
          data={analysis.by_category}
          total={analysis.valid}
        />
        <BreakdownCard
          title="Por estado"
          subtitle="Sobre registros válidos"
          data={analysis.by_status}
          total={analysis.valid}
        />
        <BreakdownCard
          title="Por país"
          subtitle="EE. UU. vs España (registros válidos)"
          data={analysis.by_country}
          total={analysis.valid}
        />
      </section>

      {/* Distribución del índice de satisfacción */}
      <section className="rounded-xl border border-[#363a43] bg-[#2a2e35] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">
              Índice de satisfacción (incidencias cerradas)
            </h3>
            <p className="text-xs text-gray-400">
              Distribución de puntajes del 1 al 5 en los{" "}
              {analysis.satisfaction.scored} casos cerrados evaluados.
            </p>
          </div>
          <span className="rounded-lg border border-[#FF6A00]/30 bg-[#FF6A00]/15 px-3 py-1.5 text-sm font-bold text-[#FF6A00]">
            Promedio: {analysis.satisfaction.average.toFixed(2)} / 5.00
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {[1, 2, 3, 4, 5].map((score) => {
            const count =
              analysis.satisfaction.distribution[String(score)] ?? 0;
            return (
              <div
                key={score}
                className="rounded-lg border border-[#363a43] bg-[#1a1c21] p-4 text-center space-y-1"
              >
                <p className="text-xs font-semibold text-[#FF6A00]">
                  Score {score}
                </p>
                <p className="text-2xl font-black text-white">{count}</p>
                <p className="text-xs text-gray-400">{SCORE_LABELS[score]}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}