from __future__ import annotations

import os
import time
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from . import data, inspector, report
from .schemas import InspectRequest, InspectionReport

load_dotenv()

app = FastAPI(title="Vaca Muerta Build · HSE Inspection Agent", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

HISTORY: list[dict] = []


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "llm_configured": bool(os.getenv("OPENAI_API_KEY")),
        "version": app.version,
    }


@app.get("/api/scenarios")
def list_scenarios() -> list[dict]:
    return [
        {
            "id": scenario.id,
            "title": scenario.title,
            "asset": scenario.asset,
            "location": scenario.location,
            "description": scenario.description,
            "frame": scenario.frame,
        }
        for scenario in data.list_scenarios()
    ]


@app.post("/api/inspect", response_model=InspectionReport)
def inspect(payload: InspectRequest) -> InspectionReport:
    return _run(payload.scenario_id, payload.notes)


@app.post("/api/inspect/upload", response_model=InspectionReport)
async def inspect_upload(
    file: UploadFile = File(...),
    scenario_id: str = Form("fuga-gas-wellhead"),
    notes: str = Form(""),
) -> InspectionReport:
    await file.read()
    return _run(scenario_id, notes or None)


@app.get("/api/history")
def history() -> list[dict]:
    return list(reversed(HISTORY[-20:]))


def _run(scenario_id: str, notes: str | None) -> InspectionReport:
    scenario = data.get_scenario(scenario_id)
    if scenario is None:
        raise HTTPException(status_code=404, detail="Escenario no encontrado")
    detections = inspector.detect(scenario)
    result = report.generate_report(scenario, detections, notes)
    HISTORY.append(
        {
            "scenario_id": result.scenario_id,
            "title": result.title,
            "risk_level": result.risk_level,
            "risk_score": result.risk_score,
            "generated_by": result.generated_by,
            "at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return result
