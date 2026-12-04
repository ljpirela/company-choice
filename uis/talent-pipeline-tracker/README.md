# TrackFlow — Talent Pipeline Tracker

Herramienta interna del equipo de **People & Talent de TrackFlow** (Sede Zaragoza) para gestionar el proceso de selección del puesto **Asistente de Dirección**.

## Stack técnico

- **Next.js (App Router)** + **React** + **TypeScript**
- **Tailwind CSS** (modo oscuro alineado con TrackFlow)
- Gestión de estado únicamente con hooks nativos de React (`useState`, `useEffect`, `useSearchParams`)

## Estructura del proyecto

- `app/page.tsx`: Listado de candidaturas (`/`)
- `app/candidates/[id]/page.tsx`: Vista de detalle de candidatura (`/candidates/[id]`)
- `components/`: Componentes reutilizables (`Navbar`, `StatusBadge`, `CandidatesDashboard`, `CandidateDetailView`, `CandidateNotesSection`, `CandidateFormModal`)
- `services/api.ts`: Capa de comunicación HTTP asíncrona (`async/await`) con la API REST
- `types/candidate.ts`: Interfaces TypeScript y mapeo oficial de etiquetas legibles de estado y etapa

## Configuración y ejecución en local

1. Copia el archivo de variables de entorno:
   ```bash
   cp .env.example .env.local