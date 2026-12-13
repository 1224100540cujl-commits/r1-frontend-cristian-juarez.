# Barro & Forma — frontend

Interfaz para mostrar el flujo de inspección de piezas de cerámica y talavera. Está hecha con React y Vite.

## Iniciar

Instala Node.js y npm. En una terminal, desde esta carpeta, ejecuta:

```bash
npm install
npm run dev
```

Vite mostrará la dirección local para abrir la aplicación. Para generar la compilación:

```bash
npm run build
```

## Secciones

- **Resumen:** indicadores y actividad de inspección.
- **Inspección:** vista previa de cámara, carga de imágenes y revisión de muestras.
- **Historial:** consulta de capturas anteriores.
- **Lotes:** capturas agrupadas por lote.
- **Demo:** ejemplos de interfaz identificados como demostrativos.

Las detecciones de la interfaz son ejemplos locales y llevan la marca DEMO; no son resultados de un sistema de IA. La revisión de cámara y del flujo integrado se hará con el equipo.

## Agentes

Las instrucciones de los agentes frontend están en `agents/frontend/`. El registro de ejecución está en `agents/ejecuciones/README.md` y las observaciones de revisión en `OBSERVACIONES-RESUELTAS.md`.

## Archivos

- `src/App.jsx`: navegación y pantallas.
- `src/CapturePanel.jsx`: estación de inspección.
- `src/demoData.js`: muestras iniciales y guardado local.
- `src/*.css`: estilos de la interfaz.
- `public/` y `src/assets/`: recursos visuales, incluida la imagen DEMO.
