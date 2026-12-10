# incidents_core

Lógica compartida del Analizador de Incidencias de TrackFlow.

Usado por:
- `scripts/analyze.py` (CLI)
- `services/api` (endpoints `/api/incidents/...`)

Funciones públicas (en `analysis.py`):
- `validate_record(row)` → lista de reglas incumplidas
- `analyze_records(rows)` → resumen completo (dict)
- `summary_to_rows(summary)` → filas para exportar a CSV (una por métrica)

Nunca expone correos de clientes: solo devuelve conteos agregados.