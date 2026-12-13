import { useState } from 'react'
import './App.css'
import CapturePanel from './CapturePanel'
import { loadDemoPieces, saveDemoPieces } from './demoData'

const DEFECTS = [
  { key: 'tieneGrieta', label: 'Grieta', short: 'Grietas', icon: 'crack' },
  { key: 'tieneBurbuja', label: 'Burbuja', short: 'Burbujas', icon: 'bubble' },
  { key: 'tieneDecoloracion', label: 'Decoloración', short: 'Decoloración', icon: 'color' },
  { key: 'tieneEsmaltado', label: 'Defecto de esmaltado', short: 'Esmaltado', icon: 'glaze' },
]

const INSPECTORS = ['Inspectora 01', 'Inspector 02', 'Inspectora 03']

const PIECES = [
  { id: 'PZ-0481', lot: 'EXP-245', name: 'Plato Talavera · azul cobalto', type: 'Plato de mesa', time: '10:42:18', imageRef: 'demo://pieza-0481', scores: { tieneGrieta: 0.82, tieneBurbuja: 0.18, tieneDecoloracion: 0.12, tieneEsmaltado: 0.31 }, variant: 'plate' },
  { id: 'PZ-0482', lot: 'EXP-245', name: 'Taza de barro · línea monte', type: 'Taza', time: '10:43:02', imageRef: 'demo://pieza-0482', scores: { tieneGrieta: 0.17, tieneBurbuja: 0.74, tieneDecoloracion: 0.62, tieneEsmaltado: 0.28 }, variant: 'cup' },
  { id: 'PZ-0483', lot: 'EXP-246', name: 'Jarrón floral · pieza única', type: 'Jarrón', time: '10:44:11', imageRef: 'demo://pieza-0483', scores: { tieneGrieta: 0.18, tieneBurbuja: 0.23, tieneDecoloracion: 0.28, tieneEsmaltado: 0.76 }, variant: 'vase' },
  { id: 'PZ-0484', lot: 'EXP-246', name: 'Cuenco de agua · greca', type: 'Cuenco', time: '10:45:36', imageRef: 'demo://pieza-0484', scores: { tieneGrieta: 0.22, tieneBurbuja: 0.28, tieneDecoloracion: 0.19, tieneEsmaltado: 0.34 }, variant: 'bowl' },
]


function readLocal(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value ?? fallback
  } catch {
    return fallback
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

function classify(scores, threshold) {
  return Object.fromEntries(DEFECTS.map(({ key }) => [key, Number(scores[key] ?? 0) >= threshold / 100]))
}

function shouldReject(flags) {
  return flags.tieneGrieta === true || (flags.tieneDecoloracion === true && flags.tieneBurbuja === true)
}

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></>,
    scan: <><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M7 12h10M12 7v10"/></>,
    history: <><path d="M3.5 12a8.5 8.5 0 1 0 2.2-5.7L3.5 8.5"/><path d="M3.5 4.5v4h4M12 7v5l3.2 2"/></>,
    layers: <><path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    alert: <><path d="M12 3 2.8 19a1.3 1.3 0 0 0 1.1 2h16.2a1.3 1.3 0 0 0 1.1-2L12 3Z"/><path d="M12 9v4M12 17h.01"/></>,
    clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.4"/><path d="m4 17 5-5 3.2 3 2.8-2 5 4"/></>,
    chevrons: <><path d="m7 10 5-5 5 5M7 14l5 5 5-5"/></>,
  }
  return <svg {...common}>{paths[name] || paths.grid}</svg>
}

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><span className="brand-ring"/><span className="brand-center"/><span className="brand-dot"/></span>
}

