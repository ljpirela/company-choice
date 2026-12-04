"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getCandidates } from "@/services/api";
import {
  STAGE_LABELS,
  STAGE_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  type CandidateRecord,
} from "@/types/candidate";
import { StageBadge, StatusBadge } from "@/components/StatusBadge";
import CandidateFormModal from "@/components/CandidateFormModal";

export default function CandidatesDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const statusFilter = searchParams.get("status") ?? "";
  const stageFilter = searchParams.get("stage") ?? "";
  const searchParam = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(searchParam);
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Sincronizar el campo de búsqueda con los query params (debounce 300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() === searchParam) return;
      const params = new URLSearchParams(searchParams.toString());
      if (searchInput.trim() !== "") {
        params.set("search", searchInput.trim());
      } else {
        params.delete("search");
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, searchParam, searchParams, pathname, router]);

  // Obtener candidaturas desde la API cada vez que cambian los filtros
  useEffect(() => {
    let isActive = true;

    async function loadCandidates() {
      try {
        setIsLoading(true);
        setErrorMessage(null);
        const response = await getCandidates({
          status: statusFilter || undefined,
          stage: stageFilter || undefined,
          search: searchParam || undefined,
          page: 1,
          limit: 200,
        });

        if (!isActive) return;
        setCandidates(response.data);
        setTotalCount(response.total);
      } catch (error) {
        if (!isActive) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Error al cargar las candidaturas desde el servidor."
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadCandidates();

    return () => {
      isActive = false;
    };
  }, [statusFilter, stageFilter, searchParam, refreshCounter]);

  function updateQueryParam(key: "status" | "stage", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function handleClearFilters() {
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  }

  function handleCandidateCreated(newCandidate: CandidateRecord) {
    setIsCreateModalOpen(false);
    setSuccessMessage(
      `Candidatura de "${newCandidate.full_name}" registrada correctamente.`
    );
    // Refrescamos el listado sin recargar la página
    setRefreshCounter((prev) => prev + 1);
  }

  const hasActiveFilters = Boolean(statusFilter || stageFilter || searchParam);

  return (
    <div className="space-y-6">
      {/* Encabezado del proceso */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6A00] mb-1">
            TrackFlow · Proceso de selección activo
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Pipeline de Candidaturas — Asistente de Dirección
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Sede Zaragoza · Gestión centralizada de candidatos para el equipo de
            Operaciones y Personas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccessMessage(null);
            setIsCreateModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-[#FF6A00] hover:bg-[#e55f00] text-white font-bold text-sm px-5 py-2.5 rounded-lg shadow-lg shadow-[#FF6A00]/20 transition-colors shrink-0"
        >
          <span>+</span>
          <span>Nueva candidatura</span>
        </button>
      </section>

      {/* Feedback de éxito tras crear un candidato */}
      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 p-4 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-sm"
        >
          <span>✓ {successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-300 hover:text-white font-bold"
            aria-label="Cerrar notificación"
          >
            &times;
          </button>
        </div>
      )}

      {/* Barra de filtros y búsqueda */}
      <section
        aria-label="Filtros y búsqueda de candidaturas"
        className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5">
            <label
              htmlFor="search-input"
              className="block text-xs font-medium text-gray-400 mb-1"
            >
              Buscar por nombre o email
            </label>
            <input
              id="search-input"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Ej. Ana, Carlos o @gmail.com..."
              className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-lg text-sm text-white placeholder-gray-500 focus:border-[#FF6A00] outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="status-filter"
              className="block text-xs font-medium text-gray-400 mb-1"
            >
              Estado
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => updateQueryParam("status", e.target.value)}
              className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-lg text-sm text-white focus:border-[#FF6A00] outline-none"
            >
              <option value="">Todos los estados</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="stage-filter"
              className="block text-xs font-medium text-gray-400 mb-1"
            >
              Etapa del proceso
            </label>
            <select
              id="stage-filter"
              value={stageFilter}
              onChange={(e) => updateQueryParam("stage", e.target.value)}
              className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-lg text-sm text-white focus:border-[#FF6A00] outline-none"
            >
              <option value="">Todas las etapas</option>
              {STAGE_OPTIONS.map((stage) => (
                <option key={stage} value={stage}>
                  {STAGE_LABELS[stage]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#363a43]/70 text-xs text-gray-400">
          <span>
            {isLoading
              ? "Consultando candidaturas..."
              : `Mostrando ${candidates.length} de ${totalCount} candidaturas`}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-[#FF6A00] hover:underline font-semibold"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {/* Estado de carga */}
      {isLoading && (
        <div
          role="status"
          className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-10 text-center space-y-3"
        >
          <div className="w-8 h-8 border-2 border-[#FF6A00] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-300">
            Cargando candidaturas del pipeline...
          </p>
        </div>
      )}

      {/* Estado de error */}
      {!isLoading && errorMessage && (
        <div
          role="alert"
          className="bg-red-950/40 border border-red-500/40 rounded-xl p-6 text-center space-y-3"
        >
          <p className="text-red-300 font-semibold">
            No pudimos cargar las candidaturas
          </p>
          <p className="text-sm text-red-200/80">{errorMessage}</p>
          <button
            type="button"
            onClick={() => setRefreshCounter((prev) => prev + 1)}
            className="px-4 py-2 rounded-md text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition-colors"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Estado vacío */}
      {!isLoading && !errorMessage && candidates.length === 0 && (
        <div className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-10 text-center space-y-3">
          <p className="text-white font-semibold">
            No hay candidaturas que coincidan con tu búsqueda
          </p>
          <p className="text-sm text-gray-400">
            Prueba cambiando los filtros de estado, etapa o texto de búsqueda.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-4 py-2 rounded-md text-xs font-bold bg-[#FF6A00] hover:bg-[#e55f00] text-white transition-colors"
            >
              Ver todas las candidaturas
            </button>
          )}
        </div>
      )}

      {/* Tabla de resultados (Estado éxito) */}
      {!isLoading && !errorMessage && candidates.length > 0 && (
        <section className="bg-[#2a2e35] border border-[#363a43] rounded-xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#363a43] bg-[#1a1c21] text-xs uppercase tracking-wider text-gray-400">
                  <th className="py-3.5 px-5">Candidato</th>
                  <th className="py-3.5 px-5">Puesto</th>
                  <th className="py-3.5 px-5">Estado</th>
                  <th className="py-3.5 px-5">Etapa actual</th>
                  <th className="py-3.5 px-5 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#363a43]/70 text-sm">
                {candidates.map((candidate) => (
                  <tr
                    key={candidate.id}
                    className="hover:bg-[#212429]/60 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <Link
                        href={`/candidates/${candidate.id}`}
                        className="font-semibold text-white hover:text-[#FF6A00] transition-colors block"
                      >
                        {candidate.full_name}
                      </Link>
                      <span className="text-xs text-gray-400">
                        {candidate.email}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-gray-300">
                      {candidate.position}
                    </td>
                    <td className="py-4 px-5">
                      <StatusBadge status={candidate.status} />
                    </td>
                    <td className="py-4 px-5">
                      <StageBadge stage={candidate.stage} />
                    </td>
                    <td className="py-4 px-5 text-right">
                      <Link
                        href={`/candidates/${candidate.id}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-[#212429] hover:bg-[#FF6A00] text-gray-200 hover:text-white border border-[#363a43] hover:border-[#FF6A00] transition-colors"
                      >
                        Ver detalle →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal para registrar nueva candidatura */}
      {isCreateModalOpen && (
        <CandidateFormModal
          mode="create"
          onClose={() => setIsCreateModalOpen(false)}
          onSaved={handleCandidateCreated}
        />
      )}
    </div>
  );
}