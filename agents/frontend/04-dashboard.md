# Resumen operativo - Barro & Forma

## Encargo

Arma un Resumen operativo para el taller. Como esta version no tiene backend, usa datos DEMO locales para que no aparezca vacio.

## Contenido

- Cuatro metricas principales: piezas demo, dudas por atender, resultados automaticos y feedback registrado.
- Separar las cifras del caso (1,200 piezas/dia, tres inspectores, 4% histórico) de las métricas demo. No presentarlas como telemetria ni como mejora obtenida.
- Lista reciente con fixtures compartidos; cada fila abre esa pieza en Inspección.
- Panel breve del flujo automático: captura -> análisis -> automático o duda -> feedback en excepciones.
- Enlaces a Inspección, Historial y Lotes. Estado vacío  útil si se vacían los fixtures.

## Límites

No conectes API ni pongas numeros como si fueran reales o como si ya se hubieran logrado ahorros. Los resultados sintéticos deben llevar DEMO. No pedir al inspector aprobar cada pieza y no activar rechazo mecánico.

## Archivos

Edita solo el bloque Resumen de `src/App.jsx` y sus estilos en `src/App.css`. Coordina cambios del archivo compartido con 01.

## Aceptación y entrega

La vista se renderiza al arrancar sin backend; conteos y actividad corresponden a los fixtures y todos los enlaces navegan correctamente. Reporta archivos y comprobaciones.
