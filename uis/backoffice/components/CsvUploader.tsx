"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";

interface CsvUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export default function CsvUploader({
  onFileSelect,
  isLoading,
}: CsvUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    // Permite volver a seleccionar el mismo archivo si hace falta
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!isLoading) setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (isLoading) return;

    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
        isDragging
          ? "border-[#FF6A00] bg-[#FF6A00]/10"
          : "border-[#363a43] bg-[#2a2e35] hover:border-[#FF6A00]/60"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileChange}
        disabled={isLoading}
        className="hidden"
        aria-label="Seleccionar archivo CSV de incidencias"
      />

      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF6A00]/15 text-[#FF6A00]">
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12m0-12l-4 4m4-4l4 4"
          />
        </svg>
      </div>

      <h2 className="text-base font-bold text-white">
        {isLoading
          ? "Analizando archivo CSV..."
          : "Arrastra tu archivo CSV de incidencias aquí"}
      </h2>
      <p className="mt-1 text-xs text-gray-400">
        Procesamiento 100% interno en TrackFlow Tech · Los correos de clientes
        nunca se muestran ni se exportan.
      </p>

      <div className="mt-5">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#FF6A00] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#FF6A00]/20 transition-colors hover:bg-[#e55f00] disabled:opacity-50"
        >
          {isLoading ? "Procesando..." : "Seleccionar archivo CSV"}
        </button>
      </div>
    </div>
  );
}