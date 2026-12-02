from __future__ import annotations

from .schemas import Detection, Finding, Scenario

SCENARIOS: list[Scenario] = [
    Scenario(
        id="fuga-gas-wellhead",
        title="Fuga de gas en wellhead",
        asset="Pozo VMB-1042 · Loma Campana",
        location="Pad 4, sector norte",
        description="Inspección con dron sobre el cabezal. El sensor detecta metano por encima del umbral y se observa una pluma en la brida superior.",
        frame="wellhead-ch4",
        detections=[
            Detection(
                label="Emisión de gas CH4",
                confidence=0.93,
                category="Ambiente",
                severity="alta",
                bbox=None,
                evidence="Sensor CH4 en 52 %LEL y pluma visible en brida del cabezal.",
            ),
            Detection(
                label="Brida sin sello visible",
                confidence=0.81,
                category="Seguridad",
                severity="media",
                evidence="Acople superior con separación y ausencia de sello.",
            ),
        ],
        findings=[
            Finding(
                title="Emisión de metano en cabezal",
                category="Ambiente",
                severity="alta",
                description="Fuga de gas en la brida superior del wellhead con concentración sostenida sobre el umbral operativo.",
                recommendation="Aislar el pozo, ventilar el área, reemplazar sello de brida y notificar a HSE y Ambiente.",
                reference="API 11 / ISO 16530 · control de emisiones fugitivas",
            ),
            Finding(
                title="Integridad de brida comprometida",
                category="Seguridad",
                severity="media",
                description="La brida muestra separación y falta de sello, condición que puede agravar la fuga.",
                recommendation="Torque de brida según especificación y verificación de integridad antes de reanudar.",
                reference="API 6A",
            ),
        ],
    ),
    Scenario(
        id="derrame-producida",
        title="Derrame de agua de producción",
        asset="Planta de tratamiento VMB-2",
        location="Pileta de almacenamiento, sector este",
        description="Sobre vuelo de inspección se observa acumulación de líquido alrededor de la pileta y una mancha que avanza hacia el drenaje pluvial.",
        frame="produced-water-spill",
        detections=[
            Detection(
                label="Mancha de agua de producción",
                confidence=0.9,
                category="Ambiente",
                severity="critica",
                evidence="Superficie líquida fuera de la pileta, con dirección al drenaje pluvial.",
            ),
            Detection(
                label="Pileta con nivel excedido",
                confidence=0.78,
                category="Ambiente",
                severity="alta",
                evidence="Nivel por encima de la cota de rebalse.",
            ),
        ],
        findings=[
            Finding(
                title="Derrame de agua de producción",
                category="Ambiente",
                severity="critica",
                description="Derrame activo con potencial de alcanzar el drenaje pluvial y el suelo del sector.",
                recommendation="Contener con barreras, detener el aporte, recuperar volumen y activar protocolo de derrame.",
                reference="PWS · manejo de agua de producción",
            ),
            Finding(
                title="Rebalse de pileta",
                category="Ambiente",
                severity="alta",
                description="Nivel excedido en la pileta de almacenamiento, causa probable del derrame.",
                recommendation="Bajar nivel de forma controlada y verificar instrumentación de nivel.",
                reference="Matriz ambiental de la planta",
            ),
        ],
    ),
    Scenario(
        id="operario-sin-epp",
        title="Operario sin protección adecuada",
        asset="Área de válvulas · Pad 2",
        location="Zona de maniobra",
        description="La cámara de seguridad detecta a un operario en la zona de maniobra sin protección ocular y con guantes inadecuados durante una tarea en válvulas.",
        frame="ppe-missing",
        detections=[
            Detection(
                label="Sin protección ocular",
                confidence=0.88,
                category="Seguridad",
                severity="alta",
                evidence="Operario manipulando válvula sin antiparras.",
            ),
            Detection(
                label="Guantes inadecuados para tarea",
                confidence=0.72,
                category="Seguridad",
                severity="media",
                evidence="Guantes livianos en tarea con riesgo de corte y productos.",
            ),
        ],
        findings=[
            Finding(
                title="EPP ocular incompleto",
                category="Seguridad",
                severity="alta",
                description="Operario expuesto a salpicaduras y partículas durante maniobra de válvulas.",
                recommendation="Detener la tarea, proveer antiparras y reforzar la charla de EPP.",
                reference="Matriz de EPP · procedimiento de maniobra",
            ),
            Finding(
                title="Guantes no aptos para la tarea",
                category="Seguridad",
                severity="media",
                description="Guantes sin resistencia química ni mecánica para la tarea asignada.",
                recommendation="Sustituir por guantes certificados y verificar stock en el sitio.",
                reference="Matriz de EPP por tarea",
            ),
        ],
    ),
    Scenario(
        id="corrosion-linea",
        title="Corrosión avanzada en línea de flujo",
        asset="Línea de flujo · Pozo VMB-0871",
        location="Tramo de superficie, 120 m del cabezal",
        description="Inspección visual y térmica sobre línea de flujo detecta puntos de corrosión con pérdida de espesor y una zona con posible fuga incipiente.",
        frame="pipeline-corrosion",
        detections=[
            Detection(
                label="Puntos de corrosión con pérdida de espesor",
                confidence=0.86,
                category="Seguridad",
                severity="alta",
                evidence="Picaduras agrupadas y coloración de óxido en el tramo.",
            ),
            Detection(
                label="Posible fuga incipiente",
                confidence=0.67,
                category="Ambiente",
                severity="media",
                evidence="Manchado localizado en el soporte de línea.",
            ),
        ],
        findings=[
            Finding(
                title="Integridad de línea comprometida",
                category="Seguridad",
                severity="alta",
                description="Pérdida de espesor por corrosión en línea de flujo de superficie.",
                recommendation="Medir espesor por ultrasonido, evaluar contención temporal y programar reemplazo del tramo.",
                reference="API 570 · inspección de cañerías en servicio",
            ),
            Finding(
                title="Sospecha de fuga incipiente",
                category="Ambiente",
                severity="media",
                description="Manchado que podría indicar derrame menor en curso.",
                recommendation="Confirmar con sensores y contener antes de que escale.",
                reference="Protocolo de fugas",
            ),
        ],
    ),
    Scenario(
        id="h2s-espacio-confinado",
        title="Atmósfera peligrosa en espacio confinado",
        asset="Tanque de separación VMB-3",
        location="Acceso inferior del tanque",
        description="Antes del ingreso a espacio confinado, el monitoreo detecta H2S sobre el límite permisible y bajo tenor de oxígeno en el acceso inferior.",
        frame="confined-space-h2s",
        detections=[
            Detection(
                label="H2S sobre límite permisible",
                confidence=0.91,
                category="Salud",
                severity="critica",
                evidence="Lectura de H2S por encima del valor de exposición límite.",
            ),
            Detection(
                label="Oxígeno por debajo de 19.5%",
                confidence=0.84,
                category="Salud",
                severity="alta",
                evidence="Atmósfera deficiente en oxígeno en el acceso.",
            ),
        ],
        findings=[
            Finding(
                title="Ingreso a espacio confinado no seguro",
                category="Salud",
                severity="critica",
                description="Atmósfera con H2S elevado y déficit de oxígeno; ingreso prohibido sin control previo.",
                recommendation="Prohibir el ingreso, ventilar, monitorear continuamente y aplicar permiso de espacio confinado.",
                reference="OSHA 1910.146 · espacios confinados",
            ),
            Finding(
                title="Monitoreo de oxígeno fuera de rango",
                category="Salud",
                severity="alta",
                description="Concentración de oxígeno por debajo del mínimo seguro.",
                recommendation="Verificar instrumentos, ventilación forzada y respirador según plan.",
                reference="Procedimiento de atmósferas peligrosas",
            ),
        ],
    ),
    Scenario(
        id="extintor-bloqueo",
        title="Extintor vencido y bloqueo inadecuado",
        asset="Sala de bombas · Planta VMB-2",
        location="Acceso a sala de bombas",
        description="Recorrido de seguridad detecta extintor con carga vencida y un equipo bloqueado sin tarjeta de bloqueo ni candado.",
        frame="extinguisher-lockout",
        detections=[
            Detection(
                label="Extintor con inspección vencida",
                confidence=0.9,
                category="Seguridad",
                severity="media",
                evidence="Etiqueta de inspección fuera de fecha.",
            ),
            Detection(
                label="Equipo bloqueado sin LOTO",
                confidence=0.82,
                category="Seguridad",
                severity="alta",
                evidence="Interruptor bloqueado sin candado ni tarjeta.",
            ),
        ],
        findings=[
            Finding(
                title="Extintor fuera de servicio",
                category="Seguridad",
                severity="media",
                description="Extintor con carga e inspección vencidas en punto crítico.",
                recommendation="Reemplazar el extintor y actualizar el registro de inspección.",
                reference="NFPA 10",
            ),
            Finding(
                title="Bloqueo sin procedimiento LOTO",
                category="Seguridad",
                severity="alta",
                description="Equipo intervenido sin bloqueo ni etiquetado, riesgo de energización accidental.",
                recommendation="Aplicar LOTO completo y verificar antes de continuar la tarea.",
                reference="OSHA 1910.147 · control de energía peligrosa",
            ),
        ],
    ),
]


def list_scenarios() -> list[Scenario]:
    return SCENARIOS


def get_scenario(scenario_id: str) -> Scenario | None:
    for scenario in SCENARIOS:
        if scenario.id == scenario_id:
            return scenario
    return None
