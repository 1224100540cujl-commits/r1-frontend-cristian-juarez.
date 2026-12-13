# Observaciones de revisión

Estas observaciones están resumidas con base en los comentarios que recibí. No tengo la redacción original del docente.

| Observación | Estado | Evidencia en el proyecto |
| --- | --- | --- |
| El sistema debía inspeccionar automáticamente y pedir ayuda solo cuando tuviera dudas. | Aplicado a las capturas reales. Las piezas con estado automático no piden aprobación; el formulario aparece cuando la API indica `reviewRequired`. | `src/CapturePanel.jsx` |
| Había una pantalla parecida a otra y que no hacía falta. | Resuelto. La muestra fija está plegada y marcada como Demo dentro de Inspección, separada de la estación real. | `src/App.jsx`, sección `inspection-demo` |
| Algunos agentes repetían o contradecían instrucciones. | Los agentes frontend indican que el backend define el estado de la captura y que la revisión humana se usa para los casos que la requieren. También delimitan los archivos que le corresponden a cada agente. | `agents/frontend/01-orquestador.md`, `02-arquitecto.md`, `05-inspeccion.md`, `07-revision-humana.md` y `08-qa.md` |
| Algunas instrucciones necesitaban más detalle. | Los encargos indican estados, rutas de API, archivos y límites de la información Demo. | `agents/frontend/01-orquestador.md` a `08-qa.md` |

Los datos Demo no son resultados del modelo ni medidas de rendimiento del taller.
