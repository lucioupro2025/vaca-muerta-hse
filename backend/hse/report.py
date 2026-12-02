from __future__ import annotations

import json
import os

from .schemas import Detection, Finding, InspectionReport, Scenario

SEVERITY_WEIGHT = {"baja": 10, "media": 25, "alta": 50, "critica": 80}


def risk_score(detections: list[Detection]) -> int:
    if not detections:
        return 0
    weights = sorted((SEVERITY_WEIGHT[detection.severity] for detection in detections), reverse=True)
    base = weights[0]
    extra = sum(weights[1:])
    return min(100, int(base + extra * 0.3))


def risk_level(score: int) -> str:
    if score >= 70:
        return "critico"
    if score >= 45:
        return "alto"
    if score >= 20:
        return "medio"
    return "bajo"


def _mock_report(scenario: Scenario, detections: list[Detection], notes: str | None) -> InspectionReport:
    score = risk_score(detections)
    level = risk_level(score)
    findings = scenario.findings
    actions = []
    for finding in findings:
        if finding.recommendation not in actions:
            actions.append(finding.recommendation)
    categories = sorted({detection.category for detection in detections})
    summary = (
        f"Inspección de {scenario.asset} ({scenario.location}). "
        f"Se detectaron {len(detections)} hallazgo(s) en {', '.join(categories)}. "
        f"Nivel de riesgo {level} ({score}/100)."
    )
    if notes:
        summary += f" Nota del inspector: {notes}."
    return InspectionReport(
        scenario_id=scenario.id,
        title=scenario.title,
        summary=summary,
        risk_level=level,
        risk_score=score,
        detections=detections,
        findings=findings,
        recommended_actions=actions,
        generated_by="mock",
    )


def _llm_report(scenario: Scenario, detections: list[Detection], notes: str | None) -> InspectionReport:
    from openai import OpenAI

    client_kwargs = {}
    if os.getenv("OPENAI_BASE_URL"):
        client_kwargs["base_url"] = os.getenv("OPENAI_BASE_URL")
    client = OpenAI(**client_kwargs)
    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    detection_payload = [detection.model_dump() for detection in detections]
    prompt = (
        "Sos un especialista HSE de oil & gas en Vaca Muerta. "
        "A partir de las detecciones de una inspección robótica, redactá un reporte técnico en español rioplatense. "
        "Devolvé SOLO JSON con las claves: summary (string), recommended_actions (string[]). "
        f"Activo: {scenario.asset}. Ubicación: {scenario.location}. "
        f"Detecciones: {json.dumps(detection_payload, ensure_ascii=False)}. "
        f"Nota del inspector: {notes or 'sin nota'}."
    )

    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "Respondés únicamente con JSON válido."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.2,
    )
    content = response.choices[0].message.content or "{}"
    data = json.loads(content)
    score = risk_score(detections)
    level = risk_level(score)
    actions = data.get("recommended_actions") or [finding.recommendation for finding in scenario.findings]
    summary = data.get("summary") or f"Inspección de {scenario.asset} con riesgo {level} ({score}/100)."
    return InspectionReport(
        scenario_id=scenario.id,
        title=scenario.title,
        summary=summary,
        risk_level=level,
        risk_score=score,
        detections=detections,
        findings=scenario.findings,
        recommended_actions=actions,
        generated_by="llm",
    )


def generate_report(scenario: Scenario, detections: list[Detection], notes: str | None = None) -> InspectionReport:
    if os.getenv("OPENAI_API_KEY"):
        try:
            return _llm_report(scenario, detections, notes)
        except Exception:
            pass
    return _mock_report(scenario, detections, notes)