function Sidebar({ page, onNavigate }) {
  const items = [
    { id: 'resumen', label: 'Resumen', icon: 'grid' },
    { id: 'inspeccion', label: 'Inspección', icon: 'scan' },
    { id: 'historial', label: 'Historial', icon: 'history' },
    { id: 'lotes', label: 'Lotes de exportación', icon: 'layers' },
  ]
  return <aside className="sidebar">
    <button className="brand-lockup" onClick={() => onNavigate('resumen')} aria-label="Ir al resumen">
      <BrandMark/><span className="brand-text"><strong>Barro & Forma</strong><small>CONTROL DE CALIDAD</small></span>
    </button>
    <div className="nav-caption">OPERACIÓN</div>
    <nav className="primary-nav" aria-label="Navegación principal">
      {items.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => onNavigate(item.id)} aria-current={page === item.id ? 'page' : undefined}><Icon name={item.icon}/><span>{item.label}</span></button>)}
    </nav>
    <div className="sidebar-spacer"/>
    <div className="sidebar-note"><span className="note-kicker">ASISTENCIA VISUAL</span><p>La persona inspectora interviene cuando el sistema marca una duda.</p></div>
  </aside>
}

function Topbar({ page, inspector, setInspector }) {
  const titles = { resumen: 'Resumen operativo', inspeccion: 'Estación de inspección', historial: 'Historial de revisiones', lotes: 'Lotes de exportación' }
  return <header className="topbar">
    <div className="breadcrumbs"><span>BARRO & FORMA</span><b>/</b><strong>{titles[page]}</strong></div>
    <div className="topbar-tools"><label className="inspector-select"><span>Inspector</span><select value={inspector} onChange={event => setInspector(event.target.value)} aria-label="Seleccionar inspector"><option>Inspectora 01</option><option>Inspector 02</option><option>Inspectora 03</option></select><Icon name="chevrons" size={14}/></label></div>
  </header>
}

