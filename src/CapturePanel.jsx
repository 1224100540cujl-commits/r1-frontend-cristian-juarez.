import { useCallback, useEffect, useRef, useState } from 'react'
import './CapturePanel.css'
import { createDemoPiece, simulateFrame } from './demoData'

const SCAN_INTERVAL_MS = 650
const PIECE_GAP_MS = 1400
const MAX_SCAN_WIDTH = 960
const DEFECTS = [
  ['grieta', 'Grieta'],
  ['burbuja', 'Burbuja'],
  ['decoloracion', 'Decoloración'],
  ['esmaltado', 'Esmaltado'],
]
const DETECTION_NAMES = {
  body_crack: 'Grieta en cuerpo',
  crawling: 'Defecto de esmalte',
  glaze_crack: 'Grieta en esmalte',
  no_defect: 'Sin defecto',
  pinhole: 'Poro en esmalte',
  sign: 'Marca',
  spot: 'Mancha',
}

function labelsFromPrediction(piece) {
  return Object.fromEntries(DEFECTS.map(([key]) => [key, piece?.inference?.predicted?.[key] === true]))
}

function drawFrame(video) {
  const scale = Math.min(1, MAX_SCAN_WIDTH / video.videoWidth)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(video.videoWidth * scale)
  canvas.height = Math.round(video.videoHeight * scale)
  const context = canvas.getContext('2d', { alpha: false })
  context.drawImage(video, 0, 0, canvas.width, canvas.height)
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82))
}

function playAlert(audioContext) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    const context = audioContext || new AudioContextClass()
    if (context.state === 'suspended') void context.resume()
    const closeContext = !audioContext
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = 740
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.22)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.23)
    if (closeContext) oscillator.onended = () => context.close()
  } catch {}
}

