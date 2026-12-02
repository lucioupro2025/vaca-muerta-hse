from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field

Category = Literal["Seguridad", "Salud", "Ambiente"]
Severity = Literal["baja", "media", "alta", "critica"]
RiskLevel = Literal["bajo", "medio", "alto", "critico"]


class BoundingBox(BaseModel):
    x: float
    y: float
    w: float
    h: float


class Detection(BaseModel):
    label: str
    confidence: float = Field(ge=0, le=1)
    category: Category
    severity: Severity
    bbox: Optional[BoundingBox] = None
    evidence: str = ""


class Finding(BaseModel):
    title: str
    category: Category
    severity: Severity
    description: str
    recommendation: str
    reference: str = ""


class InspectionReport(BaseModel):
    scenario_id: Optional[str] = None
    title: str
    summary: str
    risk_level: RiskLevel
    risk_score: int = Field(ge=0, le=100)
    detections: list[Detection] = []
    findings: list[Finding] = []
    recommended_actions: list[str] = []
    generated_by: str = "mock"


class Scenario(BaseModel):
    id: str
    title: str
    asset: str
    location: str
    description: str
    frame: str
    detections: list[Detection]
    findings: list[Finding]


class InspectRequest(BaseModel):
    scenario_id: str
    notes: Optional[str] = None
