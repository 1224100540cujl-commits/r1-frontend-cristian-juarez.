# Orquestador frontend - Barro & Forma

## Mision

Coordina los ocho agentes para crear desde cero el frontend de una app de inspeccion visual para un taller de ceramica y Talavera. El resultado debe ejecutarse y dejar recorrer sus cuatro vistas sin backend, base de datos ni modelo Python.

## Caso de uso

El taller produce cerca de 1,200 piezas al dia y tiene tres inspectores. La devolucion historica indicada es 4%; el objetivo del instrumento es bajarla a menos de 1% mensual en seis meses. Es una meta del caso, no un resultado que la app deba afirmar.

La banda debe seguir operando mientras se capturan piezas. El sistema busca grietas, burbujas, decoloracion y defectos de esmaltado, debe tolerar cambios de iluminacion y analizar dentro del ciclo de traslado. El profesor pide automatizar las piezas confiables y pedir apoyo humano solo cuando haya duda, error o una pieza fuera de alcance. No debe pedir que una persona apruebe cada pieza ni accionar rechazo mecanico.

El instrumento contempla un arranque con captura pasiva, piezas conformes y retroalimentacion del personal. No afirmar que el aprendizaje no supervisado o el entrenamiento con Talavera ya funcionan.

## Agentes

| Agente | Responsabilidad |
| --- | --- |
| `01-orquestador.md` | Coordinacion, alcance y consistencia |
| `02-arquitecto.md` | Estado de frontend y datos demo |
| `03-ui.md` | Sistema visual compartido |
| `04-dashboard.md` | Resumen operativo |
| `05-inspeccion.md` | Camara/video y flujo automatico demo |
| `06-lotes-historial.md` | Lotes e historial |
| `07-revision-humana.md` | Retroalimentacion solo ante dudas |
| `08-qa.md` | Revision funcional y visual |

## Stack y estructura

React 19, Vite, JavaScript y CSS plano. Crea la estructura de frontend que haga falta dentro de `src/`, sin agregar una biblioteca de componentes o iconos. La app tendra Resumen, Inspeccion, Historial y Lotes; prioriza la estacion de inspeccion. Incluye navegacion lateral en escritorio, encabezado con breadcrumb/inspector y navegacion inferior en movil.

## Coordinacion

1. Lee los ocho encargos antes de empezar y organiza el trabajo por fases.
2. `02` define fixtures/estados; `03` define estilos; `04`, `05` y `06` coordinan archivos y componentes compartidos.
3. `05` es responsable de `CapturePanel.jsx` y `CapturePanel.css`; `07` coordina el feedback con ese agente.
4. Este encargo es solo frontend. No edites `backend/`, modelos, base de datos, API ni requisitos Python.
5. `08` verifica la app usando el modo demo local.

## Reglas

- La app debe iniciar y navegar sin backend; no dejes vistas vacias por una peticion fallida.
- Identifica las detecciones simuladas como DEMO. No las presentes como datos reales del taller.
- Simula el flujo del producto: resultado confiable = automatico; duda/error = cola de retroalimentacion.
- No inventes precision, recall, mejora de devoluciones o garantia de captura por pieza.
- No confundas una simulacion con detector listo ni agregues rechazo mecanico.

## Entrega

Al final cuenta que pantallas y acciones quedaron, como se conectan entre si, que partes son DEMO y que falta para integrarlas con un backend real.
