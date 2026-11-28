# Estado del proyecto — Frontend Bodega Tía Martha

Actualización: 2026-11-28. Registro limitado a las intervenciones de Caja;
no constituye una auditoría general del repositorio.

## Confirmado por el usuario en Railway

- Migraciones BOD-CAJA-01 y BOD-CAJA-03 aplicadas.
- Ocho permisos de Caja asignados al administrador.
- Error 403 de GET `/api/cajas` resuelto; acceso correcto confirmado.
- Se consiguió cerrar un turno desde la aplicación.
- Nueva función de cálculo de saldo de PostgreSQL verificada.

Estas confirmaciones no proceden de una nueva ejecución del agente contra Railway.

## Implementado en frontend — pendiente de revisión manual de esta versión

- Consolidación de Estado/Apertura/Cierre y resultado del último cierre.
- Ciclo BOD-UI-03: carga por pestaña en Caja, respuestas antiguas protegidas,
  separación global/local y deduplicación de GET en la API central.
- BOD-CAJA-04 (exportación y administración): CSV de la página visible en
  Movimientos/Historial; cajas físicas separadas de turnos, con alta, edición,
  habilitación/deshabilitación e historial por ID y permisos reales.
- No se ofrece eliminación física ni se simulan saldos, habilitaciones o cierres.

## Documentación y pendientes

- [Implementación de Caja](modules/caja/IMPLEMENTACION_FRONTEND.md).
- [Exportación, componente reutilizable y administración](modules/caja/EXPORTACION_Y_ADMINISTRACION.md).
- Pendiente comprobar en Railway esta ampliación: permisos, modales, CSV/Excel,
  filtros/paginación, conflictos y actualización después de operaciones.
- **BOD-PER-02 — Inventario de permisos del frontend**: Identificado que el módulo Créditos usa claves legacy `CRE_REGISTRAR`/`CRE_COBRAR` en el frontend, mientras el backend exige cuatro claves literales exactas: `cuenta-cobrar:generar`, `cuenta-cobrar:ver`, `pago-cuenta:registrar`, `pago-cuenta:ver`. Brecha de autorización no resuelta sin migración de catálogo. Pendiente de alinear frontend con claves reales del backend.
- Las pruebas automatizadas históricas de BOD-CAJA-02 no certifican esta versión.
- No se ejecutaron suites, compilaciones, cambios de backend/PostgreSQL, commits
  ni despliegues en esta intervención.