function PageTitle({ eyebrow, title, description, action }) {
  return <div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

function MetricCard({ label, value, unit, note, icon, tone = '' }) {
  return <article className={`metric-card ${tone}`}><div className="metric-head"><span>{label}</span><span className="metric-icon"><Icon name={icon}/></span></div><div className="metric-value">{value}<small>{unit}</small></div><div className="metric-note">{note}</div></article>
}

function CeramicSample({ piece, flags }) {
  return <div className="sample-stage">
    <div className="sample-toolbar"><span><Icon name="image" size={15}/> MUESTRA VISUAL · {piece.id}</span></div>
    <div className={`sample-art sample-${piece.variant}`}>
      <svg viewBox="0 0 760 470" role="img" aria-label={`Ilustración de muestra cerámica ${piece.type}, referencia simulada`}>
        <defs>
          <radialGradient id="plate-glaze" cx="38%" cy="28%"><stop offset="0" stopColor="#fffdf5"/><stop offset=".72" stopColor="#efe6d7"/><stop offset="1" stopColor="#d6c8b4"/></radialGradient>
          <linearGradient id="plate-side" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#d0c0aa"/><stop offset="1" stopColor="#a9957c"/></linearGradient>
          <filter id="plate-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#080e15" floodOpacity=".34"/></filter>
        </defs>
        <rect width="760" height="470" fill="#252b2d"/>
        <path d="M0 350 760 315v155H0Z" fill="#303638"/>
        <path d="M0 96 760 62" stroke="#3c4444" strokeWidth="1" opacity=".6"/>
        <ellipse cx="381" cy="270" rx="249" ry="160" fill="url(#plate-side)" filter="url(#plate-shadow)"/>
        <ellipse cx="381" cy="248" rx="249" ry="159" fill="url(#plate-glaze)" stroke="#d7c9b7" strokeWidth="7"/>
        <ellipse cx="381" cy="248" rx="220" ry="132" fill="none" stroke="#1c5077" strokeWidth="5" opacity=".9"/>
        <ellipse cx="381" cy="248" rx="196" ry="111" fill="none" stroke="#ba7653" strokeWidth="2" opacity=".75"/>
        <path d="M207 250c22-25 43-25 64 0s43 25 64 0 43-25 64 0 43 25 64 0 43-25 64 0 43 25 64 0" fill="none" stroke="#275b7c" strokeWidth="6" strokeLinecap="round"/>
        <path d="M221 215c18 7 36 7 54 0m212 0c18 7 36 7 54 0M222 281c18-7 36-7 54 0m212 0c18-7 36-7 54 0" fill="none" stroke="#bd7954" strokeWidth="3" strokeLinecap="round"/>
        <g fill="#315f7b" opacity=".9"><circle cx="381" cy="185" r="7"/><circle cx="350" cy="205" r="5"/><circle cx="412" cy="205" r="5"/><circle cx="381" cy="310" r="7"/><circle cx="350" cy="291" r="5"/><circle cx="412" cy="291" r="5"/></g>
        <path d="M367 236c10-15 18-16 28-2-9 11-18 15-28 2Zm14 0c10-15 18-16 28-2-9 11-18 15-28 2Zm-14 18c10-15 18-16 28-2-9 11-18 15-28 2Zm14 0c10-15 18-16 28-2-9 11-18 15-28 2Z" fill="none" stroke="#315f7b" strokeWidth="3"/>
        {flags.tieneDecoloracion && <ellipse cx="470" cy="212" rx="42" ry="26" fill="#b26c48" opacity=".22"/>}
        {flags.tieneGrieta && <path d="m473 166 13 20-9 13 15 17-11 15 17 18-9 18" fill="none" stroke="#9d4939" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>}
        {flags.tieneBurbuja && <g fill="none" stroke="#b96345" strokeWidth="4"><circle cx="297" cy="270" r="11"/><circle cx="322" cy="279" r="7"/><circle cx="286" cy="293" r="5"/></g>}
        {flags.tieneEsmaltado && <path d="M235 302c45-17 81-18 116-4" fill="none" stroke="#ad6848" strokeWidth="9" strokeLinecap="round" opacity=".5"/>}
        <ellipse cx="381" cy="248" rx="231" ry="145" fill="none" stroke="#fff" strokeWidth="2" opacity=".32"/>
      </svg>
      {flags.tieneGrieta && <span className="scan-marker marker-crack"><i/>Grieta</span>}
      {flags.tieneBurbuja && <span className="scan-marker marker-bubble"><i/>Burbujas</span>}
      {flags.tieneDecoloracion && <span className="scan-marker marker-color"><i/>Tono irregular</span>}
      {flags.tieneEsmaltado && <span className="scan-marker marker-glaze"><i/>Esmaltado</span>}
    </div>
    <div className="sample-caption"><span><b>{piece.name}</b><small>{piece.type} · Lote {piece.lot}</small></span><span className="sample-id">{piece.time} <i>·</i> {piece.id}</span></div>
  </div>
}

function ConfidenceRow({ defect, score, threshold, detected }) {
  return <div className={`confidence-row ${detected ? 'detected' : ''}`}>
    <div className="confidence-label"><span className={`confidence-dot dot-${defect.icon}`}/><span>{defect.short}</span><strong>{Math.round(score * 100)}%</strong></div>
    <div className="confidence-track"><span style={{ width: `${Math.round(score * 100)}%` }}/><i style={{ left: `${threshold}%` }}/></div>
    <small>{detected ? 'Posible defecto' : 'Sin señal relevante'}</small>
  </div>
}

function DecisionCard({ flags }) {
  const reject = shouldReject(flags)
  return <div className={`decision-card ${reject ? 'decision-reject' : 'decision-check'}`}>
    <div className="decision-symbol"><Icon name={reject ? 'alert' : 'check'} size={20}/></div>
    <div><span className="decision-overline">RESULTADO</span><strong>{reject ? 'Revisión prioritaria' : 'Sin señales prioritarias'}</strong><p>{reject ? 'Revisa esta pieza antes de continuar.' : 'Puedes confirmar la inspección.'}</p></div>
  </div>
}

function InspectionPage({ threshold, setThreshold, inspector, selectedId, setSelectedId, history, saveReview, toast, selectedCaptureId, onSelectCapture, onPiecesChange, capturedPieces }) {
  const [editing, setEditing] = useState(false)
  const piece = PIECES.find(item => item.id === selectedId) || PIECES[0]
  const predictions = classify(piece.scores, threshold)
  const [manualDraft, setManualDraft] = useState(null)
  const manualFlags = manualDraft || predictions

  const reviewed = history.find(item => item.pieceId === piece.id)
  const changePiece = (id) => { setSelectedId(id); setManualDraft(null); setEditing(false) }
  const changeThreshold = (value) => { setThreshold(value); setManualDraft(null); setEditing(false) }
  const openCorrection = () => { setManualDraft(predictions); setEditing(true) }
  const toggleFlag = (key) => setManualDraft(current => { const draft = current || predictions; return { ...draft, [key]: !draft[key] } })
  const previous = () => { const index = PIECES.findIndex(item => item.id === piece.id); changePiece(PIECES[(index + PIECES.length - 1) % PIECES.length].id) }
  const next = () => { const index = PIECES.findIndex(item => item.id === piece.id); changePiece(PIECES[(index + 1) % PIECES.length].id) }
  return <div className="page-shell inspection-page">
    <PageTitle eyebrow="ESTACIÓN 01 · BANDA DE REVISIÓN" title="Inspección asistida" description="Revisa la pieza, confirma los defectos o corrige el resultado."/>
    <CapturePanel inspector={inspector} pieces={capturedPieces} selectedCaptureId={selectedCaptureId} onSelectCapture={onSelectCapture} onPiecesChange={onPiecesChange}/>
    <details className="inspection-demo">
      <summary><span>DEMO</span> Ver muestra ilustrativa y reglas del caso</summary>
      <p>Estas piezas y puntuaciones son ejemplos de interfaz; no provienen de la cámara ni del modelo entrenado.</p>
    <div className="inspection-layout">
      <aside className="queue-panel">
        <div className="queue-head"><div><span className="section-kicker">COLA DE MUESTRAS</span><h2>Piezas del lote</h2></div><span className="queue-count">{PIECES.length.toString().padStart(2, '0')}</span></div>
        <div className="queue-list">{PIECES.map((item, index) => {
          const flags = classify(item.scores, threshold)
          const rejected = shouldReject(flags)
          const hasReview = history.some(entry => entry.pieceId === item.id)
          return <button key={item.id} className={`queue-item ${selectedId === item.id ? 'selected' : ''}`} onClick={() => changePiece(item.id)} aria-current={selectedId === item.id ? 'true' : undefined}>
            <span className={`queue-thumb thumb-${item.variant}`}><span>{String(index + 1).padStart(2, '0')}</span></span>
            <span className="queue-item-copy"><b>{item.name}</b><small>{item.id} · {item.lot}</small><em className={hasReview ? 'queued-done' : rejected ? 'queued-urgent' : 'queued-pending'}>{hasReview ? 'Revisada' : rejected ? 'Revisión prioritaria' : 'Pendiente de revisión'}</em></span>
            <Icon name="chevron" size={15}/>
          </button>
        })}</div>
      </aside>
      <div className="inspection-main">
        <CeramicSample piece={piece} flags={predictions}/>
        <section className="threshold-panel">
          <div className="threshold-top"><div><span className="section-kicker">DETECCIÓN</span><h2>Nivel de sensibilidad</h2></div><strong>{threshold}%</strong></div>
          <div className="range-wrap"><input aria-label="Umbral de confianza" type="range" min="20" max="80" step="1" value={threshold} onChange={event => changeThreshold(Number(event.target.value))}/><div className="range-labels"><span>Más detecciones · más revisión manual</span><span>Menos candidatos</span></div></div>
          <p className="threshold-help">Aumenta la sensibilidad para señalar más posibles defectos y revisar más piezas.</p>
        </section>
        <section className="review-panel">
          <div className="review-panel-heading"><div><span className="section-kicker">RESULTADO DE INSPECCIÓN</span><h2>Defectos detectados</h2></div><span className="threshold-tag">Sensibilidad · {threshold}%</span></div>
          <div className="confidence-grid">{DEFECTS.map(defect => <ConfidenceRow key={defect.key} defect={defect} score={piece.scores[defect.key]} threshold={threshold} detected={predictions[defect.key]}/>)}</div>
          <DecisionCard flags={predictions}/>
        </section>
        <section className="human-panel">
          <div className="human-heading"><div className="human-mark">01</div><div><span className="section-kicker">REVISIÓN</span><h2>¿Coincide con lo que observas?</h2><p>Inspector: <b>{inspector}</b></p></div></div>
          {editing && <fieldset className="label-editor"><legend>Corrige las etiquetas de esta pieza</legend><div className="label-options">{DEFECTS.map(defect => <label key={defect.key}><input type="checkbox" checked={Boolean(manualFlags[defect.key])} onChange={() => toggleFlag(defect.key)}/><span>{defect.label}</span></label>)}</div><button className="button-primary" onClick={() => saveReview(piece, predictions, manualFlags, threshold, inspector, 'Corregida')}>Guardar corrección <Icon name="arrow" size={16}/></button></fieldset>}
          {!editing && <div className="human-actions"><button className="button-secondary" onClick={openCorrection}>Corregir diagnóstico</button><button className="button-primary" onClick={() => saveReview(piece, predictions, predictions, threshold, inspector, 'Confirmada')}>Confirmar diagnóstico <Icon name="check" size={16}/></button></div>}
          {reviewed && <div className="saved-review"><Icon name="check" size={15}/> Última revisión: <b>{reviewed.status.toLowerCase()}</b> por {reviewed.inspector} · {reviewed.finalDecision}</div>}
          {toast && <div className="inline-toast" role="status">{toast}</div>}
        </section>
        <div className="piece-controls"><button className="text-button" onClick={previous}>← Pieza anterior</button><span>{PIECES.findIndex(item => item.id === piece.id) + 1} de {PIECES.length} piezas</span><button className="text-button" onClick={next}>Siguiente pieza →</button></div>
      </div>
    </div>
    </details>
  </div>
}

function captureStatus(piece) {
  if (piece.feedback) return 'Revisada por persona'
  if (piece.reviewRequired) return 'Duda · requiere revisión'
  if (piece.inference.status === 'auto_resolved') return 'Resuelta automáticamente'
  if (piece.inference.status === 'failed') return 'Error · sin clasificar'
  return 'Capturada'
}

function captureTime(piece) {
  if (!piece.capturedAt) return 'Fecha no disponible'
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(piece.capturedAt))
}

