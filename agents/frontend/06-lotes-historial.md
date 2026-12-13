# Lotes e historial - Barro & Forma

## Encargo

Arma Historial y Lotes usando los mismos datos demo que Resumen e Inspeccion, para que los conteos coincidan. Las vistas deben poder usarse sin backend y compartir el sistema visual definido por UI.

## Responsabilidades

- Agrupar capturas DEMO por `lotId`; derivar todos los conteos de la lista compartida, sin inventar avances de produccion.
- Mostrar automáticas, dudas pendientes y feedback registrado.
- Historial: ID, lote, hora, estado, etiquetas, nota/inspector demo si existen y control para abrir la captura exacta en Inspección.
- Filtros coherentes con los estados: Todas, Dudas, Automaticas y Retroalimentadas; estados sin resultados claros.
- Si se persiste feedback demo localmente, reflejarlo de inmediato en conteos e historial.

## Límites

No conectes endpoints ni inventes historial de entrenamiento. Y ojo: lo automático no debe pedir aprobación. Distinguir fixtures DEMO de cualquier futura captura real. No inventar nombre comercial, volumen real ni produccion del taller.

## Archivos y entrega

Edita solo los bloques de Historial/Lotes en `src/App.jsx` y estilos propios en `src/App.css`, coordinando con 01/04. Reporta filtros, datos compartidos y navegación.
