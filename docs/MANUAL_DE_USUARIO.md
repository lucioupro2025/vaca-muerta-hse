# Manual de Usuario · HSE Inspection Agent

Guía de uso del software para el **operador HSE**, el **jurado** y quien dé la demo.

---

## 1. ¿Qué es este software?

**HSE Inspection Agent** recibe los hallazgos de una inspección de campo (dron, robot o cámara),
los evalúa con IA y devuelve un **reporte de Seguridad, Salud y Ambiente (HSE)** listo para actuar.

En vez de revisar imágenes a mano, el operador elige un activo, ejecuta la inspección y obtiene:

- qué se detectó y con qué **confianza**;
- la **severidad** de cada detección;
- un **nivel de riesgo** consolidado (bajo → crítico);
- **acciones recomendadas** con referencia normativa.

> Importante: esta versión usa **detecciones simuladas** para la demo. El reporte es real en estructura
> y lógica, pero no reemplaza una inspección física ni un juicio profesional en producción.

---

## 2. Antes de empezar

Necesitás que el sistema esté corriendo. Hay dos formas:

- **En Vercel (recomendado):** abrí la URL del proyecto (`https://tu-proyecto.vercel.app`). Frontend y API comparten el mismo dominio.
- **En local:** backend en `http://localhost:8000` (terminal 1) y esta interfaz en `http://localhost:3000` (terminal 2).

Si no sabés levantarlo en local, seguí la sección *Instalación y ejecución* del `README.md`.

Verificación rápida: si en la barra de estado ves `SYS ONLINE` y en el manifiesto aparecen los activos, está todo bien.

---

## 3. La pantalla principal

La interfaz imita una **consola de control room (SCADA)**:

```
┌─────────────────────────────────────────────────────────────┐
│  Franja de peligro                                           │
│  Marca + título        SYS · MODE · TC · REC                 │
├───────────────────┬─────────────────────────────────────────┤
│  Manifiesto de    │  Feed CAM · DRON/ROBOT (HUD + cajas)     │
│  activos (01–06)  │  ─────────────────────────────────────  │
│                   │  Reporte HSE (riesgo, 01/02/03)          │
│  [ Ejecutar ]     │                                          │
└───────────────────┴─────────────────────────────────────────┘
```

- **Barra de estado (arriba a la derecha):**
  - `SYS`: estado del sistema (`ONLINE`).
  - `MODE`: `MOCK` (plantillas) o `LLM` (modelo de lenguaje), según el último reporte.
  - `TC`: timecode UTC en vivo.
  - `REC`: indicador rojo parpadeante.
- **Manifiesto de activos (izquierda):** lista numerada de escenarios. El activo elegido se marca con una barra amarilla. Debajo está el botón **EJECUTAR INSPECCIÓN**.
- **Consola (derecha):**
  - **Feed CAM · DRON/ROBOT** con HUD: `REC`, `CH-01 EO/IR`, timecode, `SIM`, cruceta, esquinas de encuadre, grano/scanlines y cajas de detección.
  - **Readout** debajo del feed: activo, ubicación y descripción.
  - **Controles del feed:** `CARGAR VIDEO` reproduce un archivo local (no se sube al servidor) y `VIDEO DEMO` vuelve al clip de muestra.
  - **Reporte HSE**: tarjeta de riesgo + secciones `01 Detecciones`, `02 Hallazgos`, `03 Acciones`.

---

## 4. Cómo ejecutar una inspección (paso a paso)

1. **Elegí un activo** en el manifiesto izquierdo. Se marca con barra amarilla.
2. Revisá el **feed**: HUD con `REC`, timecode, cruceta y la lectura del activo debajo.
3. Hacé clic en **EJECUTAR INSPECCIÓN**.
   - Aparece un **haz de escaneo** y el cartel `ANALIZANDO FRAME…`.
4. Esperá uno o dos segundos. Se dibujan las **cajas de detección** sobre el frame y se despliega el **reporte HSE**.
5. Leé de arriba a abajo: riesgo → detecciones → hallazgos → acciones.
6. Para inspeccionar otro activo, elegí otro escenario y repetí.

---