function Dashboard({ pieces, onNavigate, onSelectPiece }) {
  const pending = pieces.filter(piece => piece.reviewRequired)
  const automatic = pieces.filter(piece => !piece.reviewRequired && piece.inference.status === 'auto_resolved')
  const reviewed = pieces.filter(piece => Boolean(piece.feedback))
  const recent = pieces.slice(0, 5)
  return <div className="page-shell">
    <PageTitle eyebrow="CONTROL DE CALIDAD · DOLORES HIDALGO" title="Resumen de operación" description="Datos de demostración; los resultados con duda esperan retroalimentación." action={<span className="demo-outline"><i/> DEMO</span>}/>
    <section className="metrics-grid" aria-label="Capturas de demostración">
      <MetricCard label="Capturas registradas" value={pieces.length} unit="piezas" note="Muestras de esta demostración" icon="image"/>
      <MetricCard label="Dudas por resolver" value={pending.length} unit="piezas" note="Muestras marcadas para revisión" icon="alert" tone="metric-clay"/>
      <MetricCard label="Resueltas automáticamente" value={automatic.length} unit="piezas" note="Sin solicitud de aprobación humana" icon="check" tone="metric-sage"/>
      <MetricCard label="Con retroalimentación" value={reviewed.length} unit="piezas" note="Corrección vinculada a su captura" icon="history" tone="metric-blue"/>
    </section>
    <div className="dashboard-grid">
      <section className="surface queue-summary">
        <div className="surface-heading"><div><span className="section-kicker">CAPTURAS RECIENTES</span><h2>Actividad del sistema</h2></div><button className="text-link" onClick={() => onNavigate('inspeccion')}>Abrir estación <Icon name="arrow" size={15}/></button></div>
        <p className="surface-caption">Cada fila abre la imagen y sus detecciones.</p>
        <div className="summary-list">{recent.map(piece => <button key={piece.id} className="summary-row" onClick={() => onSelectPiece(piece.id)}>
          <span className="mini-ceramic"><i/></span><span className="summary-row-copy"><b>{piece.id}</b><small>Lote {piece.lotId} · {captureTime(piece)}</small></span><span className={`mini-status ${piece.reviewRequired ? 'mini-danger' : 'mini-neutral'}`}><i/>{captureStatus(piece)}</span><Icon name="chevron" size={15}/>
        </button>)}
        {!recent.length && <div className="empty-state"><h2>Aún no hay capturas</h2><p>Activa la cámara o carga un video en Inspección para comenzar la demostración.</p><button className="button-secondary" onClick={() => onNavigate('inspeccion')}>Ir a Inspección</button></div>}</div>
      </section>
      <section className="surface process-card">
        <div className="surface-heading"><div><span className="section-kicker">FLUJO DE TRABAJO</span><h2>Inspección automática</h2></div></div>
        <div className="process-steps"><div><span>01</span><b>Captura</b><small>Imagen o video</small></div><i/><div><span>02</span><b>Demo</b><small>Muestra detecciones</small></div><i/><div><span>03</span><b>Resultado</b><small>Resuelve o marca duda</small></div><i/><div><span>04</span><b>Retro</b><small>Solo para dudas</small></div></div>
        <p className="process-note">Los resultados son ejemplos de interfaz. La retroalimentación demo se guarda en este navegador.</p>
      </section>
    </div>
    <section className="surface inspector-strip"><div className="surface-heading"><div><span className="section-kicker">REFERENCIAS DEL INSTRUMENTO</span><h2>Contexto del caso</h2></div></div><p>Meta indicada: 1,200 piezas por día · equipo de 3 inspectores · devolución histórica de 4%. Son referencias del caso, no métricas medidas por la aplicación.</p></section>
    <footer className="page-foot"><span>BARRO & FORMA <i>·</i> CONTROL DE CALIDAD</span></footer>
  </div>
}

