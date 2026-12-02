'use client';

import { useEffect, useRef, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || '';

const RISK_LABEL = { bajo: 'Bajo', medio: 'Medio', alto: 'Alto', critico: 'Crítico' };
const SEV_LABEL = { baja: 'Baja', media: 'Media', alta: 'Alta', critica: 'Crítica' };

const BOX_POSITIONS = [
  { x: 16, y: 24, w: 26, h: 30 },
  { x: 54, y: 40, w: 28, h: 24 },
  { x: 32, y: 60, w: 22, h: 20 },
  { x: 66, y: 16, w: 20, h: 18 },
];

function pad(value) {
  return String(value).padStart(2, '0');
}

export default function Home() {
  const [scenarios, setScenarios] = useState([]);
  const [selected, setSelected] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [clock, setClock] = useState('');
  const [videoUrl, setVideoUrl] = useState('/feed/refinery.mp4');
  const [objectUrl, setObjectUrl] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(`${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    fetch(`${API}/api/scenarios`)
      .then((response) => {
        if (!response.ok) throw new Error('bad response');
        return response.json();
      })
      .then((data) => {
        setScenarios(data);
        if (data.length > 0) setSelected(data[0]);
      })
      .catch(() => setError('No se pudo conectar con la API.'));
  }, []);

  async function runInspection() {
    if (!selected) return;
    setLoading(true);
    setError(null);
    setReport(null);
    try {
      const response = await fetch(`${API}/api/inspect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario_id: selected.id }),
      });
      if (!response.ok) throw new Error('bad response');
      setReport(await response.json());
    } catch {
      setError('Falló la inspección. Verificá que la API esté disponible.');
    } finally {
      setLoading(false);
    }
  }

  function handleVideo(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    setVideoUrl(url);
  }

  function loadDemoVideo() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
    setVideoUrl('/feed/refinery.mp4');
  }

  const mode = report ? (report.generated_by === 'llm' ? 'LLM' : 'MOCK') : '---';
  const assetCode = selected ? (selected.asset.split('·')[0] || selected.asset).trim() : '---';

  return (
    <main className="shell">
      <div className="hazard" />

      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            VM<span>//</span>HSE
          </div>
          <div className="brand-text">
            <div className="brand-kicker">VACA MUERTA BUILD · NEUQUÉN 2026</div>
            <h1>INSPECTION AGENT</h1>
            <div className="brand-sub">VISIÓN AUTÓNOMA · SEGURIDAD · SALUD · AMBIENTE</div>
          </div>
        </div>
        <div className="statusbar">
          <div className="stat">
            <span className="stat-k">SYS</span>
            <span className="stat-v ok">ONLINE</span>
          </div>
          <div className="stat">
            <span className="stat-k">MODE</span>
            <span className="stat-v">{mode}</span>
          </div>
          <div className="stat">
            <span className="stat-k">TC</span>
            <span className="stat-v">{clock || '--:--:--'}</span>
          </div>
          <div className="stat">
            <span className="stat-k">REC</span>
            <span className="rec-dot" />
          </div>
        </div>
      </header>

      <div className="layout">
        <aside className="panel manifest">
          <div className="panel-bar">
            <span>MANIFIESTO DE ACTIVOS</span>
            <span className="bar-code">{pad(scenarios.length)}</span>
          </div>
          <div className="manifest-body">
            <div className="scenario-list">
              {scenarios.map((scenario, index) => (
                <button
                  key={scenario.id}
                  className={selected && selected.id === scenario.id ? 'scenario active' : 'scenario'}
                  onClick={() => {
                    setSelected(scenario);
                    setReport(null);
                  }}
                >
                  <span className="idx">{pad(index + 1)}</span>
                  <span className="s-body">
                    <span className="scenario-title">{scenario.title}</span>
                    <span className="scenario-meta">{scenario.asset}</span>
                  </span>
                </button>
              ))}
            </div>

            <button className="run" onClick={runInspection} disabled={loading || !selected}>
              {loading ? 'PROCESANDO…' : 'EJECUTAR INSPECCIÓN'}
            </button>

            {error && <p className="error">{error}</p>}
            <p className="manifest-note">SELECCIÓN DE ACTIVO · FEED SIMULADO · DEMO HSE</p>
          </div>
        </aside>

        <section className="console">
          {!selected && <p className="empty">SIN ACTIVOS CARGADOS</p>}

          {selected && (
            <div className="panel feed-panel">
              <div className="panel-bar">
                <span>CAM · DRON / ROBOT</span>
                <span className="bar-code">{assetCode}</span>
              </div>

              <div className={loading ? 'feed live' : 'feed'}>
                <div className="feed-scene" />
                {videoUrl && (
                  <video
                    className="feed-video"
                    src={videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    onError={() => setVideoUrl('')}
                  />
                )}
                <div className="feed-grain" />
                <div className="feed-scanlines" />
                <div className="feed-vignette" />

                <span className="brk brk-tl" />
                <span className="brk brk-tr" />
                <span className="brk brk-bl" />
                <span className="brk brk-br" />

                <div className="hud hud-tl">
                  <span className="rec-dot" /> REC <span className="hud-sep">|</span> CH-01 EO/IR
                </div>
                <div className="hud hud-tr">
                  {clock || '--:--:--'}Z <span className="hud-sep">|</span> SIM
                </div>
                <div className="hud hud-bl">
                  {assetCode} <span className="hud-sep">|</span> {selected.location}
                </div>
                <div className="hud hud-br">
                  AZ 000 <span className="hud-sep">·</span> ZM 4.0x
                </div>

                <div className="crosshair" />

                {report &&
                  report.detections.map((detection, index) => {
                    const position = BOX_POSITIONS[index % BOX_POSITIONS.length];
                    return (
                      <div
                        key={index}
                        className={`box box-${detection.severity}`}
                        style={{
                          left: `${position.x}%`,
                          top: `${position.y}%`,
                          width: `${position.w}%`,
                          height: `${position.h}%`,
                        }}
                      >
                        <span className="box-label">
                          {detection.label} {Math.round(detection.confidence * 100)}%
                        </span>
                      </div>
                    );
                  })}

                {loading && <div className="scanbeam" />}
                {loading && <div className="feed-state">ANALIZANDO FRAME…</div>}
              </div>

              <div className="feed-readout">
                <div className="ro-item">
                  <span className="ro-k">ACTIVO</span>
                  <span className="ro-v">{selected.asset}</span>
                </div>
                <div className="ro-item">
                  <span className="ro-k">UBICACIÓN</span>
                  <span className="ro-v">{selected.location}</span>
                </div>
                <p className="ro-desc">{selected.description}</p>
              </div>

              <div className="feed-tools">
                <input
                  ref={inputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleVideo}
                  hidden
                />
                <button type="button" className="tool" onClick={() => inputRef.current && inputRef.current.click()}>
                  CARGAR VIDEO
                </button>
                <button type="button" className="tool tool-ghost" onClick={loadDemoVideo}>
                  VIDEO DEMO
                </button>
                <span className="tool-note">Se reproduce local · no se sube al servidor</span>
              </div>
            </div>
          )}

          {selected && !report && !loading && (
            <div className="panel idle">
              <div className="panel-bar">
                <span>REPORTE HSE</span>
                <span className="bar-code">IDLE</span>
              </div>
              <div className="idle-body">
                <p>Sin inspección activa.</p>
                <p className="dim">Ejecutá una inspección para generar el reporte.</p>
              </div>
            </div>
          )}

          {report && (
            <div className="panel report-panel">
              <div className="panel-bar">
                <span>REPORTE HSE</span>
                <span className="bar-code">{report.generated_by === 'llm' ? 'LLM' : 'MOCK'}</span>
              </div>

              <div className="report-body">
                <div className="report-head">
                  <div>
                    <h2>{report.title}</h2>
                    <p className="summary">{report.summary}</p>
                  </div>
                  <div className={`risk ${report.risk_level}`}>
                    <span className="risk-k">NIVEL DE RIESGO</span>
                    <span className="risk-level">{RISK_LABEL[report.risk_level] || report.risk_level}</span>
                    <span className="risk-score">
                      {report.risk_score}
                      <em>/100</em>
                    </span>
                    <div className="meter">
                      {Array.from({ length: 10 }).map((_, index) => (
                        <span
                          key={index}
                          className={index < Math.ceil(report.risk_score / 10) ? 'seg on' : 'seg'}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="section-title">
                  <span>01</span> DETECCIONES <em>{pad(report.detections.length)}</em>
                </div>
                <div className="detections">
                  {report.detections.map((detection, index) => (
                    <div className={`detection d-${detection.severity}`} key={index}>
                      <div className="det-row">
                        <span className="d-label">{detection.label}</span>
                        <span className={`sev ${detection.severity}`}>
                          {SEV_LABEL[detection.severity] || detection.severity}
                        </span>
                      </div>
                      <div className="d-meta">
                        <span>{detection.category}</span>
                        <span>CONF {Math.round(detection.confidence * 100)}%</span>
                      </div>
                      {detection.evidence && <p className="evidence">{detection.evidence}</p>}
                    </div>
                  ))}
                </div>

                <div className="section-title">
                  <span>02</span> HALLAZGOS Y ACCIONES
                </div>
                <div className="findings">
                  {report.findings.map((finding, index) => (
                    <div className={`finding f-${finding.severity}`} key={index}>
                      <div className="det-row">
                        <span className="d-label">{finding.title}</span>
                        <span className={`sev ${finding.severity}`}>
                          {SEV_LABEL[finding.severity] || finding.severity}
                        </span>
                      </div>
                      <p className="finding-desc">{finding.description}</p>
                      <p className="finding-rec">ACCION: {finding.recommendation}</p>
                      {finding.reference && <span className="ref">{finding.reference}</span>}
                    </div>
                  ))}
                </div>

                <div className="section-title">
                  <span>03</span> ACCIONES RECOMENDADAS
                </div>
                <ol className="actions">
                  {report.recommended_actions.map((action, index) => (
                    <li key={index}>{action}</li>
                  ))}
                </ol>

                <p className="generated">
                  FUENTE: {report.generated_by === 'llm' ? 'LLM' : 'MOCK'} · SCENARIO {report.scenario_id}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