## 5. Cómo leer el reporte

### 5.1 Cabecera del reporte

- **Título del activo:** qué se inspeccionó.
- **Resumen:** texto generado (mock o LLM) con el contexto y el nivel de riesgo.
- **Tarjeta de riesgo (derecha):** muestra `NIVEL DE RIESGO`, el nivel, el **score 0–100** y un **medidor segmentado** (10 barras) con color.

| Nivel     | Score   | Color  | Interpretación                                     |
| --------- | ------- | ------ | -------------------------------------------------- |
| Bajo      | 0–19    | Verde  | Condición normal, seguimiento rutinario.           |
| Medio     | 20–44   | Amarillo | Requiere atención en el corto plazo.             |
| Alto      | 45–69   | Naranja | Acción prioritaria; riesgo operativo relevante.   |
| Crítico   | 70–100  | Rojo   | Detener la operación y actuar de inmediato.        |

### 5.2 Detecciones

Cada tarjeta de detección muestra:

- **Etiqueta:** qué se detectó (ej. “Emisión de gas CH4”).
- **Severidad:** Baja / Media / Alta / Crítica (color).
- **Categoría:** Seguridad, Salud o Ambiente.
- **Confianza:** porcentaje que indica qué tan seguro está el modelo.
- **Evidencia:** la señal que sustenta la detección (ej. “Sensor CH4 en 52 %LEL”).

> Las detecciones también se dibujan como **cajas sobre el feed**, con etiqueta y % de confianza; el color corresponde a la severidad.

> Regla práctica: **severidad alta + confianza alta** = lo primero que mirás.

### 5.3 Hallazgos y acciones

Cada hallazgo trae:

- **Título** y **severidad**;
- **Descripción** del problema;
- **Acción** recomendada (línea en amarillo);
- **Referencia** normativa o procedimiento (ej. OSHA 1910.146, API 570).

### 5.4 Acciones recomendadas

Lista numerada y consolidada con los pasos a seguir, en orden sugerido.

### 5.5 Origen del reporte

Al pie: **`FUENTE: LLM`** si se usó un modelo de lenguaje, o **`FUENTE: MOCK`** si se usaron
plantillas. También aparece en `MODE` (arriba a la derecha) y en el panel-bar del reporte.
Para la demo, ambos son válidos; el mock es más predecible.

---

## 6. Los escenarios disponibles

| # | Escenario                              | Activo                          | Qué representa                                          |
| - | -------------------------------------- | ------------------------------- | ------------------------------------------------------- |
| 1 | Fuga de gas en wellhead                | Pozo VMB-1042 · Loma Campana    | Emisión de metano y brida sin sello.                    |
| 2 | Derrame de agua de producción          | Planta de tratamiento VMB-2     | Mancha fuera de pileta hacia drenaje pluvial.           |
| 3 | Operario sin protección adecuada       | Área de válvulas · Pad 2        | Falta de antiparras y guantes no aptos.                 |
| 4 | Corrosión avanzada en línea de flujo   | Pozo VMB-0871                   | Pérdida de espesor y posible fuga incipiente.           |
| 5 | Atmósfera peligrosa en espacio confinado | Tanque de separación VMB-3    | H2S elevado y oxígeno por debajo de 19.5 %.             |
| 6 | Extintor vencido y bloqueo inadecuado  | Sala de bombas · VMB-2          | Extintor vencido y equipo sin LOTO.                     |

---

## 7. Guion sugerido para la demo (3 minutos)

1. **Contexto (20 s):** “En Vaca Muerta una inspección manual expone gente y tarda. Este agente prioriza el riesgo.”
2. **Escenario (20 s):** elegí *Fuga de gas en wellhead* y mostrá el feed con su HUD.
3. **Ejecución (30 s):** clic en EJECUTAR INSPECCIÓN; dejá ver el haz de escaneo.
4. **Resultado (60 s):** mostrá las cajas sobre el frame, el medidor de riesgo, detecciones con evidencia y confianza.
5. **Acción (40 s):** leé una acción recomendada y su referencia normativa.
6. **Cierre (30 s):** “Pasa de horas de revisión a segundos de priorización, sin exponer personal.”