function HistoryPage({ pieces, onSelectPiece }) {
  const [filter, setFilter] = useState('Todas')
  const filtered = pieces.filter(piece => filter === 'Todas' || (filter === 'Dudas' && piece.reviewRequired) || (filter === 'Automáticas' && !piece.reviewRequired && piece.inference.status === 'auto_resolved') || (filter === 'Retroalimentadas' && Boolean(piece.feedback)))
  return <div className="page-shell">
    <PageTitle eyebrow="CONTROL DE CALIDAD" title="Historial de capturas" description="Consulta las muestras y la retroalimentación guardada en esta demostración." action={<span className="demo-outline"><i/> DEMO · {pieces.length} CAPTURAS</span>}/>
    <div className="history-context"><div><span className="history-count">{pieces.length.toString().padStart(2, '0')}</span><span><b>Capturas de demostración</b><small>Los cambios se guardan en este navegador.</small></span></div></div>
    <section className="surface history-surface"><div className="history-toolbar"><div className="filter-tabs" role="group" aria-label="Filtrar capturas">{['Todas', 'Dudas', 'Automáticas', 'Retroalimentadas'].map(option => <button key={option} className={filter === option ? 'selected' : ''} onClick={() => setFilter(option)}>{option}</button>)}</div><span className="history-sort">MÁS RECIENTES <Icon name="chevrons" size={14}/></span></div>
      {filtered.length === 0 ? <div className="empty-state"><span className="empty-icon"><Icon name="history" size={24}/></span><h2>{pieces.length ? 'No hay capturas con este filtro' : 'Aún no hay capturas'}</h2><p>{pieces.length ? 'Prueba otro filtro.' : 'Las muestras aparecerán aquí al iniciar una demostración.'}</p></div> : <div className="history-list">{filtered.map(piece => {
        const rawLabels = piece.feedback?.labels || piece.inference.predicted || {}
        const labels = { tieneGrieta: rawLabels.grieta ?? rawLabels.tieneGrieta, tieneBurbuja: rawLabels.burbuja ?? rawLabels.tieneBurbuja, tieneDecoloracion: rawLabels.decoloracion ?? rawLabels.tieneDecoloracion, tieneEsmaltado: rawLabels.esmaltado ?? rawLabels.tieneEsmaltado }
        const note = piece.feedback?.note
        const uncertain = piece.reviewRequired || piece.inference.status === 'failed'
        return <article className="history-row" key={piece.id}><span className={`history-outcome ${uncertain ? 'outcome-uncertain' : 'outcome-review'}`}><Icon name={uncertain ? 'alert' : 'check'} size={17}/></span><div className="history-main"><div><b>{piece.id}</b><span className={`review-status ${piece.feedback ? 'status-corrected' : ''}`}>{captureStatus(piece)}</span></div><small>Lote {piece.lotId} · {piece.inspector || 'Sin revisión humana'}</small><div className="label-chips">{DEFECTS.filter(defect => labels[defect.key] === true).map(defect => <span key={defect.key}>{defect.label}</span>)}{!DEFECTS.some(defect => labels[defect.key] === true) && <span>{piece.reviewRequired ? 'Etiquetas inciertas' : 'Sin defectos reportados'}</span>}</div>{note && <small>{note}</small>}</div><div className="history-decision"><b>{piece.inference.status}</b><small>{piece.inference.durationMs ? `${Math.round(piece.inference.durationMs)} ms` : 'DEMO'}</small></div><time>{captureTime(piece)}</time><button className="icon-button" aria-label={`Abrir pieza ${piece.id}`} onClick={() => onSelectPiece(piece.id)}><Icon name="chevron" size={16}/></button></article>
      })}</div>}
    </section>
  </div>
}

