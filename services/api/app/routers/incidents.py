from fastapi import APIRouter, File, Response, UploadFile

from app.schemas.incidents import IncidentAnalysisResponse
from app.services.incidents_service import build_export_csv, process_incidents_csv

router = APIRouter(prefix="/api/incidents", tags=["incidents"])


@router.post("/analyze", response_model=IncidentAnalysisResponse)
async def analyze_incidents(file: UploadFile = File(...)):
    """Recibe un CSV de incidencias de TrackFlow y devuelve el resumen en JSON."""
    return await process_incidents_csv(file)


@router.get("/results/export")
def export_results():
    """Devuelve el último análisis ejecutado como archivo CSV descargable."""
    csv_content = build_export_csv()
    return Response(
        content=csv_content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="results.csv"'},
    )