Consejo: tené un **video de respaldo** de esta misma demo por si falla la red o el proyector.

---

## 8. Preguntas frecuentes

**¿Necesito internet para usarlo?**
No si está en modo mock. El backend y el frontend corren en local. El modo LLM sí requiere conexión.

**¿Por qué dice “modo mock”?**
Porque no hay una API key de LLM configurada (o el LLM falló). El reporte se arma con plantillas
determinísticas. Es lo recomendado para una demo estable.

**¿Por qué el feed dice “SIM”?**
Porque el video es **simulado** para la demo: es una escena generada por CSS con HUD y las cajas se
ubican en posiciones fijas. Con visión real, el frame y las cajas vendrían del modelo de detección.

**¿Puedo usar mi propio video?**
Sí: en el feed, `CARGAR VIDEO` abre un archivo local (MP4/WebM) y lo reproduce en el panel. No se sube al servidor, así que no tiene límite de tamaño de Vercel. `VIDEO DEMO` vuelve al clip de muestra. Las cajas siguen siendo simuladas por ahora.

**¿Puedo subir una imagen real?**
La API tiene un endpoint para eso (`/api/inspect/upload`), pero la interfaz actual todavía no lo expone.
Ver “Conectar visión real” en el `README.md`.

**¿Los datos son reales?**
Son **sintéticos y realistas**, armados para la demo. No corresponden a activos reales.

**¿Reemplaza a un inspector?**
No. Asiste y prioriza; la decisión y la validación final son humanas.

---

## 9. Solución de problemas

| Problema                              | Causa probable                     | Solución                                                     |
| ------------------------------------- | ---------------------------------- | ------------------------------------------------------------ |
| “No se pudo conectar con la API”      | Backend apagado                    | Levantá uvicorn en `:8000` (local) o revisá el deploy en Vercel. |
| No aparece ningún escenario           | Backend sin responder              | Verificá `/health` en el navegador o en `/docs`.             |
| El botón no responde                  | Inspección en curso o sin escenario | Esperá a que termine y asegurate de tener un escenario elegido. |
| La página queda en “Procesando…”      | Backend caído a mitad de request   | Revisá la consola del backend y reintentá.                   |
| Todo anda lento                       | Primer arranque / red               | Esperá unos segundos; en la demo usá modo mock.              |

---

## 10. Glosario

- **HSE:** Health, Safety & Environment (Salud, Seguridad y Ambiente).
- **Wellhead / cabezal:** equipo en la boca del pozo que controla la producción.
- **Agua de producción:** agua que sale junto con el petróleo/gas y debe tratarse.
- **Produced water:** sinónimo de agua de producción.
- **CH4:** metano, gas principal del gas natural; su fuga es un riesgo ambiental y de seguridad.
- **H2S:** sulfuro de hidrógeno, gas tóxico presente en algunos crudos/gas.
- **%LEL:** porcentaje del límite inferior de explosividad.
- **EPP:** Equipo de Protección Personal (casco, antiparras, guantes, etc.).
- **LOTO:** Lockout/Tagout, bloqueo y etiquetado de energía peligrosa.
- **Espacio confinado:** recinto con acceso limitado y ventilación insuficiente (tanques, cámaras).
- **Severidad:** gravedad potencial de un hallazgo.
- **Score de riesgo:** número 0–100 que consolida las severidades detectadas.
- **Mock:** modo simulado/determinístico, sin depender de un LLM.
- **LLM:** modelo de lenguaje grande usado para redactar el resumen y las acciones.
- **SIM:** feed simulado para la demo (no es video real).
- **HUD:** capa de datos sobre el feed (REC, timecode, cruceta, cajas).
- **bbox:** caja delimitadora de una detección (x, y, ancho, alto) para dibujarla sobre el frame.

---

## 11. Soporte y siguiente paso

- Documentación técnica y de despliegue: [`../README.md`](../README.md).
- Para sumar visión real (YOLO): ver la sección *Conectar visión real* del README.
- Para desplegar: todo en un solo proyecto Vercel (Next.js + función Python). Ver *Desplegar en Vercel* del README.
