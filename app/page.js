'use client';

import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || '';

const RISK_LABEL = { bajo: 'Bajo', medio: 'Medio', alto: 'Alto', critico: 'Crítico' };
const SEV_LABEL = { baja: 'Baja', media: 'Media', alta: 'Alta', critica: 'Crítica' };

export default function Home() {
  const [scenarios, setScenarios] = useState([]);
  const [selected, setSelected] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
      .catch(() => setError('No se pudo conectar al backend en ' + API));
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
      setError('Falló la inspección. Verificá que el backend esté corriendo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Vaca Muerta Build · 9 dic 2026</p>
          <h1>HSE Inspection Agent</h1>
          <p className="subtitle">Inspección autónoma con visión e IA · Seguridad, Salud y Ambiente</p>
        </div>
        <div className="status">
          <span className="dot" /> Backend: {API || 'mismo dominio'}
        </div>
      </header>

      <div className="layout">
        <aside className="panel scenarios">
          <h2>Escenarios</h2>
          <p className="hint">Elegí un activo para inspeccionar.</p>
          <div className="scenario-list">
            {scenarios.map((scenario) => (
              <button
                key={scenario.id}
                className={selected && selected.id === scenario.id ? 'scenario active' : 'scenario'}
                onClick={() => {
                  setSelected(scenario);
                  setReport(null);
                }}
              >
                <span className="scenario-title">{scenario.title}</span>
                <span className="scenario-meta">{scenario.asset}</span>
              </button>
            ))}
          </div>
          <button className="run" onClick={runInspection} disabled={loading || !selected}>
            {loading ? 'Inspeccionando…' : 'Ejecutar inspección'}
          </button>
          {error && <p className="error">{error}</p>}
        </aside>

        <section className="panel results">
          {!selected && <p className="empty">Cargando escenarios…</p>}

          {selected && (
            <>
              <div className={loading ? 'feed scanning' : 'feed'}>
                <div className="feed-overlay">
                  <span className="tag">CAM · DRON/ROBOT</span>
                  <span className="coords">{selected.frame}</span>
                </div>
                <div className="feed-body">
                  <span className="feed-title">{selected.asset}</span>
                  <span className="feed-location">{selected.location}</span>
                  <span className="feed-desc">{selected.description}</span>
                  {loading && <span className="feed-state">Procesando visión + IA…</span>}
                </div>
              </div>

              {!report && !loading && (
                <p className="empty">Ejecutá la inspección para generar el reporte HSE.</p>
              )}

              {report && (
                <div className="report">
                  <div className="report-head">
                    <div>
                      <h2>{report.title}</h2>
                      <p className="summary">{report.summary}</p>
                    </div>
                    <div className={`risk ${report.risk_level}`}>
                      <span className="risk-label">{RISK_LABEL[report.risk_level] || report.risk_level}</span>
                      <span className="risk-score">{report.risk_score}/100</span>
                    </div>
                  </div>

                  <h3>Detecciones</h3>
                  <div className="detections">
                    {report.detections.map((detection, index) => (
                      <div className="detection" key={index}>
                        <div className="detection-top">
                          <span className="label">{detection.label}</span>
                          <span className={`sev ${detection.severity}`}>
                            {SEV_LABEL[detection.severity] || detection.severity}
                          </span>
                        </div>
                        <span className="detection-meta">
                          {detection.category} · {Math.round(detection.confidence * 100)}% confianza
                        </span>
                        {detection.evidence && <p className="evidence">{detection.evidence}</p>}
                      </div>
                    ))}
                  </div>

                  <h3>Hallazgos y acciones</h3>
                  <div className="findings">
                    {report.findings.map((finding, index) => (
                      <div className="finding" key={index}>
                        <div className="detection-top">
                          <span className="label">{finding.title}</span>
                          <span className={`sev ${finding.severity}`}>
                            {SEV_LABEL[finding.severity] || finding.severity}
                          </span>
                        </div>
                        <p className="finding-desc">{finding.description}</p>
                        <p className="finding-rec">Acción: {finding.recommendation}</p>
                        {finding.reference && <span className="ref">{finding.reference}</span>}
                      </div>
                    ))}
                  </div>

                  <h3>Acciones recomendadas</h3>
                  <ol className="actions">
                    {report.recommended_actions.map((action, index) => (
                      <li key={index}>{action}</li>
                    ))}
                  </ol>

                  <p className="generated">
                    Generado por: <strong>{report.generated_by === 'llm' ? 'LLM' : 'modo mock'}</strong>
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
