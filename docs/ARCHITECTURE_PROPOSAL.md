# Propuesta de Arquitectura de Backend — TrackFlow Tech

**Para:** Andrés Kim, CTO (Oficina de Tecnología, Zaragoza)  
**De:** Ingeniería Backend — Unidad TrackFlow Tech  
**Ubicación en el monorepo:** `docs/ARCHITECTURE_PROPOSAL.md`  
**Ámbito:** API Centralizada de TrackFlow (`services/api/`)

---

## 1. Contexto de Negocio y Objetivo

TrackFlow opera logística de última milla, gestión de almacenes y logística inversa en **Estados Unidos (Los Ángeles)** y **España (Zaragoza)**, con ~130 empleados y una facturación anual cercana a los 9 millones de euros. Actualmente, la arquitectura tecnológica es un mosaico de sistemas desconectados:

- **Dos Sistemas de Gestión de Almacén (SGA) distintos:** software comercial en Los Ángeles y una hoja de cálculo avanzada en Zaragoza, sin visibilidad unificada del inventario por SKU.
- **Un ERP heredado de principios de los 2010** y scripts de Python punto a punto sin documentar.
- **8 transportistas integrados de forma manual** (UPS, FedEx y DHL en EE. UU.; MRW, SEUR, DHL y dos operadores locales en España).
- **Procesos manuales críticos en 7 áreas operativas:** Operaciones de Almacén (Ana Whitfield), Última Milla (Carlos Vega), Logística Inversa con 18%–25% de devoluciones (Sofía Ramos), Experiencia del Cliente B2B/B2C (Valentina Cruz), Comercial (Miguel Torres), Personas (Rafael Sanz) y Dirección Ejecutiva (Thomas).
- **Un equipo técnico reducido (7 personas en Zaragoza)** que necesita reducir tiempos de despliegue (hoy de 1 a 2 semanas) y eliminar incidentes silenciosos.

El objetivo de esta propuesta es establecer un criterio arquitectónico compartido para construir una **API REST centralizada en FastAPI** dentro de `services/api/` antes de configurar el entorno y programar los primeros endpoints, evitando microservicios prematuros y garantizando mantenibilidad a largo plazo.

---

## 2. Patrón Arquitectónico Propuesto y Justificación

### Elección: Arquitectura en Capas (Layered Architecture) Modularizada por Dominios

Propongo implementar una **Arquitectura en Capas** dentro de un **monolito modular centralizado en FastAPI**, separando estrictamente tres responsabilidades horizontales dentro de módulos organizados por dominio de negocio:

1. **Capa de Presentación (`routers/` y `schemas/`):** Recibe las peticiones HTTP, valida entradas y serializa respuestas JSON mediante modelos **Pydantic**. No contiene lógica de negocio ni consultas directas a bases de datos.
2. **Capa de Lógica de Negocio (`services/`):** Concentra las reglas operativas de TrackFlow (cálculo de alertas de stock bajo, motor de selección y puntuación de transportistas, reglas de aprobación automática de devoluciones, cálculos de KPIs por país).
3. **Capa de Acceso a Datos e Integraciones (`repositories/` y `models/`):** Encapsula la lectura/escritura en la base de datos y las futuras integraciones con sistemas externos (SGA de Los Ángeles y Zaragoza, ERP legado y APIs de los 8 transportistas).

> **Regla de comunicación entre capas:** La comunicación ocurre únicamente entre capas adyacentes (`Presentación → Lógica de Negocio → Acceso a Datos`). Un router nunca accede directamente a la base de datos ni ejecuta reglas de negocio complejas.

### ¿Por qué este patrón encaja con las características reales de TrackFlow?

- **Reemplazabilidad de sistemas heredados (SGA y ERP):** TrackFlow necesita unificar dos almacenes con tecnologías distintas y migrar progresivamente un ERP antiguo. Al aislar la **Capa de Acceso a Datos**, podemos conectar primero los orígenes actuales y luego migrar hacia una base de datos unificada (por ejemplo, PostgreSQL) sin reescribir las reglas de negocio ni romper los contratos JSON que consumen los frontends.
- **Trabajo en paralelo para un equipo de 7 personas:** Al dividir las capas por dominios claros (inventario, envíos, devoluciones, personas), distintos desarrolladores pueden trabajar en paralelo en diferentes áreas de la empresa sin generar conflictos constantes en los mismos archivos.
- **Testabilidad independiente de reglas críticas:** Algoritmos centrales de TrackFlow —como el motor de selección de transportistas por peso, destino y urgencia o el cálculo de riesgo de renovación comercial— viven en `services/` y pueden probarse de forma aislada sin depender del servidor HTTP ni de la base de datos real.
- **Alineación con el monorepo de la empresa:** El `README` del monorepo establece mantener un único backend FastAPI centralizado en `services/api/` con routers por dominio y evitar fragmentar en microservicios en esta etapa.