function LotsPage({ pieces, onSelectPiece }) {
  const [filter, setFilter] = useState('Todos')
  const groups = Object.values(pieces.reduce((lots, piece) => {
    const key = piece.lotId || 'LOTE-SIN-ASIGNAR'
    if (!lots[key]) lots[key] = { id: key, pieces: [], pending: 0, automatic: 0, reviewed: 0, failed: 0 }
    const lot = lots[key]
    lot.pieces.push(piece)
    if (piece.reviewRequired) lot.pending += 1
    else if (piece.feedback) lot.reviewed += 1
    else if (piece.inference.status === 'auto_resolved') lot.automatic += 1
    else if (piece.inference.status === 'failed') lot.failed += 1
    return lots
  }, {})).sort((a, b) => (b.pieces[0]?.capturedAt || '').localeCompare(a.pieces[0]?.capturedAt || ''))
  const filtered = groups.filter(lot => filter === 'Todos' || (filter === 'Con dudas' && lot.pending > 0) || (filter === 'Automáticos' && lot.automatic > 0))
  const totalPending = pieces.filter(piece => piece.reviewRequired).length
  return <div className="page-shell">
    <PageTitle eyebrow="PRODUCCIÓN PARA EXPORTACIÓN" title="Lotes capturados" description="Grupos de muestras organizados por lote." action={<span className="demo-outline"><i/> DEMO · {groups.length} LOTES</span>}/>
    <div className="lot-summary-bar"><div><b>{pieces.length}</b><span>capturas registradas</span></div><i/><div><b>{totalPending}</b><span>dudas por revisar</span></div><i/><div><b>{groups.length}</b><span>lotes con capturas</span></div></div>
    <section className="surface lots-surface"><div className="lots-toolbar"><div className="filter-tabs" role="group" aria-label="Filtrar lotes">{['Todos', 'Con dudas', 'Automáticos'].map(option => <button key={option} className={filter === option ? 'selected' : ''} onClick={() => setFilter(option)}>{option}</button>)}</div><span className="history-sort">{filtered.length} LOTES</span></div>
      {filtered.length ? <div className="lot-grid">{filtered.map(lot => {
        const latest = lot.pieces[0]
        const total = lot.pieces.length
        const resolved = lot.automatic + lot.reviewed
        const progress = total ? Math.round(resolved / total * 100) : 0
        return <article className="lot-card" key={lot.id}><div className="lot-art lot-blue"><span className="lot-art-id">{lot.id}</span><span className="lot-art-pieces">{total} CAPTURAS</span></div><div className="lot-card-body"><div className="lot-card-top"><span>Última: {captureTime(latest)}</span><span className={`lot-state ${lot.pending ? '' : 'lot-state-done'}`}>{lot.pending ? `${lot.pending} dudas` : 'Sin dudas'}</span></div><h2>{lot.id}</h2><p>{lot.automatic} automáticas · {lot.reviewed} con retroalimentación · {lot.failed} sin clasificar</p><div className="lot-progress-head"><span>Resueltas sin duda</span><b>{progress}%</b></div><div className="lot-progress"><span style={{ width: `${progress}%` }}/></div><button className="lot-action" onClick={() => onSelectPiece(latest.id)}>Abrir captura reciente <Icon name="arrow" size={15}/></button></div></article>
      })}</div> : <div className="empty-state"><h2>{pieces.length ? 'No hay lotes con este filtro' : 'Aún no hay lotes capturados'}</h2><p>{pieces.length ? 'Prueba otro filtro.' : 'Captura una pieza y asigna su lote desde Inspección.'}</p></div>}
    </section>
  </div>
}

