# Estado del proyecto — retomar

Última actualización: 2026-12-02
Repo: https://github.com/lucioupro2025/vaca-muerta-hse
Último commit: `71b0fd1` — "Agrega video demo y carga de video local al feed"
Deploy: Vercel (proyecto único, framework Next.js, root `.`)

## Contexto

- Hackathon **Vaca Muerta Build**, 9 dic 2026, Neuquén (Polo Científico Tecnológico).
- Idea: agente **HSE** que recibe hallazgos de inspección (dron/robot), calcula riesgo y genera reporte accionable.
- Todo corre en **Vercel**: Next.js (front) + FastAPI vía Mangum en `api/index.py`.
- Usuario: Elucio (técnico en robótica). Diferencial a mostrar: sensores/telemetría/visión.

## Qué está hecho

- UI consola industrial (SCADA): statusbar, manifiesto, feed con HUD, cajas, medidor de riesgo, secciones 01/02/03.
- 6 escenarios: `fuga-gas-wellhead`, `derrame-producida`, `operario-sin-epp`, `corrosion-linea`, `h2s-espacio-confinado`, `extintor-bloqueo`.
- Scoring de riesgo + reporte (mock, o LLM si hay `OPENAI_API_KEY`).
- Historial en memoria (`/api/history`, **efímero** en Vercel).
- Feed con **video real local**: `public/feed/refinery.mp4` (clip libre de Mixkit) + botones `CARGAR VIDEO` (archivo local, no se sube) y `VIDEO DEMO`.
- Cajas de detección siguen siendo **simuladas** (posiciones fijas `BOX_POSITIONS`), aparecen tras inspeccionar.
- Docs: `README.md` y `docs/MANUAL_DE_USUARIO.md` actualizados.

## Cómo correr local

Backend (venv ya creado en `backend/.venv`):

```powershell
.\backend\.venv\Scripts\python.exe -m uvicorn hse.main:app --app-dir backend --reload --port 8000
```

Front (proxy `/api` → `127.0.0.1:8000` solo en dev):

```powershell
npm run dev
```

Build de producción: `npm run build` y `npm run start -- -p 3001`.

Verificación rápida: `GET /health`, `/api/scenarios`; `derrame-producida` → score 95 (critico).

## Pendientes / próximos pasos

1. Verificar deploy de Vercel tras `71b0fd1` y que el video cargue en producción.
2. Probar `CARGAR VIDEO` con un clip propio (MP4/WebM).
3. (Opcional) Cajas temporizadas por timestamp o `bbox` real por escenario.
4. (Opcional) Visión real: `onnxruntime-web` en el navegador o YOLO en VPS. **No** subir video al serverless (límite ~4.5 MB).
5. (Opcional) Persistir historial (Vercel KV / Postgres) — hoy es en memoria.
6. Ensayar guion de demo (2–3 min): ver `docs/MANUAL_DE_USUARIO.md` sección 7.
7. Confirmar inscripción/requisitos del hackathon (cierre 2 dic).

## Decisiones y restricciones

- Descartado **n8n** (riesgo de fallo en vivo) y **VPS** (todo Vercel).
- Función serverless: cuerpo ~4.5 MB → el video se reproduce **client-side**.
- `ffmpeg` **no** instalado; sin transcodificación.
- Carpeta backend renombrada a `backend/hse/` para no chocar con `app/` de Next.
- `vercel.json`: `includeFiles: backend/**` + rewrites `/api/(.*)` y `/health` → `/api/index`.
- `next.config.js`: proxy `/api` solo si `NODE_ENV=development`.
- `OPENAI_API_KEY` es opcional; sin ella el reporte sale en modo mock. **No** commitear claves.

## Mapa de archivos

- `app/page.js` — UI/estado, feed, video, HUD, cajas, llamadas a la API.
- `app/globals.css` — tema industrial y estilos del feed.
- `api/index.py` — entrypoint serverless (Mangum).
- `backend/hse/` — `main.py` (API), `data.py` (escenarios), `report.py` (riesgo/reporte), `inspector.py` (detección simulada), `schemas.py`.
- `public/feed/refinery.mp4` — video demo.
- `README.md`, `docs/MANUAL_DE_USUARIO.md` — documentación.

## Cómo retomar

1. `git pull` y revisar `git log --oneline -5`.
2. Leer este archivo y `docs/MANUAL_DE_USUARIO.md`.
3. Levantar backend + front y abrir `http://localhost:3000`.
