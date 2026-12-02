# Vaca Muerta Build · HSE Inspection Agent

Inspección autónoma con visión e IA para **Seguridad, Salud y Ambiente (HSE)** en Vaca Muerta.

Un agente recibe los hallazgos de una inspección (dron/robot/cámara), calcula el nivel de riesgo y
genera un reporte HSE accionable: qué se detectó, con qué evidencia, qué severidad tiene y qué hacer.
Funciona sin LLM (modo mock, determinístico) y lo usa si está configurado.

Todo corre **en un solo proyecto desplegado en Vercel**: Next.js para la UI y una función Python
(FastAPI vía Mangum) para la API.

> Manual de uso paso a paso para el operador: [`docs/MANUAL_DE_USUARIO.md`](docs/MANUAL_DE_USUARIO.md)

---

## Qué hace

- Lista **escenarios de inspección** de activos típicos de Vaca Muerta.
- Ejecuta una **inspección simulada** (detecciones con confianza, categoría, severidad y evidencia).
- Calcula un **score de riesgo (0–100)** y su nivel: bajo / medio / alto / crítico.
- Genera **hallazgos** con descripción, acción recomendada y referencia normativa.
- Redacta el resumen y las acciones con **LLM** (opcional) o con plantillas (**mock**).
- Expone todo por API y lo muestra en una **consola industrial** (estética SCADA) con feed HUD.

## Interfaz (consola industrial)

La UI está pensada como una consola de control room (SCADA), no como un dashboard genérico:

- **Franja de peligro** y **barra de estado**: `SYS`, `MODE` (MOCK/LLM), `TC` (reloj UTC en vivo) y `REC`.
- **Manifiesto de activos** (izquierda): lista numerada de escenarios; el activo elegido se marca con barra amarilla.
- **Feed CAM · DRON/ROBOT**: HUD con `REC`, canal `CH-01 EO/IR`, timecode, cruceta, esquinas de encuadre, grano/scanlines y haz de escaneo durante el análisis.
- **Cajas de detección** sobre el frame: color y etiqueta según severidad, con % de confianza.
- **Reporte HSE**: riesgo con medidor segmentado y secciones `01 Detecciones`, `02 Hallazgos`, `03 Acciones`.

> El feed es **simulado** para la demo (marcado `SIM`): la escena es CSS y las cajas se ubican en posiciones fijas. Con visión real se dibujan usando `bbox`.

> Video de demo (`public/feed/refinery.mp4`): clip libre de Mixkit, usado solo como muestra. Podés cargar tu propio video desde la UI sin subirlo al servidor.

## Arquitectura

Un solo proyecto Vercel:

