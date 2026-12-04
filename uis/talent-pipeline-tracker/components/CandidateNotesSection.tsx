"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  addCandidateNote,
  deleteCandidateNote,
  getCandidateNotes,
} from "@/services/api";
import type { CandidateNote } from "@/types/candidate";

interface CandidateNotesSectionProps {
  candidateId: string;
}

function formatDateTime(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export default function CandidateNotesSection({
  candidateId,
}: CandidateNotesSectionProps) {
  const [notes, setNotes] = useState<CandidateNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [newNoteContent, setNewNoteContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadNotes() {
      try {
        setIsLoading(true);
        setLoadError(null);
        const data = await getCandidateNotes(candidateId);
        if (!isActive) return;
        setNotes(data);
      } catch (error) {
        if (!isActive) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las notas internas."
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadNotes();

    return () => {
      isActive = false;
    };
  }, [candidateId, reloadCount]);

  async function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActionError(null);
    setActionSuccess(null);

    const trimmed = newNoteContent.trim();
    if (!trimmed) {
      setActionError("Escribe el contenido de la nota antes de guardarla.");
      return;
    }

    try {
      setIsSubmitting(true);
      const createdNote = await addCandidateNote(candidateId, {
        content: trimmed,
      });
      setNotes((prev) => [createdNote, ...prev]);
      setNewNoteContent("");
      setActionSuccess("Nota interna añadida correctamente.");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Error al guardar la nota interna."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteNote(noteId: string) {
    setActionError(null);
    setActionSuccess(null);

    try {
      setDeletingNoteId(noteId);
      await deleteCandidateNote(candidateId, noteId);
      setNotes((prev) => prev.filter((note) => note.id !== noteId));
      setActionSuccess("Nota eliminada correctamente.");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la nota."
      );
    } finally {
      setDeletingNoteId(null);
    }
  }

  return (
    <section
      aria-labelledby="notes-heading"
      className="bg-[#2a2e35] border border-[#363a43] rounded-xl p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 id="notes-heading" className="text-lg font-bold text-white">
            Notas internas del proceso
          </h2>
          <p className="text-xs text-gray-400">
            Visibles únicamente para el equipo de TrackFlow (llamadas,
            entrevistas y seguimiento).
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#212429] border border-[#363a43] text-gray-300">
          {notes.length} {notes.length === 1 ? "nota" : "notas"}
        </span>
      </div>

      {/* Formulario para añadir nueva nota */}
      <form onSubmit={handleAddNote} className="space-y-3">
        <label
          htmlFor="new-note-input"
          className="block text-xs font-medium text-gray-300"
        >
          Añadir nueva nota de seguimiento
        </label>
        <textarea
          id="new-note-input"
          rows={3}
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          disabled={isSubmitting}
          placeholder="Ej. Buena fluidez en inglés durante la entrevista telefónica. Experiencia gestionando agendas directivas..."
          className="w-full px-3.5 py-2.5 bg-[#212429] border border-[#363a43] rounded-lg text-sm text-white placeholder-gray-500 focus:border-[#FF6A00] outline-none resize-y"
        />

        {actionError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-950/40 border border-red-500/40 text-red-300 text-xs"
          >
            {actionError}
          </div>
        )}

        {actionSuccess && (
          <div
            role="status"
            className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs"
          >
            ✓ {actionSuccess}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-[#FF6A00] hover:bg-[#e55f00] disabled:opacity-50 text-white shadow-lg shadow-[#FF6A00]/20 transition-colors"
          >
            {isSubmitting ? "Guardando nota..." : "Añadir nota"}
          </button>
        </div>
      </form>

      {/* Estados de carga, error y listado de notas */}
      <div className="pt-4 border-t border-[#363a43]">
        {isLoading && (
          <div role="status" className="py-6 text-center text-sm text-gray-400">
            Cargando notas internas...
          </div>
        )}

        {!isLoading && loadError && (
          <div
            role="alert"
            className="p-4 rounded-lg bg-red-950/40 border border-red-500/40 text-center space-y-2"
          >
            <p className="text-sm text-red-300">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadCount((prev) => prev + 1)}
              className="px-3 py-1.5 rounded-md text-xs font-bold bg-red-600 hover:bg-red-500 text-white"
            >
              Reintentar
            </button>
          </div>
        )}

        {!isLoading && !loadError && notes.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">
            Todavía no hay notas registradas para esta candidatura.
          </p>
        )}

        {!isLoading && !loadError && notes.length > 0 && (
          <ul className="space-y-3">
            {notes.map((note) => {
              const isDeleting = deletingNoteId === note.id;
              return (
                <li
                  key={note.id}
                  className="bg-[#1a1c21] border border-[#363a43] rounded-lg p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <p className="text-sm text-gray-200 whitespace-pre-wrap">
                      {note.content}
                    </p>
                    <p className="text-xs text-gray-500">
                      Registrada el {formatDateTime(note.created_at)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteNote(note.id)}
                    disabled={isDeleting}
                    className="self-end sm:self-start shrink-0 px-3 py-1.5 rounded-md text-xs font-semibold bg-red-600/15 hover:bg-red-600/30 border border-red-500/30 text-red-300 disabled:opacity-50 transition-colors"
                  >
                    {isDeleting ? "Eliminando..." : "Eliminar"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}