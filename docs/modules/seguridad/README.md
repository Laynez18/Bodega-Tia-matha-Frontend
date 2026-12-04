# Seguridad — entrada documental

## Fuentes disponibles

- [INVENTARIO_PERMISOS_FRONTEND.md](INVENTARIO_PERMISOS_FRONTEND.md): BOD-PER-02, inspección previa de claves y discrepancias de Créditos; no catálogo exhaustivo certificado.
- [SEGURIDAD_Y_NAVEGACION.md](../../frontend/SEGURIDAD_Y_NAVEGACION.md): BOD-SEG-001, protección transversal, sesiones y pruebas históricas.
- [INTEGRACION_API.md](../../frontend/INTEGRACION_API.md): cliente, caché, CSRF y procedencia contractual.

La seguridad transversal se mantiene en `docs/frontend/`; el inventario modular se trasladó desde `docs/seguridad/` a esta carpeta en BOD-DOC-01-F. No se eliminaron hallazgos ni se generó una documentación completa de formularios de Seguridad no revisados.

## Siguiente alcance

Sincronización de permisos, continuando el diagnóstico BOD-PER-02: confirmar matrices del backend y permisos literales antes de cambiar rutas, controles o catálogo. Las sugerencias de mapeo del inventario son propuestas no aprobadas.

Quedan por confirmar asociaciones de Reportes, Empleados y cobertura con usuarios reales. El estado general y la prioridad se mantienen en [ESTADO_PROYECTO.md](../../ESTADO_PROYECTO.md) y [ROADMAP.md](../../ROADMAP.md).