### ¿Por qué se descartan otros patrones como arquitectura principal?

| Patrón evaluado | Motivo de descarte para el núcleo de TrackFlow |
| :--- | :--- |
| **MVC puro** | Aunque FastAPI se asemeja a MVC (rutas como Controladores, Pydantic como Modelo y JSON como Vista), en un sistema con 7 departamentos y reglas logísticas complejas los controladores y modelos tienden a sobrecargarse y acoplarse si no existe una capa explícita de servicios y acceso a datos. |
| **Arquitectura Hexagonal estricta** | El concepto de puertos y adaptadores es muy valioso para los 8 transportistas, pero imponer interfaces abstractas y adaptadores en todos los dominios desde el día 1 añadiría sobrecarga y código repetitivo innecesario para un equipo de 7 personas. Podemos adoptar una aproximación pragmática en capas hoy y aislar integraciones de transportistas detrás de interfaces en `repositories/` conforme escalen. |
| **Serverless (como núcleo)** | La operación logística de TrackFlow es **24/7 con tráfico continuo** (seguimiento de paquetes, consultas de almacén y atención al cliente en dos husos horarios). Serverless introduce arranques en frío (*cold starts*), dependencia del proveedor cloud y complejidad de depuración. Solo tendría sentido considerarlo más adelante para cargas esporádicas impulsadas por eventos (por ejemplo, clasificación de imágenes de devoluciones o reportes semanales programados). |

---

## 3. Investigación de Estándares en FastAPI y su Influencia en el Diseño

Para fundamentar la estructura de este backend se consultaron dos fuentes de referencia clave del ecosistema Python/FastAPI junto con las guías técnicas del programa:

1. **Documentación Oficial de FastAPI — *"Bigger Applications - Multiple Files"* (`fastapi.tiangolo.com/tutorial/bigger-applications/`):**
   - Propone encapsular la aplicación dentro de un paquete Python `app/` con `__init__.py` para habilitar importaciones limpias.
   - Define `app/main.py` como punto de entrada minimalista cuya única responsabilidad es instanciar `FastAPI()`, registrar middlewares (como CORS) e incluir los routers mediante `app.include_router(...)`.
   - Recomienda agrupar endpoints por recurso/dominio usando `APIRouter` con `prefix` y `tags` propios, logrando automáticamente documentación interactiva ordenada en Swagger UI (`/docs`).
   - Sugiere centralizar dependencias compartidas en un módulo dedicado (`dependencies.py`).
2. **Convenciones de proyectos FastAPI en producción y estándares de Python (PEP8 y `uv`):**
   - Separar explícitamente los **esquemas Pydantic** (`schemas/`, contratos de entrada/salida de la API) de los **modelos de persistencia** (`models/`, representación interna de los datos) para que cambios en la base de datos no rompan a los clientes frontend.
   - Centralizar la configuración y lectura de variables de entorno en `core/config.py`.
   - Mantener los archivos `__init__.py` vacíos o minimalistas, limitar los módulos a responsabilidades acotadas (~100–150 líneas) y utilizar **importaciones absolutas** ordenadas según PEP8 (biblioteca estándar → terceros → locales) para evitar importaciones circulares.
   - Gestionar el entorno virtual y las dependencias exclusivamente con **`uv`** (`pyproject.toml` + `uv.lock` versionados en Git, `.venv/` en `.gitignore`), garantizando reproducibilidad idéntica entre todos los desarrolladores de Zaragoza y los entornos de despliegue.

**Influencia directa en nuestra propuesta:** Combinamos el punto de entrada ligero y el uso de `APIRouter` de la documentación oficial de FastAPI con la separación en tres capas (`routers/schemas` → `services` → `repositories/models`) y la gestión de entornos con `uv`.

---

## 4. Estructura de Carpetas y Módulos Propuesta

El backend centralizado vivirá en `services/api/` dentro del monorepo existente:

