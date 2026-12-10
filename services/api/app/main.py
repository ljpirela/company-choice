from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import health

app = FastAPI(
    title="TrackFlow Incidents API",
    description="API interna para análisis y exportación de reportes de incidencias.",
    version="0.1.0",
)

# Permite que el frontend (uis/backoffice) consuma la API sin bloqueos de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)