"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCandidateById, patchCandidate } from "@/services/api";
import {
  STAGE_LABELS,
  STAGE_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  type CandidateRecord,
  type CandidateStage,
  type CandidateStatus,
} from "@/types/candidate";
import { StageBadge, StatusBadge } from "@/components/StatusBadge";
import CandidateFormModal from "@/components/CandidateFormModal";
import CandidateNotesSection from "@/components/CandidateNotesSection";

interface CandidateDetailViewProps {
  candidateId: string;
}

function formatDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      dateStyle: "long",
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export default function CandidateDetailView({
  candidateId,
}: CandidateDetailViewProps) {
  const [candidate, setCandidate] = useState<CandidateRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isUpdatingField, setIsUpdatingField] = useState<
    "status" | "stage" | null
  >(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadCandidate() {
      try {
        setIsLoading(true);
        setLoadError(null);
        const data = await getCandidateById(candidateId);
        if (!isActive) return;
        setCandidate(data);
      } catch (error) {
        if (!isActive) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la información del candidato."
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadCandidate();

    return () => {
      isActive = false;
    };
  }, [candidateId, reloadCount]);

  async function handleStatusChange(nextStatus: CandidateStatus) {
    if (!candidate || nextStatus === candidate.status) return;

    setFeedbackError(null);
    setFeedbackSuccess(null);

    try {
      setIsUpdatingField("status");
      const updated = await patchCandidate(candidate.id, {
        status: nextStatus,
      });
      setCandidate(updated);
      setFeedbackSuccess(
        `Estado actualizado a "${STATUS_LABELS[nextStatus]}".`
      );
    } catch (error) {
      setFeedbackError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el estado."
      );
    } finally {
      setIsUpdatingField(null);
    }
  }

  async function handleStageChange(nextStage: CandidateStage) {
    if (!candidate || nextStage === candidate.stage) return;

    setFeedbackError(null);
    setFeedbackSuccess(null);

    try {
      setIsUpdatingField("stage");
      const updated = await patchCandidate(candidate.id, { stage: nextStage });
      setCandidate(updated);
      setFeedbackSuccess(`Etapa actualizada a "${STAGE_LABELS[nextStage]}".`);
    } catch (error) {
      setFeedbackError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la etapa."
      );
    } finally {
      setIsUpdatingField(null);
    }
  }

  function handleCandidateUpdated(updated: CandidateRecord) {
    setCandidate(updated);
    setIsEditModalOpen(false);
    setFeedbackError(null);
    setFeedbackSuccess("Datos de la candidatura actualizados correctamente.");
  }

  return (
    <div className="space-y-6">
      {/* Navegación de regreso sin recarga completa */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-[#FF6A00] transition-colors"
        >
          <span>←</span>
          <span>Volver al listado de candidaturas</span>
        </Link>
      </div>

      {/* Estado de carga */}
      {isLoading && (
        <div
          role="status"
          className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-12 text-center space-y-3"
        >
          <div className="w-8 h-8 border-2 border-[#FF6A00] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-300">
            Cargando ficha de la candidatura...
          </p>
        </div>
      )}

      {/* Estado de error */}
      {!isLoading && loadError && (
        <div
          role="alert"
          className="bg-red-950/40 border border-red-500/40 rounded-xl p-8 text-center space-y-4"
        >
          <p className="text-red-300 font-semibold text-base">
            No se pudo cargar la candidatura
          </p>
          <p className="text-sm text-red-200/80">{loadError}</p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadCount((prev) => prev + 1)}
              className="px-4 py-2 rounded-md text-xs font-bold bg-red-600 hover:bg-red-500 text-white"
            >
              Reintentar
            </button>
            <Link
              href="/"
              className="px-4 py-2 rounded-md text-xs font-semibold bg-[#2a2e35] border border-[#363a43] text-gray-200 hover:text-white"
            >
              Ir al listado
            </Link>
          </div>
        </div>
      )}

      {/* Vista principal de detalle (Estado éxito) */}
      {!isLoading && !loadError && candidate && (
        <>
          {/* Cabecera del candidato */}
          <section className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6A00]">
                  Candidatura · TrackFlow Sede Zaragoza
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {candidate.full_name}
                </h1>
                <p className="text-sm text-gray-300">{candidate.position}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <StatusBadge status={candidate.status} />
                  <StageBadge stage={candidate.stage} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-bold bg-[#212429] hover:bg-[#FF6A00] text-gray-200 hover:text-white border border-[#363a43] hover:border-[#FF6A00] transition-colors shrink-0"
              >
                Editar datos
              </button>
            </div>

            {/* Mensajes de feedback de PATCH / PUT */}
            {feedbackSuccess && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-sm"
              >
                <span>✓ {feedbackSuccess}</span>
                <button
                  type="button"
                  onClick={() => setFeedbackSuccess(null)}
                  className="font-bold hover:text-white"
                  aria-label="Cerrar notificación"
                >
                  &times;
                </button>
              </div>
            )}

            {feedbackError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-red-950/40 border border-red-500/40 text-red-300 text-sm"
              >
                <span>{feedbackError}</span>
                <button
                  type="button"
                  onClick={() => setFeedbackError(null)}
                  className="font-bold hover:text-white"
                  aria-label="Cerrar error"
                >
                  &times;
                </button>
              </div>
            )}

            {/* Controles rápidos de Estado y Etapa (PATCH con una sola interacción) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#363a43]">
              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4">
                <label
                  htmlFor="detail-status-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
                >
                  Cambiar estado
                  {isUpdatingField === "status" && (
                    <span className="ml-2 text-[#FF6A00] normal-case">
                      (Actualizando...)
                    </span>
                  )}
                </label>
                <select
                  id="detail-status-select"
                  value={candidate.status}
                  disabled={isUpdatingField !== null}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as CandidateStatus)
                  }
                  className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-lg text-sm text-white focus:border-[#FF6A00] outline-none disabled:opacity-50"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4">
                <label
                  htmlFor="detail-stage-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
                >
                  Cambiar etapa del proceso
                  {isUpdatingField === "stage" && (
                    <span className="ml-2 text-[#FF6A00] normal-case">
                      (Actualizando...)
                    </span>
                  )}
                </label>
                <select
                  id="detail-stage-select"
                  value={candidate.stage}
                  disabled={isUpdatingField !== null}
                  onChange={(e) =>
                    handleStageChange(e.target.value as CandidateStage)
                  }
                  className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-lg text-sm text-white focus:border-[#FF6A00] outline-none disabled:opacity-50"
                >
                  {STAGE_OPTIONS.map((stage) => (
                    <option key={stage} value={stage}>
                      {STAGE_LABELS[stage]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Información completa del candidato */}
          <section
            aria-labelledby="candidate-info-heading"
            className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-6"
          >
            <h2
              id="candidate-info-heading"
              className="text-lg font-bold text-white mb-4"
            >
              Datos de la candidatura
            </h2>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4">
                <dt className="text-xs text-gray-400 mb-1">Email</dt>
                <dd className="text-white font-medium break-all">
                  <a
                    href={`mailto:${candidate.email}`}
                    className="hover:text-[#FF6A00] transition-colors"
                  >
                    {candidate.email}
                  </a>
                </dd>
              </div>

              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4">
                <dt className="text-xs text-gray-400 mb-1">Teléfono</dt>
                <dd className="text-white font-medium">{candidate.phone}</dd>
              </div>

              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4">
                <dt className="text-xs text-gray-400 mb-1">Puesto</dt>
                <dd className="text-white font-medium">{candidate.position}</dd>
              </div>

              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4">
                <dt className="text-xs text-gray-400 mb-1">
                  Años de experiencia
                </dt>
                <dd className="text-white font-medium">
                  {candidate.experience_years}{" "}
                  {candidate.experience_years === 1 ? "año" : "años"}
                </dd>
              </div>

              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4">
                <dt className="text-xs text-gray-400 mb-1">
                  Fecha de aplicación
                </dt>
                <dd className="text-white font-medium">
                  {formatDate(candidate.applied_at)}
                </dd>
              </div>

              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4">
                <dt className="text-xs text-gray-400 mb-1">
                  Perfil de LinkedIn
                </dt>
                <dd className="font-medium break-all">
                  {candidate.linkedin_url ? (
                    <a
                      href={candidate.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF6A00] hover:underline"
                    >
                      Ver perfil en LinkedIn ↗
                    </a>
                  ) : (
                    <span className="text-gray-500">No especificado</span>
                  )}
                </dd>
              </div>

              <div className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4 sm:col-span-2 lg:col-span-3">
                <dt className="text-xs text-gray-400 mb-1">Enlace al CV</dt>
                <dd className="font-medium break-all">
                  {candidate.cv_url ? (
                    <a
                      href={candidate.cv_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF6A00] hover:underline"
                    >
                      {candidate.cv_url} ↗
                    </a>
                  ) : (
                    <span className="text-gray-500">No especificado</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          {/* Notas internas (solo visibles en el detalle) */}
          <CandidateNotesSection candidateId={candidate.id} />

          {/* Modal de edición completa (PUT /records/:id) */}
          {isEditModalOpen && (
            <CandidateFormModal
              mode="edit"
              initialCandidate={candidate}
              onClose={() => setIsEditModalOpen(false)}
              onSaved={handleCandidateUpdated}
            />
          )}
        </>
      )}
    </div>
  );
}