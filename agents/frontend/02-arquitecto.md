# Arquitectura frontend - Inspección cerámica

## Rol

Aqui deja claro como se va a mover la información de la pantalla usando ejemplos locales, para que todo funcione sin back. No implementes servidor, API, base de datos, entrenamiento ni modelo.

## Entidades demo

Define un conjunto local pequeño y consistente de capturas con `id`, `lotId`, `capturedAt`, `imageUrl` (asset local), `source`, `inference`, `reviewRequired`, `feedback`, `inspector` y `reviewedAt`. Reutiliza los mismos registros en Resumen, Inspección, Historial y Lotes.

Estados del fixture:
- `auto_resolved`: caso confiable resuelto automáticamente; no ofrece confirmacion humana.
- `review_required`: caso incierto; abre imagen, etiquetas y nota para feedback.
- `failed`: estado técnico demo/no clasificado; nunca significa pieza conforme.

Ojo, incluye ejemplos marcados DEMO: automático, duda y error; cuatro clases: grieta, burbuja, decoloración y esmaltado. No presentes fixture como captura real.

## Flujo y contratos

- La fuente es un modulo/servicio mock local del frontend. La UI debe funcionar sin llamar a `/api`, Python, SQLite ni servicios externos.
- Mantener los fixtures detras de un adaptador local sencillo para poder sustituirlos por datos reales en otro proyecto futuro. Esa conexion no es parte de esta entrega.
- No simules un badge de API/modelo conectado. La simulación debe identificarse como DEMO en pantalla.
- Conserva las diferencias entre puntajes de fixtures (`tieneGrieta`, etc.) y nombres cortos del contrato futuro. Mapea en un único lugar; no cambies los valores fuente.
- Una corrección solo se solicita en `review_required`. Resultado automático permanece consultable, no pide aprobar.

## Regla de muestra

La regla didactica `grieta || (decoloración && burbuja)` pertenece exclusivamente a la muestra ilustrativa plegada. No la uses como politica de la cámara ni como clasificador de capturas demo.

## Persistencia local y limites

Se permite estado React o `localStorage` para que filtros y feedback demo sobrevivan navegación/recarga. No almacenar fotos binarias ni editar claves/backend existentes. Deja claro que feedback local no entrena modelo alguno.

## Entrega

Explica que componentes usan esos datos, como cambian de estado y que limites tiene esta demo.