```text
services/api/
├── pyproject.toml              # Manifiesto de dependencias y configuración del proyecto (uv)
├── uv.lock                     # Versiones exactas bloqueadas para reproducibilidad en equipo
├── .env.example                # Plantilla documentada de variables de entorno (versionada en Git)
├── .env                        # Variables locales y secretos (excluido en .gitignore)
├── README.md                   # Instrucciones de instalación con uv sync y ejecución con Uvicorn
├── app/
│   ├── __init__.py             # Marca app/ como paquete Python (minimalista)
│   ├── main.py                 # Punto de entrada: instancia FastAPI, registra CORS e incluye routers
│   ├── dependencies.py         # Dependencias compartidas entre routers (sesiones, paginación, auth)
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py           # Lectura centralizada de variables de entorno y ajustes globales
│   │   └── exceptions.py       # Manejo uniforme de errores HTTP y excepciones de dominio
│   ├── routers/                # CAPA DE PRESENTACIÓN (Endpoints agrupados por dominio con APIRouter)
│   │   ├── __init__.py
│   │   ├── health.py           # Chequeos de salud y estado del servicio
│   │   ├── inventory.py        # Almacenes (LA/Zaragoza), SKUs y movimientos de stock
│   │   ├── shipments.py        # Envíos de última milla y tracking unificado
│   │   ├── carriers.py         # Catálogo, tarifas y motor de selección de transportistas
│   │   ├── returns.py          # Logística inversa y reglas de aprobación de devoluciones
│   │   ├── tickets.py          # Tickets unificados de Experiencia del Cliente (B2B/B2C)
│   │   ├── clients.py          # Cuentas marca B2B, contratos y salud de renovación
│   │   ├── talent.py           # Pipeline de candidaturas y notas internas (People & Talent)
│   │   └── reports.py          # KPIs consolidados por país para Dirección Ejecutiva
│   ├── schemas/                # CAPA DE PRESENTACIÓN (Modelos Pydantic: validación entrada/salida)
│   │   ├── __init__.py
│   │   ├── inventory.py
│   │   ├── shipments.py
│   │   ├── carriers.py
│   │   ├── returns.py
│   │   ├── tickets.py
│   │   ├── clients.py
│   │   ├── talent.py
│   │   └── reports.py
│   ├── services/               # CAPA DE LÓGICA DE NEGOCIO (Reglas puras de dominio)
│   │   ├── __init__.py
│   │   ├── inventory_service.py
│   │   ├── shipment_service.py
│   │   ├── carrier_scoring_service.py
│   │   ├── return_rules_service.py
│   │   ├── ticket_service.py
│   │   ├── client_health_service.py
│   │   ├── talent_service.py
│   │   └── report_service.py
│   ├── repositories/           # CAPA DE ACCESO A DATOS (Persistencia y conectores externos)
│   │   ├── __init__.py
│   │   ├── inventory_repo.py
│   │   ├── shipment_repo.py
│   │   ├── carrier_repo.py
│   │   ├── return_repo.py
│   │   ├── ticket_repo.py
│   │   ├── client_repo.py
│   │   └── talent_repo.py
│   └── models/                 # CAPA DE ACCESO A DATOS (Entidades/estructuras de persistencia)
│       ├── __init__.py
│       └── domain_models.py    # (Divisible por dominio si supera 100-150 líneas)
└── tests/                      # Pruebas unitarias por capa (servicios y endpoints)
    ├── __init__.py
    └── ...
```
---

## 5. Organización de Routers y Endpoints

Cada dominio de negocio tiene su propio archivo en `routers/` con un `APIRouter` que define un `prefix` y unos `tags` propios. `main.py` solo los registra con `app.include_router(...)`. Todas las rutas se versionan bajo `/api/v1` para poder cambiar contratos en el futuro (`/api/v2`) sin romper los frontends existentes.

| Router | Prefijo | Ejemplos de endpoints | Área de TrackFlow |
| :--- | :--- | :--- | :--- |
| `health.py` | `/api/v1/health` | `GET /` | Tecnología (monitorización) |
| `inventory.py` | `/api/v1/inventory` | `GET /skus/{sku}`, `GET /warehouses/{warehouse_id}/stock` | Operaciones de Almacén |
| `shipments.py` | `/api/v1/shipments` | `GET /{tracking_id}`, `POST /` | Última Milla |
| `carriers.py` | `/api/v1/carriers` | `GET /`, `POST /recommendations` | Gestión de Transportistas |
| `returns.py` | `/api/v1/returns` | `POST /`, `PATCH /{return_id}` | Logística Inversa |
| `tickets.py` | `/api/v1/tickets` | `GET /`, `POST /` | Experiencia del Cliente |
| `clients.py` | `/api/v1/clients` | `GET /{client_id}`, `GET /{client_id}/health` | Comercial |
| `talent.py` | `/api/v1/talent` | `GET /records`, `POST /records/{id}/notes` | Personas |
| `reports.py` | `/api/v1/reports` | `GET /kpis?country=ES` | Dirección Ejecutiva |

