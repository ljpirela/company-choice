"use client";

import { useState, type FormEvent } from "react";
import { createCandidate, updateCandidate } from "@/services/api";
import type { CandidatePayload, CandidateRecord } from "@/types/candidate";

interface CandidateFormModalProps {
  mode: "create" | "edit";
  initialCandidate?: CandidateRecord;
  onClose: () => void;
  onSaved: (candidate: CandidateRecord) => void;
}

interface FormErrors {
  full_name?: string;
  email?: string;
  phone?: string;
  position?: string;
  experience_years?: string;
  linkedin_url?: string;
  cv_url?: string;
}

function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function CandidateFormModal({
  mode,
  initialCandidate,
  onClose,
  onSaved,
}: CandidateFormModalProps) {
  const [fullName, setFullName] = useState(initialCandidate?.full_name ?? "");
  const [email, setEmail] = useState(initialCandidate?.email ?? "");
  const [phone, setPhone] = useState(initialCandidate?.phone ?? "");
  const [position, setPosition] = useState(
    initialCandidate?.position ?? "Asistente de Dirección"
  );
  const [experienceYears, setExperienceYears] = useState(
    initialCandidate ? String(initialCandidate.experience_years) : ""
  );
  const [linkedinUrl, setLinkedinUrl] = useState(
    initialCandidate?.linkedin_url ?? ""
  );
  const [cvUrl, setCvUrl] = useState(initialCandidate?.cv_url ?? "");

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};

    if (fullName.trim().length < 2) {
      nextErrors.full_name = "El nombre completo es obligatorio.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Introduce un correo electrónico válido.";
    }

    if (phone.trim().length < 6) {
      nextErrors.phone = "El teléfono de contacto es obligatorio.";
    }

    if (position.trim().length < 2) {
      nextErrors.position = "El puesto al que aplica es obligatorio.";
    }

    const parsedYears = Number(experienceYears);
    if (
      experienceYears.trim() === "" ||
      Number.isNaN(parsedYears) ||
      parsedYears < 0 ||
      parsedYears > 60
    ) {
      nextErrors.experience_years =
        "Indica los años de experiencia (número entre 0 y 60).";
    }

    if (linkedinUrl.trim() !== "" && !isValidUrl(linkedinUrl.trim())) {
      nextErrors.linkedin_url =
        "Debe ser una URL válida (ej. https://linkedin.com/in/usuario).";
    }

    if (cvUrl.trim() !== "" && !isValidUrl(cvUrl.trim())) {
      nextErrors.cv_url =
        "Debe ser una URL válida (ej. https://ejemplo.com/cv.pdf).";
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload: CandidatePayload = {
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      position: position.trim(),
      experience_years: Number(experienceYears),
      linkedin_url: linkedinUrl.trim() === "" ? null : linkedinUrl.trim(),
      cv_url: cvUrl.trim() === "" ? null : cvUrl.trim(),
    };

    try {
      setIsSubmitting(true);
      const saved =
        mode === "create"
          ? await createCandidate(payload)
          : await updateCandidate(initialCandidate!.id, payload);

      onSaved(saved);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la candidatura. Intenta de nuevo."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-modal-title"
    >
      <div className="bg-[#2a2e35] border border-[#363a43] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#363a43]">
          <div>
            <h2
              id="candidate-modal-title"
              className="text-lg font-bold text-white"
            >
              {mode === "create"
                ? "Registrar nueva candidatura"
                : "Editar datos de la candidatura"}
            </h2>
            <p className="text-xs text-gray-400">
              Proceso de selección TrackFlow · Sede Zaragoza
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-white text-xl leading-none px-2 py-1"
            aria-label="Cerrar formulario"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          {submitError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-950/50 border border-red-500/40 text-red-300 text-sm"
            >
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="full_name"
                className="block text-xs font-medium text-gray-300 mb-1"
              >
                Nombre completo *
              </label>
              <input
                id="full_name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. Laura Martínez Gómez"
                className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-md text-sm text-white focus:border-[#FF6A00] outline-none"
              />
              {errors.full_name && (
                <p className="text-xs text-red-400 mt-1">{errors.full_name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-gray-300 mb-1"
              >
                Email *
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="laura.martinez@email.com"
                className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-md text-sm text-white focus:border-[#FF6A00] outline-none"
              />
              {errors.email && (
                <p className="text-xs text-red-400 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-xs font-medium text-gray-300 mb-1"
              >
                Teléfono *
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+34 612 345 678"
                className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-md text-sm text-white focus:border-[#FF6A00] outline-none"
              />
              {errors.phone && (
                <p className="text-xs text-red-400 mt-1">{errors.phone}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="position"
                className="block text-xs font-medium text-gray-300 mb-1"
              >
                Puesto *
              </label>
              <input
                id="position"
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Asistente de Dirección"
                className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-md text-sm text-white focus:border-[#FF6A00] outline-none"
              />
              {errors.position && (
                <p className="text-xs text-red-400 mt-1">{errors.position}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="experience_years"
                className="block text-xs font-medium text-gray-300 mb-1"
              >
                Años de experiencia *
              </label>
              <input
                id="experience_years"
                type="number"
                min={0}
                max={60}
                step="0.5"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                placeholder="Ej. 4"
                className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-md text-sm text-white focus:border-[#FF6A00] outline-none"
              />
              {errors.experience_years && (
                <p className="text-xs text-red-400 mt-1">
                  {errors.experience_years}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="linkedin_url"
                className="block text-xs font-medium text-gray-300 mb-1"
              >
                Perfil de LinkedIn (opcional)
              </label>
              <input
                id="linkedin_url"
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-md text-sm text-white focus:border-[#FF6A00] outline-none"
              />
              {errors.linkedin_url && (
                <p className="text-xs text-red-400 mt-1">
                  {errors.linkedin_url}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cv_url"
                className="block text-xs font-medium text-gray-300 mb-1"
              >
                Enlace al CV (opcional)
              </label>
              <input
                id="cv_url"
                type="url"
                value={cvUrl}
                onChange={(e) => setCvUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2 bg-[#212429] border border-[#363a43] rounded-md text-sm text-white focus:border-[#FF6A00] outline-none"
              />
              {errors.cv_url && (
                <p className="text-xs text-red-400 mt-1">{errors.cv_url}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#363a43]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-md text-sm font-bold bg-[#FF6A00] hover:bg-[#e55f00] disabled:opacity-50 text-white shadow-lg shadow-[#FF6A00]/20 transition-colors"
            >
              {isSubmitting
                ? "Guardando..."
                : mode === "create"
                  ? "Registrar candidatura"
                  : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}