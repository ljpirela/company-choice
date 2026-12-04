import type {
  CandidateNote,
  CandidatePatchPayload,
  CandidatePayload,
  CandidateRecord,
  NoteCreatePayload,
  PaginatedRecordsResponse,
  RecordQueryFilters,
} from "@/types/candidate";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "https://playground.4geeks.com/tracker/api/v1";

interface FastApiValidationDetail {
  loc?: Array<string | number>;
  msg?: string;
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const errorBody = await response.json();
    if (typeof errorBody?.detail === "string") {
      return errorBody.detail;
    }
    if (Array.isArray(errorBody?.detail)) {
      const messages = (errorBody.detail as FastApiValidationDetail[])
        .map((item) => item.msg)
        .filter(Boolean);
      if (messages.length > 0) {
        return messages.join(" · ");
      }
    }
  } catch {
    // Si el cuerpo de error no es JSON válido, usamos un mensaje genérico por código HTTP
  }

  if (response.status === 404) {
    return "No se encontró el recurso solicitado (404).";
  }
  if (response.status === 422) {
    return "Los datos enviados no cumplen el formato requerido (422).";
  }
  return `Error en la solicitud al servidor (código ${response.status}).`;
}

async function handleJsonResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new Error(message);
  }
  return (await response.json()) as T;
}

// 1. Obtener listado de candidaturas con filtros opcionales (GET /records)
export async function getCandidates(
  filters: RecordQueryFilters = {}
): Promise<PaginatedRecordsResponse> {
  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.stage) params.set("stage", filters.stage);
  if (filters.search && filters.search.trim() !== "") {
    params.set("search", filters.search.trim());
  }
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 200));

  const response = await fetch(`${API_BASE_URL}/records?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
  });

  return handleJsonResponse<PaginatedRecordsResponse>(response);
}

// 2. Obtener detalle de una candidatura (GET /records/:id)
export async function getCandidateById(id: string): Promise<CandidateRecord> {
  const response = await fetch(
    `${API_BASE_URL}/records/${encodeURIComponent(id)}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  return handleJsonResponse<CandidateRecord>(response);
}

// 3. Registrar una nueva candidatura (POST /records)
export async function createCandidate(
  payload: CandidatePayload
): Promise<CandidateRecord> {
  const response = await fetch(`${API_BASE_URL}/records`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return handleJsonResponse<CandidateRecord>(response);
}

// 4. Editar los datos completos de una candidatura (PUT /records/:id)
export async function updateCandidate(
  id: string,
  payload: CandidatePayload
): Promise<CandidateRecord> {
  const response = await fetch(
    `${API_BASE_URL}/records/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleJsonResponse<CandidateRecord>(response);
}

// 5. Actualizar estado o etapa parcialmente (PATCH /records/:id)
export async function patchCandidate(
  id: string,
  payload: CandidatePatchPayload
): Promise<CandidateRecord> {
  const response = await fetch(
    `${API_BASE_URL}/records/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleJsonResponse<CandidateRecord>(response);
}

// 6. Obtener notas internas de una candidatura (GET /records/:id/notes)
export async function getCandidateNotes(
  candidateId: string
): Promise<CandidateNote[]> {
  const response = await fetch(
    `${API_BASE_URL}/records/${encodeURIComponent(candidateId)}/notes`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  const data = await handleJsonResponse<
    CandidateNote[] | { data?: CandidateNote[]; notes?: CandidateNote[] }
  >(response);

  if (Array.isArray(data)) {
    return data;
  }
  return data.data ?? data.notes ?? [];
}

// 7. Añadir una nueva nota interna (POST /records/:id/notes)
export async function addCandidateNote(
  candidateId: string,
  payload: NoteCreatePayload
): Promise<CandidateNote> {
  const response = await fetch(
    `${API_BASE_URL}/records/${encodeURIComponent(candidateId)}/notes`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleJsonResponse<CandidateNote>(response);
}

// 8. Eliminar una nota interna (DELETE /records/:id/notes/:note_id)
export async function deleteCandidateNote(
  candidateId: string,
  noteId: string
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/records/${encodeURIComponent(candidateId)}/notes/${encodeURIComponent(noteId)}`,
    {
      method: "DELETE",
    }
  );

  if (response.status === 204) {
    return;
  }

  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new Error(message);
  }
}