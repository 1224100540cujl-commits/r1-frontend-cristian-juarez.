const STORAGE_KEY = 'barro-cv-demo-pieces'
const IMAGE_URL = '/demo-plate.svg'
const DEFECTS = ['grieta', 'burbuja', 'decoloracion', 'esmaltado']
let generatedPieceCount = 0

function makePiece({ id, lotId, status, capturedAt, predicted, detections = [], detail = null }) {
  return {
    id,
    lotId,
    capturedAt,
    imageUrl: IMAGE_URL,
    source: 'demo',
    inspector: null,
    reviewedAt: null,
    reviewRequired: status === 'review_required',
    feedback: null,
    inference: {
      status,
      predicted,
      detections,
      detail,
      durationMs: null,
      imageSize: { width: 640, height: 420 },
    },
  }
}

export const INITIAL_DEMO_PIECES = [
  makePiece({
    id: 'DEMO-0481', lotId: 'EXP-DEMO-245', status: 'auto_resolved', capturedAt: '2026-12-12T16:42:00.000Z',
    predicted: { grieta: false, burbuja: false, decoloracion: false, esmaltado: false },
    detections: [{ className: 'no_defect', classId: 0, confidence: 0.94, x: 0.22, y: 0.2, width: 0.56, height: 0.58 }],
  }),
  makePiece({
    id: 'DEMO-0482', lotId: 'EXP-DEMO-245', status: 'review_required', capturedAt: '2026-12-12T16:40:00.000Z',
    predicted: { grieta: null, burbuja: false, decoloracion: null, esmaltado: false },
    detections: [{ className: 'body_crack', classId: 1, confidence: 0.52, x: 0.38, y: 0.32, width: 0.18, height: 0.16 }],
  }),
  makePiece({
    id: 'DEMO-0483', lotId: 'EXP-DEMO-246', status: 'failed', capturedAt: '2026-12-12T16:38:00.000Z',
    predicted: { grieta: null, burbuja: null, decoloracion: null, esmaltado: null },
    detail: 'No se pudo clasificar esta muestra de demostración.',
  }),
  makePiece({
    id: 'DEMO-0484', lotId: 'EXP-DEMO-246', status: 'auto_resolved', capturedAt: '2026-12-12T16:36:00.000Z',
    predicted: { grieta: false, burbuja: true, decoloracion: false, esmaltado: false },
    detections: [{ className: 'pinhole', classId: 2, confidence: 0.83, x: 0.5, y: 0.42, width: 0.1, height: 0.1 }],
  }),
]

export function loadDemoPieces() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(stored) && stored.length ? stored : INITIAL_DEMO_PIECES
  } catch {
    return INITIAL_DEMO_PIECES
  }
}

export function saveDemoPieces(pieces) {
  try {
    const persistentPieces = pieces.map(piece => ({
      ...piece,
      imageUrl: piece.imageUrl?.startsWith('blob:') ? IMAGE_URL : piece.imageUrl,
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentPieces))
  } catch {
    return false
  }
  return true
}

export function createDemoPiece({ lotId, imageUrl = IMAGE_URL, source = 'demo' }) {
  const id = `DEMO-${Date.now().toString(36).slice(-6)}-${(generatedPieceCount + 1).toString().padStart(2, '0')}`.toUpperCase()
  const statuses = ['auto_resolved', 'review_required', 'failed']
  const status = statuses[generatedPieceCount % statuses.length]
  generatedPieceCount += 1
  const predicted = Object.fromEntries(DEFECTS.map((defect, index) => [
    defect,
    status === 'failed' || (status === 'review_required' && index === 0) ? null : index === 1 && status === 'auto_resolved',
  ]))
  const detections = status === 'failed' ? [] : [{
    className: status === 'review_required' ? 'body_crack' : 'no_defect',
    classId: 1,
    confidence: status === 'review_required' ? 0.52 : 0.91,
    x: 0.34,
    y: 0.3,
    width: 0.26,
    height: 0.24,
  }]
  return {
    ...makePiece({
      id,
      lotId: lotId.trim() || 'LOTE-DEMO',
      status,
      capturedAt: new Date().toISOString(),
      predicted,
      detections,
      detail: status === 'failed' ? 'No se pudo clasificar esta muestra de demostración.' : null,
    }),
    imageUrl,
    source: 'demo',
    originalSource: source,
  }
}

export function simulateFrame(tick) {
  const phase = tick % 14
  if (phase < 5) {
    const uncertain = phase === 2 || phase === 3
    return {
      detections: [{
        className: 'body_crack',
        classId: 1,
        confidence: uncertain ? 0.54 : 0.82,
        x: 0.34,
        y: 0.3,
        width: 0.26,
        height: 0.24,
      }],
    }
  }
  if (phase === 6) {
    return {
      detections: [{ className: 'no_defect', classId: 0, confidence: 0.93, x: 0.22, y: 0.2, width: 0.56, height: 0.58 }],
    }
  }
  return { detections: [] }
}
