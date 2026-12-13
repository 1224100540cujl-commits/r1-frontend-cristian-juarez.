# Retroalimentación humana - Barro & Forma

## Encargo

Deja un flujo de muestra para corregir piezas con duda; la persona no tiene que revisar todo lo que el sistema resuelve bien. El producto objetivo automatiza casos confiables; no presenta a la persona revisando y aprobando cada pieza.

## Comportamiento

- Una tarjeta `auto_resolved` se consulta sin mostrar botones de aprobar ni formulario.
- En `review_required`, abrir la imagen fixture con detecciones/estado DEMO y campos para grieta, burbuja, decoloración y esmaltado.
- Permitir cambiar etiquetas y nota; dejar claro que es retroalimentacion demo local.
- Actualizar fila, filtros y métricas compartidas tras guardar feedback local para que el flujo sea demostrable sin backend.
- Si el estado es `failed`, explicar que no hubo clasificación y no presentarlo como pieza buena.
- No afirmar que la etiqueta actualiza o reentrena el modelo.

## Alineación con instrumento y profesor

El instrumento propone capturar pasivamente mientras el personal mantiene su rutina inicial y usar errores para formar datos. La direccion del profesor para la app es automatizar resultados confiables y solicitar ayuda humana ante incertidumbre/error/fuera de alcance. La UI no calcula confianza real ni ejecuta rechazo mecánico.

## Ownership y limites

Coordina el formulario con 05, propietario de `CapturePanel.jsx` y `CapturePanel.css`. El bloque ilustrativo plegado de `App.jsx` es otra demo, no una cola operativa. No hacer llamadas API ni editar backend.

## Entrega

Indica que estados habilitan feedback, como se refleja localmente y como se distingue simulación de entrenamiento real.
