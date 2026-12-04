# Caja — entrada documental

## Alcance documentado

Estado/Apertura/Cierre, movimientos, historial, administración de cajas físicas, exportación CSV e integraciones financieras con Ventas, Compras y Créditos. No se reconstruye documentación ni se modifica la implementación en BOD-DOC-01-F.

1. [IMPLEMENTACION_FRONTEND.md](IMPLEMENTACION_FRONTEND.md): BOD-CAJA-02 a 04, flujos, idempotencia, fuentes y límites de pruebas.
2. [EXPORTACION_Y_ADMINISTRACION.md](EXPORTACION_Y_ADMINISTRACION.md): BOD-CAJA-04, extracto API administrativo, componente CSV y lista de validación manual.

Ambos informes se conservan. Sus resultados y expresiones temporales se refieren a sus intervenciones originales; el estado recuperable actual está en [ESTADO_PROYECTO.md](../../ESTADO_PROYECTO.md).

## Aprobación y pendientes

El responsable confirma aprobación funcional y visual previa de Caja. No equivale a certificación exhaustiva; falta precisar versión y si incluyó toda la ampliación de administración/exportación. Conservar las listas manuales de los informes hasta confirmar esa cobertura.

El backend local no disponible fue un antecedente, no una comprobación actual. Las confirmaciones Railway son del usuario y las pruebas históricas usan API simulada. No repetir auditoría general de Caja sin necesidad/autorización.

## Contratos

Los informes registran origen backend y extractos, no un contrato frontend independiente. Revisión exacta y sincronización actual no confirmadas: [fuentes contractuales](../../frontend/INTEGRACION_API.md#fuentes-contractuales). No se generan campos/endpoints nuevos ni un `CONTRATO_API.md` especulativo.
