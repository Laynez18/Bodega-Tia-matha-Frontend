# Seguridad — entrada documental

BOD-SEG-04 · 04/12/2026: catálogo backend automático y privilegio persistente implementados localmente; matriz frontend corregida y gestión protegida de superadministrador en `seguridad/permisos.js/.html`. Continuación sobre cambios Git: bloqueo de envíos simultáneos y endurecimiento de carreras de privilegio/backend. Requiere migración 06/bootstrap aún no ejecutados y despliegue autorizado. Resultado manual confirmado SEG-03: 113 permisos, 85 nuevos asignados a ADMINISTRADOR; 03/04 pendientes. Evidencia anterior: 20 pruebas backend correctas; continuación: 17 dirigidas correctas, independientes, sin PostgreSQL/navegador/producción. Contrato/activación en `docs/modules/seguridad/DIAGNOSTICO_PERMISOS.md` del backend y actualización del inventario frontend.

BOD-SEG-03 · 04/12/2026: catálogo unionado de 109 claves y SQL de sincronización/concesiones **preparados, NO EJECUTADOS** en `Bodega Tia matha Backend/bodeguita-backend-main/docs/database/BOD_SEG_03_00_revision.sql` a `BOD_SEG_03_04_verificacion.sql`. Orden, IDs/actas, asignaciones aprobadas RN-07 y propuesta de superadministrador en `docs/modules/seguridad/DIAGNOSTICO_PERMISOS.md` del backend; claves frontend actuales en el inventario enlazado abajo. Política del resto de roles/módulos pendiente, no inferida. Sin cambios de código ni bypass del menú.

## Fuentes disponibles

- [INVENTARIO_PERMISOS_FRONTEND.md](INVENTARIO_PERMISOS_FRONTEND.md): BOD-PER-02, inspección previa de claves y discrepancias de Créditos; no catálogo exhaustivo certificado.
- [SEGURIDAD_Y_NAVEGACION.md](../../frontend/SEGURIDAD_Y_NAVEGACION.md): BOD-SEG-001, protección transversal, sesiones y pruebas históricas.
- [INTEGRACION_API.md](../../frontend/INTEGRACION_API.md): cliente, caché, CSRF y procedencia contractual.

La seguridad transversal se mantiene en `docs/frontend/`; el inventario modular se trasladó desde `docs/seguridad/` a esta carpeta en BOD-DOC-01-F. No se eliminaron hallazgos ni se generó una documentación completa de formularios de Seguridad no revisados.

## Siguiente alcance

Sincronización de permisos, continuando el diagnóstico BOD-PER-02: confirmar matrices del backend y permisos literales antes de cambiar rutas, controles o catálogo. Las sugerencias de mapeo del inventario son propuestas no aprobadas.

Quedan por confirmar asociaciones de Reportes, Empleados y cobertura con usuarios reales. El estado general y la prioridad se mantienen en [ESTADO_PROYECTO.md](../../ESTADO_PROYECTO.md) y [ROADMAP.md](../../ROADMAP.md).
