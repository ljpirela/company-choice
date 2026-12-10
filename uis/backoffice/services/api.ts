import type { IncidentAnalysisResponse } from "@/types/incidents";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.detail === "string") {
      return body.detail;
    }
  } catch {
    // Si la respuesta no trae JSON, mostramos un mensaje genérico
  }
  return `Error del servidor (código ${response.status}).`;
}

export async function analyzeIncidentsCsv(
  file: File
): Promise<IncidentAnalysisResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/api/incidents/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response));
  }

  return (await response.json()) as IncidentAnalysisResponse;
}

export async function exportResultsCsv(): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}/api/incidents/results/export`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response));
  }

  return await response.blob();
}