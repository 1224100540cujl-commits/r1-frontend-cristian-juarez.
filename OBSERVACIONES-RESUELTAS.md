# Observaciones de revisión

Estas observaciones están resumidas con base en los comentarios que recibí. No tengo la redacción original del docente.

| Observación | Estado | Evidencia en el proyecto |
| --- | --- | --- |
| El sistema debía inspeccionar automáticamente y pedir ayuda solo cuando tuviera dudas. | Aplicado al flujo DEMO local. Los resultados automáticos no piden aprobación; el formulario aparece solo en muestras marcadas `reviewRequired`. | `src/CapturePanel.jsx`, `src/demoData.js` |
| Había una pantalla parecida a otra y que no hacía falta. | Resuelto. La muestra fija está plegada y marcada como Demo dentro de Inspección. | `src/App.jsx`, sección `inspection-demo` |
| Algunos agentes repetían o contradecían instrucciones. | Los agentes frontend comparten datos DEMO locales y separan responsabilidades por pantalla y archivo. | `agents/frontend/01-orquestador.md`, `02-arquitecto.md`, `05-inspeccion.md`, `06-lotes-historial.md`, `07-revision-humana.md` y `08-qa.md` |
| Algunas instrucciones necesitaban más detalle. | Los encargos especifican estados DEMO, archivos responsables y límites de la simulación. | `agents/frontend/01-orquestador.md` a `08-qa.md` |

Los datos Demo no son resultados del modelo ni medidas de rendimiento del taller.
