# Navegación

Actualización BOD-UI-07 · 2026-12-04. Describe el **marco persistente con iframe ya existente**; no migración a SPA ni cambio de seguridad en esta intervención.

## Arquitectura vigente

| Ámbito | Comportamiento |
|---|---|
| Documento anfitrión | Sidebar, encabezado, usuario y escenario persistentes creados por `assets/marco-navegacion.js` |
| Módulo administrativo | Documento independiente dentro de `iframe[data-modulo-persistente]`, con guard y sus propios scripts/formularios/modales |
| Cambio de módulo | Navegación del documento hijo; no conservación automática de su DOM, formularios o intenciones |
| Demo pública | Mantiene su navegación persistente e inicializadores documentados en COMPONENTES_UI |
| Preferencias | Tema, estado y scroll de menú mediante mecanismos existentes; sin nueva preferencia de densidad |

Las guías BOD-SEG-001 describen el antecedente de navegación completa. La revisión BOD-UI-06 detectó que el código incorporaba después este marco; no atribuir la implementación del iframe a BOD-UI-07.

## Acceso, ciclo y navegación conservados

- `assets/verificar-sesion.js` verifica sesión/ruta/permisos antes de revelar contenido y ejecutar scripts diferidos de `template#scripts-protegidos`. No convertir ES modules a scripts clásicos.
- El guard llama al marco en el documento superior; en el hijo materializa scripts y conserva la inicialización heredada compatible `DOMContentLoaded`.
- `assets/navegacion-persistente.js` deriva navegación hacia marco/padre cuando corresponda. Rutas/hashes, sincronización de URL e historial se conservan.
- `assets/rutas-protegidas.js` y `inject-sidebar.js` filtran rutas/enlaces. Inicio requiere sesión; UI visual no concede permisos.
- Marco valida origen/fuente de mensajes, sincroniza tema con el hijo y respeta la salida pendiente del flujo financiero existente. Ningún cambio de esas comprobaciones.
- 401/logout/BFCache/visibilidad siguen sus mecanismos existentes; descripción de sesión/CSRF en [INTEGRACION_API.md](INTEGRACION_API.md).

## Cambios exclusivamente visuales BOD-UI-07

- Sidebar y skeleton usan `--ui-sidebar-w`: 224 px compacta.
- Encabezado usa mínimo `--ui-header-h`: 52 px, permite envolver. Menú por debajo de 992; marca uniforme “Bodega Tía Martha”.
- `inject-sidebar.js` ya no fuerza 250 px inline; `marco-navegacion.js` cambia solo clase `d-md-none` a `d-lg-none` del botón.
- `componentes-ui.css` conserva ocultación de sidebar/header redundantes dentro de iframe; habilita scroll vertical del contenido, sin ocultar columnas por posición.
- `proteccion-inicial.css` cambia solo offset/fondo/scroll de estado dentro del marco. Barrera y reglas de sesión intactas.
- Colores aceptan `oscuro` y `dark` en CSS sin reescribir `mm-theme`; padre e hijo comparten tokens por cargar las mismas hojas, no por herencia entre documentos.

## Límites

Salir del documento puede perder datos sin guardar. Las intenciones financieras solo viven en memoria: no se añade almacenamiento local ni se afirma recuperación tras recarga.

Subpestañas de Reportes/Kardex conservan incompatibilidades diagnosticadas con hashes; cambiar su navegación requiere intervención funcional separada. No se declara resuelto por el nuevo CSS.

Una SPA administrativa o conservación real de formularios queda fuera de alcance. Checklist visual y validaciones pendientes: [PRUEBAS_VISUALES.md](PRUEBAS_VISUALES.md).
