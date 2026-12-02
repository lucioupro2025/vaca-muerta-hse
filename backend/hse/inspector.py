from __future__ import annotations

import time

from .schemas import Detection, Scenario


def detect(scenario: Scenario) -> list[Detection]:
    time.sleep(0.4)
    return scenario.detections


def top_severity(detections: list[Detection]) -> str:
    order = {"baja": 0, "media": 1, "alta": 2, "critica": 3}
    if not detections:
        return "baja"
    return max(detections, key=lambda detection: order[detection.severity]).severity