export default function CapturePanel({ inspector, pieces = [], selectedCaptureId = '', onSelectCapture, onPiecesChange }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const objectUrlRef = useRef(null)
  const audioContextRef = useRef(null)
  const scanBusyRef = useRef(false)
  const submitImageRef = useRef(null)
  const autoCaptureRef = useRef(true)
  const soundRef = useRef(true)
  const activePieceRef = useRef(null)
  const scanTickRef = useRef(0)
  const imageUrlsRef = useRef(new Set())
  const [source, setSource] = useState('')
  const [videoSize, setVideoSize] = useState(null)
  const [autoCapture, setAutoCapture] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [captureSensitivity, setCaptureSensitivity] = useState(35)
  const [scanState, setScanState] = useState('off')
  const [liveResult, setLiveResult] = useState(null)
  const [liveEvent, setLiveEvent] = useState(null)
  const [lotId, setLotId] = useState('EXP-245')
  const [selectedId, setSelectedId] = useState(() => pieces.find(piece => piece.reviewRequired)?.id || pieces[0]?.id || '')
  const [pieceFilter, setPieceFilter] = useState('')
  const [queueFilter, setQueueFilter] = useState('pending')
  const [labels, setLabels] = useState(Object.fromEntries(DEFECTS.map(([key]) => [key, false])))
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    autoCaptureRef.current = autoCapture
    soundRef.current = soundEnabled
  }, [autoCapture, soundEnabled])

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    if (audioContextRef.current) void audioContextRef.current.close()
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    imageUrlsRef.current.forEach(url => URL.revokeObjectURL(url))
  }, [])

  const prepareAlertAudio = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (AudioContextClass && !audioContextRef.current) audioContextRef.current = new AudioContextClass()
    if (audioContextRef.current?.state === 'suspended') void audioContextRef.current.resume()
  }

  const submitImage = useCallback(async (file, contentType = file?.type, imageSource = 'upload', automatic = false) => {
    if (!file || !['image/jpeg', 'image/png'].includes(contentType)) {
      setMessage('Usa una imagen JPEG o PNG.')
      return
    }
    setBusy(true)
    if (!automatic) setMessage('Agregando muestra DEMO…')
    try {
      const imageUrl = URL.createObjectURL(file)
      imageUrlsRef.current.add(imageUrl)
      const piece = createDemoPiece({ lotId: lotId.trim() || 'LOTE-DEMO', imageUrl, source: imageSource })
      onPiecesChange?.([piece, ...pieces.filter(item => item.id !== piece.id)])
      setSelectedId(piece.id)
      onSelectCapture?.(piece.id)
      setLabels(labelsFromPrediction(piece))
      setNote('')
      const stateMessage = piece.inference.status === 'auto_resolved'
        ? 'Resultado automático de demostración.'
        : piece.inference.status === 'failed' ? 'Muestra sin clasificar.' : 'La muestra requiere retroalimentación.'
      setMessage(`${automatic ? 'Muestra agregada' : piece.id} · ${stateMessage}`)
    } catch {
      setMessage('No se pudo abrir la muestra seleccionada.')
    } finally {
      setBusy(false)
    }
  }, [lotId, onPiecesChange, onSelectCapture, pieces])

  useEffect(() => {
    submitImageRef.current = submitImage
  }, [submitImage])

  const attachVideoFile = (file) => {
    if (!file) return
    if (soundEnabled) prepareAlertAudio()
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    objectUrlRef.current = URL.createObjectURL(file)
    activePieceRef.current = null
    setLiveEvent(null)
    setLiveResult(null)
    setVideoSize(null)
    setSource('video')
    setScanState('starting')
    const video = videoRef.current
    if (video) {
      video.srcObject = null
      video.src = objectUrlRef.current
      video.load()
      video.onloadedmetadata = () => {
        setVideoSize({ width: video.videoWidth, height: video.videoHeight })
        video.play().catch(() => setMessage('Presiona reproducir para iniciar el análisis automático.'))
      }
    }
    setMessage('Video listo. El análisis inicia al reproducirlo.')
  }

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('El navegador requiere permiso de cámara y una conexión local segura.')
      if (soundEnabled) prepareAlertAudio()
      streamRef.current?.getTracks().forEach(track => track.stop())
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'environment' },
      })
      streamRef.current = stream
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
      activePieceRef.current = null
      setLiveEvent(null)
      setLiveResult(null)
      setSource('camera')
      setScanState('starting')
      const video = videoRef.current
      if (video) {
        video.pause()
        video.removeAttribute('src')
        video.srcObject = stream
        await video.play()
        setVideoSize({ width: video.videoWidth, height: video.videoHeight })
      }
      setMessage('Cámara activa. Las detecciones que aparecen son una simulación DEMO.')
    } catch (error) {
      setScanState('error')
      setMessage(error.message || 'No se pudo iniciar la cámara.')
    }
  }

  const closePieceEvent = useCallback(async () => {
    const event = activePieceRef.current
    if (!event) return
    activePieceRef.current = null
    setLiveEvent(null)
    if (autoCaptureRef.current && event.bestBlob) {
      await submitImageRef.current?.(event.bestBlob, 'image/jpeg', source === 'camera' ? 'camera' : 'video', true)
    }
  }, [source])

  const stopSource = () => {
    void closePieceEvent()
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    objectUrlRef.current = null
    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.srcObject = null
      videoRef.current.removeAttribute('src')
      videoRef.current.onloadedmetadata = null
    }
    setSource('')
    setScanState('off')
    setLiveEvent(null)
    setLiveResult(null)
    setVideoSize(null)
  }

  useEffect(() => {
    if (!source || scanState === 'error') return undefined
    let disposed = false
    const analyzeFrame = async () => {
      const video = videoRef.current
      if (disposed || scanBusyRef.current || !video || video.readyState < 2 || !video.videoWidth || video.paused || video.ended) return
      scanBusyRef.current = true
      try {
        const blob = await drawFrame(video)
        if (!blob || disposed) return
        const result = simulateFrame(scanTickRef.current)
        scanTickRef.current += 1
        if (disposed) return
        setLiveResult(result)
        setScanState('live')
        const candidates = (result.detections || []).filter(detection => detection.confidence >= captureSensitivity / 100)
        const now = Date.now()
        if (candidates.length) {
          let event = activePieceRef.current
          if (!event) {
            event = { firstSeen: now, lastSeen: now, bestScore: -1, bestBlob: null, detections: candidates }
            activePieceRef.current = event
            if (soundRef.current && candidates.some(detection => detection.className !== 'no_defect')) playAlert(audioContextRef.current)
          }
          event.lastSeen = now
          event.detections = candidates
          const frameScore = candidates.reduce((sum, detection) => sum + detection.confidence, 0) / candidates.length
          if (frameScore > event.bestScore) {
            event.bestScore = frameScore
            event.bestBlob = blob
          }
          setLiveEvent({ startedAt: event.firstSeen, count: Math.max(1, Math.floor((now - event.firstSeen) / SCAN_INTERVAL_MS) + 1) })
        } else {
          const event = activePieceRef.current
          if (event && now - event.lastSeen >= PIECE_GAP_MS) void closePieceEvent()
        }
      } catch (error) {
        if (!disposed) {
          setScanState('error')
          setMessage(error.message || 'No se pudo mostrar esta fuente de video.')
        }
      } finally {
        scanBusyRef.current = false
      }
    }
    const interval = window.setInterval(analyzeFrame, SCAN_INTERVAL_MS)
    return () => {
      disposed = true
      window.clearInterval(interval)
    }
  }, [source, scanState, captureSensitivity, closePieceEvent])

  const captureFrame = async () => {
    const video = videoRef.current
    if (!video || video.readyState < 2 || !video.videoWidth) {
      setMessage('Espera a que el video muestre un cuadro y vuelve a intentar.')
      return
    }
    const blob = await drawFrame(video)
    if (blob) await submitImage(blob, 'image/jpeg', source === 'camera' ? 'camera' : 'video')
  }

  const saveFeedback = (event) => {
    event.preventDefault()
    if (!selectedId) return
    setBusy(true)
    try {
      const feedback = { labels, note: note.trim() || '', inspector, reviewedAt: new Date().toISOString() }
      const updated = { ...selected, feedback, inspector, reviewedAt: feedback.reviewedAt, reviewRequired: false }
      onPiecesChange?.(pieces.map(piece => piece.id === selectedId ? updated : piece))
      setMessage(`Retroalimentación DEMO guardada para ${selectedId}.`)
      setNote('')
    } catch {
      setMessage('No se pudo guardar la retroalimentación de muestra.')
    } finally {
      setBusy(false)
    }
  }

  const activeSelectedId = selectedCaptureId || selectedId
  const selected = pieces.find(piece => piece.id === activeSelectedId)
  const pending = pieces.filter(piece => piece.reviewRequired)
  const filteredPieces = pieces.filter(piece => queueFilter === 'all' || piece.reviewRequired)
  const visiblePieces = filteredPieces.filter(piece => `${piece.id} ${piece.lotId}`.toLocaleLowerCase().includes(pieceFilter.trim().toLocaleLowerCase()))
  const alertDetections = (liveResult?.detections || []).filter(detection => detection.className !== 'no_defect' && detection.confidence >= captureSensitivity / 100)
  const liveCleanPiece = (liveResult?.detections || []).some(detection => detection.className === 'no_defect' && detection.confidence >= captureSensitivity / 100)
  const stateCopy = {
    off: 'Cámara apagada',
    starting: 'Preparando vista de cámara',
    live: liveEvent ? 'Muestra en zona de inspección · DEMO' : 'Simulación local activa',
    error: 'Fuente no disponible',
  }[scanState]

  return <section className="capture-panel">
    <div className="capture-heading">
      <div><span className="section-kicker">ESTACIÓN DE INSPECCIÓN</span><h2>Inspección en tiempo real</h2>
        <p>La cámara muestra una vista previa. Las cajas y resultados de esta estación son muestras DEMO.</p></div>
      <span className={`capture-mode-pill ${scanState === 'live' ? 'is-live' : ''}`}><i/>{scanState === 'live' ? 'DEMO EN VIVO' : 'DEMO'}</span>
    </div>

    <div className="capture-workspace">
      <div className="capture-source">
        <div className="capture-source-toolbar">
          <label className="capture-lot">Lote de producción<input value={lotId} onChange={event => setLotId(event.target.value)} maxLength={100} placeholder="Ej. LOTE-2026-12"/></label>
          <span className={`capture-engine-status ${scanState === 'live' ? 'is-ready' : scanState === 'error' ? 'is-error' : ''}`}><i/>{stateCopy}</span>
        </div>

        <div className="capture-live-stage" style={videoSize ? { aspectRatio: `${videoSize.width} / ${videoSize.height}` } : undefined}>
          {!source && <div className="capture-stage-empty"><span className="stage-camera-icon">◉</span><b>Conecta una fuente de imagen</b><small>Enciende una cámara o carga un video de ejemplo.</small></div>}
          <video ref={videoRef} className="capture-video" controls playsInline muted aria-label="Vista de cámara o video para inspección en vivo"
            onLoadedMetadata={event => setVideoSize({ width: event.currentTarget.videoWidth, height: event.currentTarget.videoHeight })}
            onPlay={() => setScanState('starting')}
            onPause={() => { if (source === 'video') void closePieceEvent() }}
            onEnded={() => void closePieceEvent()}
          />
          {source && <div className={`capture-live-badge ${alertDetections.length ? 'has-alert' : ''}`}><i/>{alertDetections.length ? `Anomalía DEMO · ${alertDetections.length}` : liveCleanPiece ? 'Muestra limpia · DEMO' : scanState === 'live' ? 'Sin detección en este cuadro' : 'Esperando imagen'}</div>}
          {liveResult?.detections?.map((detection, index) => <div
            className={`capture-detection-box ${detection.className === 'no_defect' ? 'is-clear' : ''}`}
            key={`live-${detection.classId}-${index}`}
            style={{ left: `${detection.x * 100}%`, top: `${detection.y * 100}%`, width: `${detection.width * 100}%`, height: `${detection.height * 100}%` }}
            title={`${DETECTION_NAMES[detection.className] || detection.className} · ${Math.round(detection.confidence * 100)}%`}
          ><span>{DETECTION_NAMES[detection.className] || detection.className} · {Math.round(detection.confidence * 100)}%</span></div>)}
          {source && <div className="capture-frame-meta">DEMO · detecciones simuladas{liveEvent ? ` · evento ${liveEvent.count}` : ''}</div>}
        </div>

        <div className="capture-actions">
          {!source && <button type="button" className="button-primary" onClick={startCamera}>Iniciar cámara</button>}
          <label className="button-secondary capture-file-button">Cargar video de ejemplo<input type="file" accept="video/*" onChange={event => attachVideoFile(event.target.files?.[0])}/></label>
          <label className="button-secondary capture-file-button">Analizar imagen<input type="file" accept="image/jpeg,image/png" onChange={event => submitImage(event.target.files?.[0])}/></label>
          {source && <button type="button" className="button-secondary" onClick={captureFrame} disabled={busy}>Guardar cuadro actual</button>}
          {source && <button type="button" className="capture-stop" onClick={stopSource}>Detener cámara</button>}
        </div>

        {source && <div className="capture-live-options">
          <label className="capture-sensitivity-control"><span><b>Sensibilidad DEMO <strong>{captureSensitivity}%</strong></b><small>Solo cambia el ejemplo de detección simulado.</small><input type="range" min="20" max="80" step="5" value={captureSensitivity} onChange={event => setCaptureSensitivity(Number(event.target.value))}/></span></label>
          <label><input type="checkbox" checked={autoCapture} onChange={event => setAutoCapture(event.target.checked)}/><span><b>Guardar muestras automáticamente</b><small>Una imagen por evento de demostración.</small></span></label>
          <label className="capture-sound-option"><input type="checkbox" checked={soundEnabled} onChange={event => {
            if (event.target.checked) prepareAlertAudio()
            setSoundEnabled(event.target.checked)
          }}/><span><b>Alerta sonora</b><small>Un aviso al iniciar cada posible detección de ejemplo.</small></span></label>
        </div>}
        {scanState === 'error' && <div className="capture-error" role="alert"><span>No se pudo acceder a la cámara o al archivo seleccionado.</span><button type="button" onClick={() => source === 'video' ? setScanState('starting') : startCamera()}>Reintentar</button></div>}
        <p className="capture-hint">Las detecciones se generan como ejemplo local; no son resultados de un detector de IA.</p>
      </div>

      <div className="capture-feedback">
        <div className="capture-review-heading"><div><span className="section-kicker">RETROALIMENTACIÓN</span><h3>Revisión del inspector</h3></div><span className="capture-pending-count">{pending.length} pendientes</span></div>
        <div className="capture-queue-tools">
          <input type="search" value={pieceFilter} onChange={event => setPieceFilter(event.target.value)} placeholder="Buscar por folio o lote" aria-label="Buscar pieza por folio o lote"/>
          <div className="capture-queue-tabs" role="group" aria-label="Filtrar capturas"><button className={queueFilter === 'pending' ? 'selected' : ''} onClick={() => setQueueFilter('pending')}>Pendientes</button><button className={queueFilter === 'all' ? 'selected' : ''} onClick={() => setQueueFilter('all')}>Todas</button></div>
        </div>
        <div className="capture-piece-list" role="list" aria-label="Capturas disponibles">
          {visiblePieces.slice(0, 8).map(piece => {
            const status = piece.feedback ? 'Revisada' : piece.inference.status === 'auto_resolved' ? 'Auto · DEMO' : piece.inference.status === 'failed' ? 'Sin clasificar' : 'Pendiente'
            return <button type="button" role="listitem" className={`capture-piece-option ${activeSelectedId === piece.id ? 'is-selected' : ''}`} aria-pressed={activeSelectedId === piece.id} key={piece.id} onClick={() => {
            setSelectedId(piece.id)
            onSelectCapture?.(piece.id)
            setLabels(piece?.feedback?.labels || labelsFromPrediction(piece))
            setNote(piece?.feedback?.note || '')
            }}><span><b>{piece.id}</b><small>Lote {piece.lotId}</small></span><em className={piece.reviewRequired ? 'is-pending' : piece.feedback ? 'is-reviewed' : 'is-auto'}>{status}</em></button>
          })}
          {!visiblePieces.length && <p className="capture-list-empty">{pieces.length ? 'No hay resultados para esta búsqueda.' : 'Todavía no hay capturas.'}</p>}
          {visiblePieces.length > 8 && <small className="capture-list-more">Mostrando 8 de {visiblePieces.length}. Busca por folio o lote para encontrar otra.</small>}
        </div>

        {selected ? <>
          <div className="capture-selected-summary"><span className={`capture-result-dot ${selected.inference.status === 'auto_resolved' ? 'is-ok' : 'is-review'}`}/><span><b>{selected.feedback ? 'Retroalimentación guardada' : selected.inference.status === 'auto_resolved' ? 'Resultado automático · DEMO' : selected.inference.status === 'failed' ? 'Sin clasificar · DEMO' : 'Requiere revisión · DEMO'}</b><small>{selected.id} · Lote {selected.lotId}</small></span></div>
          <div className="capture-detection-view" style={selected.inference.imageSize ? { aspectRatio: `${selected.inference.imageSize.width} / ${selected.inference.imageSize.height}` } : undefined}>
            <img className="capture-preview" src={selected.imageUrl} alt={`Captura de ${selected.id}`}/>
            {selected.inference.detections?.map((detection, index) => <div
              className={`capture-detection-box ${detection.className === 'no_defect' ? 'is-clear' : ''}`}
              key={`saved-${detection.classId}-${index}`}
              style={{ left: `${detection.x * 100}%`, top: `${detection.y * 100}%`, width: `${detection.width * 100}%`, height: `${detection.height * 100}%` }}
              title={`${DETECTION_NAMES[detection.className] || detection.className} · ${Math.round(detection.confidence * 100)}%`}
            ><span>{DETECTION_NAMES[detection.className] || detection.className} · {Math.round(detection.confidence * 100)}%</span></div>)}
          </div>
          {selected.inference.detail && <p className="capture-error">{selected.inference.detail}</p>}
          <div className="capture-predictions">{DEFECTS.map(([key, label]) => {
            const value = selected.inference.predicted?.[key]
            return <span className={value === null ? 'is-uncertain' : value ? 'is-detected' : ''} key={key}>{label}<b>{value === null || value === undefined ? 'Revisar' : value ? 'Posible' : 'No detectado'}</b></span>
          })}</div>
          {selected.reviewRequired && <form onSubmit={saveFeedback}>
            <fieldset className="capture-labels"><legend>Etiqueta confirmada por {inspector}</legend>
              {DEFECTS.map(([key, label]) => <label key={key}><input type="checkbox" checked={Boolean(labels[key])} onChange={() => setLabels(current => ({ ...current, [key]: !current[key] }))}/>{label}</label>)}
            </fieldset>
            <label className="capture-note">Nota de retroalimentación DEMO<textarea value={note} onChange={event => setNote(event.target.value)} maxLength={1000} rows={2} placeholder="Describe qué observaste en esta muestra"/></label>
            <button className="button-primary capture-save-feedback" type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar retroalimentación'}</button>
            <small className="capture-feedback-note">La corrección se guarda solo en este navegador. No se entrena ningún modelo.</small>
          </form>}
          {!selected.reviewRequired && selected.feedback && <p className="capture-reviewed-note">La retroalimentación de esta muestra quedó guardada en el historial local.</p>}
          {selected.inference.status === 'auto_resolved' && !selected.feedback && <p className="capture-auto-note">Esta muestra se muestra como resuelta automáticamente en la demostración. No es una predicción real.</p>}
          {selected.inference.status === 'failed' && <p className="capture-auto-note">Esta muestra no se pudo clasificar en la demostración.</p>}
        </> : <div className="capture-empty"><b>{visiblePieces.length ? 'Selecciona una captura' : 'No hay piezas pendientes'}</b><span>{visiblePieces.length ? 'Aquí aparecen la imagen y los resultados de ejemplo.' : 'Las muestras de demostración aparecerán al avanzar una pieza frente a la cámara.'}</span></div>}
      </div>
    </div>
    {message && <p className="capture-message" role="status">{message}</p>}
  </section>
}
