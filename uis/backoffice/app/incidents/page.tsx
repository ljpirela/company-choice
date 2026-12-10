"use client";

import { useState } from "react";
import AnalysisResults from "@/components/AnalysisResults";
import CsvUploader from "@/components/CsvUploader";
import { analyzeIncidentsCsv, exportResultsCsv } from "@/services/api";
import type { IncidentAnalysisResponse } from "@/types/incidents";

export default function IncidentsPage() {
  const [analysis, setAnalysis] = useState<IncidentAnalysisResponse | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  async function handleFileSelect(file: File) {
    setError(null);
    setExportError(null);
    setIsLoading(true);

    try {
      const data = await analyzeIncidentsCsv(file);
      setAnalysis(data);
    } catch (err) {
      setAnalysis(null);
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al analizar el archivo."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleExport() {
    setExportError(null);
    setIsExporting(true);

    try {
      const blob = await exportResultsCsv();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "results.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : "No se pudo descargar el archivo CSV."
      );
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6A00]">
          TrackFlow · Atención Postventa (CX)
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Analizador de Incidencias
        </h1>
        <p className="text-sm text-gray-400">
          Sube el reporte exportado del helpdesk para validar la calidad de los
          datos y revisar métricas sin tocar la terminal.
        </p>
      </section>

      <CsvUploader onFileSelect={handleFileSelect} isLoading={isLoading} />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-300"
        >
          <p className="font-semibold">No se pudo procesar el archivo</p>
          <p className="mt-1 text-red-200/80">{error}</p>
        </div>
      )}

      {analysis && (
        <AnalysisResults
          analysis={analysis}
          onExport={handleExport}
          isExporting={isExporting}
          exportError={exportError}
        />
      )}
    </div>
  );
}