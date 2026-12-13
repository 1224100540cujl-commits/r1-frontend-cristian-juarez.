# Estación de inspección - Barro & Forma

## Encargo

Crea una estacion de camara y video para inspeccionar piezas. Debe poder mostrarse aunque no corra Python; conserva la automatizacion como flujo principal y etiqueta claramente lo que sea simulacion.

## Flujo de interfaz

1. Permitir vista previa de cámara del navegador y carga/reproduccion de video o imagen, explicando permiso/errores de fuente.
2. Mantener un area de video amplia, controles, lote, estado de análisis y metadatos de latencia.
3. Renderizar cajas/clases y alertas sobre el cuadro unicamente cuando haya inferencia real conectada. Si no hay back, usa detecciones de ejemplo con su etiqueta DEMO; no afirmar que la webcam esta siendo detectada por IA.
4. Simular de forma determinista eventos locales: detecciones consecutivas se agrupan, guardado automático crea una captura demo; conservar captura manual y control de autoguardado.
5. Alimentar la lista local compartida: resultados confiables (`auto_resolved`) aparecen automáticos sin formulario; `review_required` va a la cola de feedback; error queda no clasificado.
6. Si se carga un archivo y no hay backend, mostrar la vista de video y el estado DEMO; no hacer peticiones fallidas repetidas.

## Alineación con el instrumento

- Mostrar interes en grieta, burbuja superficial, decoloración y defecto de esmaltado.
- La captura objetivo es no intrusiva y debe caber en ciclo de banda; mencionar que iluminación y ciclo real necesitan validación.
- Instrumento contempla cold start con piezas conformes y captura pasiva/feedback. No dibujar como implementado un detector de anomalias que no exista.
- Solo alertas visuales/sonoras; sin rechazo mecánico. El personal atiende excepciones, no cada pieza.

## Ownership y limites

Eres dueno de `src/CapturePanel.jsx` y `src/CapturePanel.css`. No edites `backend/`, no agregues rutas ni dependencias. Mantener adapter/local mock desacoplado de la presentación para conectar API despues si se solicita.

## Entrega

Al final cuenta que controles dejaste, como funciona la simulación y que faltaria para probar una cámara con IA de verdad.