**Criterios aplicados:**

- **Sustantivos, no verbos:** `/shipments`, no `/getShipments`.
- **Método HTTP según la acción:** `GET` para leer, `POST` para crear, `PATCH` para actualizar una parte y `DELETE` para eliminar.
- **Parámetros de ruta** para identificar un recurso (`/shipments/{tracking_id}`) y **cadenas de consulta** para filtrar (`/reports/kpis?country=US`). Así el filtro por país (EE. UU. / España) es uniforme en toda la API.
- **Códigos de estado correctos:** `404` si no existe el recurso y `422` si los datos no cumplen el schema Pydantic. Nunca se devuelve un `200` con un mensaje de error.

---

## 6. Frontend y Backend como Sistemas Separados

### 6.1 Organización en el monorepo

El frontend y el backend viven en el **mismo repositorio**, pero son **aplicaciones independientes**, cada una con sus dependencias, su forma de ejecutarse y su despliegue:

```text
company-choice/
├── uis/                          # FRONTENDS (Next.js / HTML)
│   ├── website/                  # Sitio corporativo público
│   └── talent-pipeline-tracker/  # App interna de Personas (Next.js)
├── services/
│   └── api/                      # BACKEND (FastAPI + uv)
└── packages/shared/              # Tipos compartidos de TypeScript
```

- El frontend **nunca importa código Python** y el backend **nunca importa código del frontend**. Su única conexión es **HTTP + JSON**.
- En desarrollo se ejecutan como dos procesos separados: el frontend en `http://localhost:3000` (`npm run dev`) y la API en `http://localhost:8000` (`uv run uvicorn app.main:app --reload`).
- Elegimos el monorepo en lugar de repositorios separados porque el equipo es de 7 personas y así un cambio de contrato (por ejemplo, un campo nuevo en un envío) se revisa en un solo Pull Request que toca el backend y el frontend a la vez.

### 6.2 Comunicación por API

1. El frontend hace una petición HTTP (`fetch`) a la API, por ejemplo `GET {API_URL}/api/v1/shipments/{tracking_id}`.
2. El **router** valida la entrada con un schema Pydantic y llama al **service**.
3. El service aplica la regla de negocio y usa el **repository** para obtener los datos.
4. El router devuelve JSON con la forma definida en `schemas/`.

**El contrato entre ambos sistemas son los schemas Pydantic.** FastAPI los publica automáticamente en `/docs` (Swagger UI), y ahí el equipo de frontend puede consultar qué enviar y qué va a recibir. Los tipos de TypeScript equivalentes viven en `packages/shared/types/` para que todas las apps de `uis/` usen las mismas formas de datos.

**Caso real del monorepo:** `uis/talent-pipeline-tracker/services/api.ts` ya obtiene la URL base de la variable `NEXT_PUBLIC_API_URL`. Si no la encuentra, usa la API del playground de 4Geeks (`/records`, `/records/{id}/notes`). Para migrarlo a nuestra API, el router `talent.py` mantendrá ese mismo contrato (mismas rutas y mismos campos JSON), y bastará con cambiar la variable a `http://localhost:8000/api/v1/talent`, **sin tocar el código del frontend**.

### 6.3 CORS

Como el frontend (`localhost:3000`) y la API (`localhost:8000`) tienen **orígenes distintos**, el navegador bloquea las peticiones si el backend no las autoriza explícitamente. Por eso `app/main.py` registrará el `CORSMiddleware` de FastAPI con una **lista blanca de orígenes**:

- **Desarrollo:** `http://localhost:3000`.
- **Producción:** solo los dominios reales de los frontends (sitio web, backoffice, portal público de seguimiento).
- **No se usará `allow_origins=["*"]`**. Abrir la API a cualquier origen permitiría que cualquier web consultara datos de clientes, envíos o empleados.
- La lista de orígenes **no se escribe en el código**: se lee de la variable de entorno `CORS_ORIGINS` desde `core/config.py`. Así podemos tener orígenes distintos por entorno sin cambiar el código.

### 6.4 Variables de entorno