export default function App() {
  const [page, setPage] = useState('inspeccion')
  const [threshold, setThresholdState] = useState(() => {
    const value = Number(readLocal('barro-cv-threshold', 42))
    return Number.isFinite(value) ? Math.min(80, Math.max(20, value)) : 42
  })
  const [inspector, setInspectorState] = useState(() => {
    const value = readLocal('barro-cv-inspector', INSPECTORS[0])
    return INSPECTORS.includes(value) ? value : INSPECTORS[0]
  })
  const [history, setHistory] = useState(() => {
    const value = readLocal('barro-cv-review-history', [])
    return Array.isArray(value) ? value : []
  })
  const [selectedId, setSelectedId] = useState(PIECES[0].id)
  const [toast, setToast] = useState('')
  const [capturedPieces, setCapturedPieces] = useState(() => loadDemoPieces())
  const [selectedCaptureId, setSelectedCaptureId] = useState('')

  const updateDemoPieces = (nextPieces) => {
    setCapturedPieces(nextPieces)
    saveDemoPieces(nextPieces)
  }

  const openCapture = (id) => { setSelectedCaptureId(id); navigate('inspeccion') }

  const navigate = (next) => { setPage(next); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const setThreshold = (value) => { setThresholdState(value); writeLocal('barro-cv-threshold', value) }
  const setInspector = (value) => { setInspectorState(value); writeLocal('barro-cv-inspector', value) }
  const saveReview = (piece, aiFlags, humanLabel, appliedThreshold, reviewer, status) => {
    const finalReject = shouldReject(humanLabel)
    const entry = {
      id: `${piece.id}-${Date.now()}`,
      pieceId: piece.id,
      pieceName: piece.name,
      lot: piece.lot,
      imageRef: piece.imageRef,
      scores: piece.scores,
      aiFlags: { ...aiFlags },
      humanLabel: { ...humanLabel },
      threshold: appliedThreshold,
      inspector: reviewer,
      status,
      finalReject,
      finalDecision: finalReject ? 'Rechazo confirmado' : 'Sin criterio de rechazo',
      time: new Intl.DateTimeFormat('es-MX', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()),
    }
    const next = [entry, ...history]
    setHistory(next)
    const saved = writeLocal('barro-cv-review-history', next)
    setToast(saved ? `${status}: cambios guardados.` : 'No se pudieron guardar los cambios.')
  }

  return <div className="app-shell">
    <Sidebar page={page} onNavigate={navigate}/>
    <main className="main-area">
      <Topbar page={page} inspector={inspector} setInspector={setInspector}/>
      {page === 'resumen' && <Dashboard pieces={capturedPieces} onNavigate={navigate} onSelectPiece={openCapture}/>}
      {page === 'inspeccion' && <InspectionPage threshold={threshold} setThreshold={setThreshold} inspector={inspector} selectedId={selectedId} setSelectedId={setSelectedId} history={history} saveReview={saveReview} toast={toast} selectedCaptureId={selectedCaptureId} onSelectCapture={setSelectedCaptureId} onPiecesChange={updateDemoPieces} capturedPieces={capturedPieces}/>}
      {page === 'historial' && <HistoryPage pieces={capturedPieces} onSelectPiece={openCapture}/>}
      {page === 'lotes' && <LotsPage pieces={capturedPieces} onSelectPiece={openCapture}/>}
      <nav className="mobile-nav" aria-label="Navegación móvil">{[['resumen','grid','Resumen'],['inspeccion','scan','Inspección'],['historial','history','Historial'],['lotes','layers','Lotes']].map(([id, icon, label]) => <button key={id} className={page === id ? 'active' : ''} onClick={() => navigate(id)}><Icon name={icon} size={18}/><span>{label}</span></button>)}</nav>
    </main>
  </div>
}
