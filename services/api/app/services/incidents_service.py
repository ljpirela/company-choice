import csv
import io
import sys
from pathlib import Path
from typing import Any

from fastapi import HTTPException, UploadFile, status

# Añade packages/ del monorepo para reutilizar incidents_core sin duplicar lógica
REPO_ROOT = Path(__file__).resolve().parents[4]
PACKAGES_DIR = str(REPO_ROOT / "packages")
if PACKAGES_DIR not in sys.path:
    sys.path.insert(0, PACKAGES_DIR)

from incidents_core.analysis import (  # noqa: E402
    INVALID_RULES,
    RESULT_FIELDS,
    analyze_records,
    summary_to_rows,
)

REQUIRED_COLUMNS = {
    "incident_id",
    "date",
    "country",
    "customer_type",
    "tracking_number",
    "carrier",
    "category",
    "description",
    "status",
    "customer_email",
}

# Guarda solo el resumen agregado del último análisis (nunca filas crudas ni correos)
_last_summary: dict[str, Any] | None = None


async def process_incidents_csv(file: UploadFile) -> dict[str, Any]:
    """Valida el CSV subido, ejecuta incidents_core y devuelve el resumen."""
    global _last_summary

    filename = file.filename or ""
    if not filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato de archivo no válido. Debes subir un archivo .csv.",
        )

    raw_bytes = await file.read()
    if not raw_bytes or not raw_bytes.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo CSV está vacío.",
        )

    try:
        text = raw_bytes.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo debe estar codificado en UTF-8.",
        ) from exc

    reader = csv.DictReader(io.StringIO(text, newline=""))
    if not reader.fieldnames:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo CSV no contiene fila de encabezados.",
        )

    present_columns = {col.strip() for col in reader.fieldnames if col}
    missing_columns = sorted(REQUIRED_COLUMNS - present_columns)
    if missing_columns:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=(
                "El CSV no coincide con la estructura de TrackFlow. "
                f"Faltan columnas obligatorias: {', '.join(missing_columns)}."
            ),
        )

    rows = list(reader)
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo CSV contiene encabezados pero ningún registro.",
        )

    summary = analyze_records(rows)
    _last_summary = summary

    return {
        "filename": filename,
        **summary,
        "invalid_rule_labels": INVALID_RULES,
    }


def build_export_csv() -> str:
    """Genera el contenido CSV del último análisis (una fila por métrica)."""
    if _last_summary is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No hay ningún análisis previo para exportar. Analiza primero un CSV.",
        )

    buffer = io.StringIO()
    writer = csv.DictWriter(buffer, fieldnames=RESULT_FIELDS)
    writer.writeheader()
    writer.writerows(summary_to_rows(_last_summary))
    return buffer.getvalue()