Cada sistema tiene su propio archivo `.env` (que **nunca** se sube a Git) y un `.env.example` (que **sí** se sube y documenta qué variables hacen falta, sin valores secretos):

| Sistema | Archivo | Variables principales |
| :--- | :--- | :--- |
| Backend | `services/api/.env` | `ENVIRONMENT`, `DATABASE_URL`, `CORS_ORIGINS`, claves de las APIs de transportistas (`UPS_API_KEY`, `SEUR_API_KEY`...), credenciales del SGA de Los Ángeles y del ERP |
| Frontend | `uis/<app>/.env.local` | `NEXT_PUBLIC_API_URL` (URL base de la API) |

- `core/config.py` es el **único** lugar del backend que lee variables de entorno. El resto del código importa la configuración desde ahí.
- En el frontend, todo lo que lleva el prefijo `NEXT_PUBLIC_` **termina visible en el navegador**. Por eso en el frontend solo va la URL de la API y **nunca** claves secretas. Las claves de transportistas y bases de datos solo existen en el backend.

---

## 7. Riesgos y Puntos de Atención

| # | Riesgo | Qué puede salir mal en TrackFlow | Cómo lo prevenimos |
| :--- | :--- | :--- | :--- |
| 1 | **Lógica de negocio dentro de los routers** | Si alguien escribe el motor de selección de transportistas o las reglas de devoluciones directamente en el endpoint, ese código queda **acoplado a HTTP**: no se puede probar sin levantar el servidor ni reutilizar desde el informe semanal automático. Cambiar una regla obliga a tocar varios endpoints. | Regla de revisión en los PR: un router solo valida, llama a un service y responde. Toda regla va en `services/` y tiene su test en `tests/`. |
| 2 | **Schemas Pydantic dispersos o duplicados** | Si cada desarrollador define su propio modelo de "envío" en su router, acabamos con 3 versiones distintas del mismo objeto. El frontend recibe campos diferentes según el endpoint, aparecen errores `422` inesperados y `/docs` deja de ser fiable como contrato. | Un único archivo de schemas por dominio en `schemas/`. Separar siempre los schemas de entrada y salida (`ShipmentCreate`, `ShipmentResponse`) de los modelos de persistencia (`models/`). Mantener sincronizados los tipos de `packages/shared/`. |
| 3 | **Gestión de secretos en dos países** | Hay credenciales de 8 transportistas, de dos SGA y del ERP, repartidas entre Los Ángeles y Zaragoza. **Hoy el `.gitignore` de la raíz no excluye `.env` ni `.venv/`**: un solo `git add .` subiría claves reales a GitHub. También es fácil usar por error la clave de producción de EE. UU. en el entorno de España, o pasar un secreto al frontend con el prefijo `NEXT_PUBLIC_`. | Antes del primer commit del backend, añadir al `.gitignore` las entradas `.env`, `.env.local`, `.venv/`, `__pycache__/` y `*.pyc`. Mantener `.env.example` actualizado. Nombrar las variables por país cuando corresponda (`DHL_US_API_KEY`, `DHL_ES_API_KEY`). Los secretos solo se leen en `core/config.py`. |
| 4 | **CORS mal configurado** | Con `allow_origins=["*"]` cualquier web externa puede leer datos de clientes y envíos. En el extremo contrario, si olvidamos añadir el dominio del portal público de seguimiento, los destinatarios ven la página rota en producción aunque la API funcione. | Lista blanca de orígenes en `CORS_ORIGINS`, revisada en cada despliegue y cada vez que se crea una app nueva en `uis/`. |
| 5 | **Importaciones circulares y archivos que crecen sin control** | En un monolito con 9 dominios, `shipment_service` puede necesitar `carrier_scoring_service` y viceversa. Python falla al arrancar (`ImportError`) y el error es difícil de rastrear. Además, `domain_models.py` puede pasar de 500 líneas. | Importaciones absolutas ordenadas según PEP8. Si dos services se necesitan entre sí, se extrae la parte común a un tercer módulo. Dividir cualquier archivo que supere las ~150 líneas. |
| 6 | **Entornos no reproducibles** | Si alguien instala un paquete con `pip install` en lugar de `uv add`, la dependencia no queda en `pyproject.toml` ni en `uv.lock`. La API funciona en su máquina pero falla en la de un compañero o en el despliegue ("funciona en mi máquina"). | Gestionar dependencias solo con `uv add` y `uv remove`, y subir `pyproject.toml` y `uv.lock` siempre juntos en el mismo PR. Después de cada `git pull`, ejecutar `uv sync`. |