```
┌─────────────────────────────────────────────────────────────┐
│                        Proyecto Vercel                       │
│                                                              │
│  ┌──────────────────────┐        ┌────────────────────────┐  │
│  │  Next.js (app/)      │  HTTP  │  Python Function        │  │
│  │  UI de inspección    │ ─────► │  api/index.py           │  │
│  │  /api/* → rewrite    │        │  FastAPI + Mangum       │  │
│  └──────────────────────┘        │  backend/hse/*          │  │
│                                  └────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

- El frontend llama rutas relativas `/api/...` (mismo origen).
- En producción, `vercel.json` rutea `/api/*` a `api/index.py`.
- En desarrollo, `next.config.js` proxya `/api/*` a `http://127.0.0.1:8000`.

## Estructura del proyecto

```
vacamuerta-hse/
├── app/                     UI Next.js (App Router)
│   ├── page.js              Pantalla de inspección
│   ├── layout.js
│   └── globals.css
├── api/
│   └── index.py             Entrada serverless: FastAPI envuelto con Mangum
├── backend/
│   └── hse/
│       ├── main.py          API FastAPI (endpoints, CORS, histórico)
│       ├── schemas.py       Modelos Pydantic
│       ├── data.py          6 escenarios HSE con detecciones y hallazgos
│       ├── inspector.py     Detección (simulada; punto de entrada para YOLO)
│       └── report.py        Scoring de riesgo + reporte (mock o LLM)
├── docs/
│   └── MANUAL_DE_USUARIO.md
├── requirements.txt         Dependencias Python
├── package.json             Dependencias Next.js
├── next.config.js           Proxy de /api en desarrollo
├── vercel.json              Rewrites + includeFiles para la función Python
├── .env.example
└── README.md
```

## Requisitos

- Python 3.10+ (Vercel usa 3.12; probado local con 3.14)
- Node.js 18+ (probado con 24)
- Opcional: una API key de OpenAI (o un endpoint compatible) para el modo LLM

## Instalación y ejecución en local

### 1) Instalar dependencias

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
npm install
```

En Windows ya existe un venv en `backend/.venv`; podés reutilizarlo:

```powershell
.\backend\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 2) Levantar el backend (terminal 1)

```powershell
.\backend\.venv\Scripts\python.exe -m uvicorn hse.main:app --app-dir backend --reload --port 8000
```

- Sin `OPENAI_API_KEY` el reporte se genera en **modo mock** (determinístico, ideal para demo).
- Con `OPENAI_API_KEY` el resumen y las acciones los redacta el LLM. Si el LLM falla, vuelve solo a mock.
- Documentación interactiva: http://localhost:8000/docs

### 3) Levantar el frontend (terminal 2)

```powershell
npm run dev
```

Abrí http://localhost:3000. El frontend llama `/api/...` y Next lo proxyá al backend en `:8000`.

## Variables de entorno

Copiá `.env.example` a `.env` (o configuralas en Vercel → Settings → Environment Variables).

| Variable          | Obligatoria | Descripción                                         |
| ----------------- | ----------- | --------------------------------------------------- |
| `OPENAI_API_KEY`  | No          | Si está, activa el modo LLM. Si no, usa mock.        |
| `OPENAI_MODEL`    | No          | Modelo a usar. Por defecto `gpt-4o-mini`.            |
| `OPENAI_BASE_URL` | No          | Endpoint compatible (para otros proveedores).        |

No hace falta `NEXT_PUBLIC_API_URL`: la API es del mismo origen (`/api`).

## API

| Método | Ruta                   | Descripción                                              |
| ------ | ---------------------- | -------------------------------------------------------- |
| GET    | `/health`              | Estado del servicio y si el LLM está configurado.         |
| GET    | `/api/scenarios`       | Lista de escenarios de inspección.                        |
| POST   | `/api/inspect`         | Ejecuta inspección. Body: `{ "scenario_id", "notes"? }`.  |
| POST   | `/api/inspect/upload`  | Igual, multipart: `file`, `scenario_id`, `notes`.         |
| GET    | `/api/history`         | Últimas 20 inspecciones (en memoria; efímero en Vercel).  |

Ejemplo:

```bash
curl -X POST http://localhost:3000/api/inspect \
  -H "Content-Type: application/json" \
  -d '{"scenario_id":"fuga-gas-wellhead"}'
```

## Escenarios incluidos

| id                        | Escenario                                | Eje principal |
| ------------------------- | ---------------------------------------- | ------------- |
| `fuga-gas-wellhead`       | Fuga de gas CH4 en cabezal               | Ambiente      |
| `derrame-producida`       | Derrame de agua de producción            | Ambiente      |
| `operario-sin-epp`        | Operario sin protección adecuada         | Seguridad     |
| `corrosion-linea`         | Corrosión avanzada en línea de flujo     | Seguridad     |
| `h2s-espacio-confinado`   | Atmósfera peligrosa en espacio confinado | Salud         |
| `extintor-bloqueo`        | Extintor vencido y bloqueo sin LOTO      | Seguridad     |

## Cómo se calcula el riesgo

Cada detección tiene una severidad con un peso: `baja=10`, `media=25`, `alta=50`, `critica=80`.
El score toma la severidad máxima y le suma un 30 % del resto, con tope en 100:

| Score  | Nivel     |
| ------ | --------- |
| 0–19   | bajo      |
| 20–44  | medio     |
| 45–69  | alto      |
| 70–100 | crítico   |

## Cómo funciona el deploy en Vercel

- `api/index.py` importa la app FastAPI (`backend/hse/main.py`) y la expone como `handler = Mangum(app)`.
- `vercel.json`:
  - `includeFiles: "backend/**"` empaqueta el código Python junto a la función.
  - rewrite `/api/(.*)` → `/api/index` para que FastAPI reciba las rutas `/api/...`.
- `next.config.js` solo proxya `/api` a `localhost:8000` en desarrollo; en producción no hace nada.

## Desplegar en Vercel

1. Subí el repo a GitHub (o usá `vercel` CLI).
2. Importá el proyecto en Vercel. Detecta **Next.js** automáticamente y la función Python en `api/`.
3. (Opcional) Cargá `OPENAI_API_KEY` en Environment Variables. Sin ella funciona en mock.
4. Deploy. La app queda en `https://tu-proyecto.vercel.app`.

No se necesita VPS, Docker ni servidor propio para esta versión.

## Demo (3 minutos)

1. Elegí un escenario (ej. fuga de gas en wellhead) y mostrá el feed con su HUD (REC, timecode, cruceta).
2. Ejecutá la inspección: haz de escaneo y, al terminar, cajas de detección sobre el frame.
3. Mostrá el riesgo calculado (medidor), los hallazgos con acción y referencia normativa.
4. Cerrá con el impacto: prioriza el trabajo de HSE y reduce exposición del personal.

## Solución de problemas

| Síntoma                                   | Causa probable                          | Solución                                             |
| ----------------------------------------- | --------------------------------------- | ---------------------------------------------------- |
| "No se pudo conectar al backend"          | Backend apagado                         | Levantá uvicorn en `:8000` y recargá.                |
| El reporte dice "modo mock"               | No hay `OPENAI_API_KEY` o falló el LLM  | Es esperado; agregá la key si querés LLM.            |
| Puerto ocupado                            | Otro proceso en 8000/3000               | Cambiá el puerto del backend y actualizá `next.config.js`. |
| En Vercel `/api/*` da 404                 | Función o rewrite mal configurados      | Revisá `vercel.json` y `api/index.py`.               |
| La demo tiene que correr sin internet     | Dependencia de LLM/red                   | Usá modo mock y un video de respaldo.                |

## Conectar visión real (opcional)

`backend/hse/inspector.py` devuelve hoy las detecciones del escenario (simuladas).
Para usar un modelo real: cargá un YOLO entrenado (EPP, gas, corrosión, derrames) y reemplazá
`detect()` para que devuelva objetos `Detection` a partir de la imagen, completando `bbox`.

En el front (`app/page.js`), hoy las cajas usan posiciones fijas (`BOX_POSITIONS`). Con visión real,
dibujalas con `detection.bbox` (coordenadas relativas al frame). Para modelos pesados conviene mover
solo el backend a un VPS; el resto del pipeline no cambia.

## Próximos pasos sugeridos

- Sumar carga de imagen al front y usar `/api/inspect/upload`.
- Persistir histórico en Postgres/KV (en Vercel el histórico en memoria es efímero).
- Agregar firma/verificación del reporte (ADN de agentes con verificación independiente).

## Documentación

- [`docs/MANUAL_DE_USUARIO.md`](docs/MANUAL_DE_USUARIO.md) — manual de uso para el operador y guía de demo.
