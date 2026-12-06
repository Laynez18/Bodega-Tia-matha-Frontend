# Índice documental — Frontend

- [BOD-FINAL-01 — acabado visual de entrega 1.0](BOD_FINAL_01.md): paleta/sidebar y presentación de Dashboard/Reportes, sin cambios de operación; IMPLEMENTADO, aceptación visual pendiente y sin despliegue. Manuales preservados.

## Manual oficial

- [Manual de usuario — BOD-DOC-01](manuales/MANUAL_USUARIO.md): 17 capítulos desarrollados y 50 figuras pendientes; procedimientos, nueve reportes, solución de problemas y glosario. Revisión humana y datos editoriales pendientes, sin certificación de despliegue. Manual técnico en `docs/manuales/MANUAL_PROGRAMADOR.md` del repositorio backend.

BOD-SEG-01 · 05/12/2026: cinco vistas de Seguridad consolidadas, **EN VALIDACIÓN MANUAL**, SQL/backend/despliegue y aceptación reales pendientes. [Contrato y checklist de Seguridad](modules/seguridad/README.md#bod-seg-01--consolidación--05122026), estado actualizado en `ESTADO_PROYECTO.md`; conservar SEG-04 y no repetir auditorías.

BOD-INV-04-F · 2026-12-04: integración V2 implementada en las seis vistas; páginas SQL de 20, contadores y CSV completo, productos/catálogos/presentaciones y lecturas de existencias/lotes. **EN VALIDACIÓN**, motor desactivado y dependencias SQL/permisos/HTTP pendientes. Contrato efectivo cotejado directamente con backend; [integración vigente](modules/inventario/INTEGRACION_API.md) y [checklist manual](modules/inventario/PLAN_IMPLEMENTACION.md). Los estados inferiores son antecedentes.

BOD-UI-08 · 2026-12-04: identidad carmín/Inter/isotipo y componentes consolidados sobre UI-07; contrato permanente en [ESTANDARES_UI.md](frontend/ESTANDARES_UI.md), temas en `assets/themes.css` y checklist único en [PRUEBAS_VISUALES.md](frontend/PRUEBAS_VISUALES.md). IMPLEMENTADO, aceptación humana pendiente.

Consolidación BOD-DOC-01-F · 2026-12-04. Documentación, no certificación del sistema.

Actualización focalizada: BOD-INV-03-F · 2026-12-04 · seis vistas de Inventario implementadas con lecturas heredadas; nuevo modelo/CRUD/paginación/exportación pendientes de contrato. Checklist manual en el plan existente.

BOD-UI-07 · 2026-12-04: BOD-UI-05/06 aprobados e implementados en ocho etapas visuales. **IMPLEMENTADO, pendiente aceptación humana**; sin commit/push/despliegue. Consultar el checklist único antes de cerrar.

## Recuperar el contexto

Seguir el orden de [AGENTS.md](../AGENTS.md). Leer primero [ESTADO_PROYECTO.md](ESTADO_PROYECTO.md); después elegir solo la documentación pertinente de este índice.

| Documento | Responsabilidad |
|---|---|
| [CONTEXTO_PROYECTO.md](CONTEXTO_PROYECTO.md) | Propósito, alcance y límites entre repositorios |
| [ARQUITECTURA.md](ARQUITECTURA.md) | Estructura técnica y ejecución reales |
| [ESTADO_PROYECTO.md](ESTADO_PROYECTO.md) | Situación recuperable, intervención actual, bloqueos y siguiente tarea |
| [ROADMAP.md](ROADMAP.md) | Orden provisional de trabajo |
| [DECISIONES.md](DECISIONES.md) | Decisiones, justificación y aprobación |

## Técnica compartida

| Documento vigente | Contenido / procedencia |
|---|---|
| [COMPONENTES_UI.md](frontend/COMPONENTES_UI.md) | BOD-UI-001: helpers, skeletons, botones, errores, confirmación y validación |
| [NAVEGACION.md](frontend/NAVEGACION.md) | Marco persistente con iframe, ciclo documental y cambios visuales sin alterar seguridad |
| [INTEGRACION_API.md](frontend/INTEGRACION_API.md) | Cliente HTTP, sesión, CSRF, permisos, cachés y fuentes contractuales |
| [ESTANDARES_UI.md](frontend/ESTANDARES_UI.md) | Tokens/dimensiones definitivos BOD-UI-07, compacto, temas y accesibilidad |
| [SEGURIDAD_Y_NAVEGACION.md](frontend/SEGURIDAD_Y_NAVEGACION.md) | Evidencia BOD-SEG-001, implementación y pruebas históricas; no certifica producción |
| [PROPUESTA_LOGIN.md](frontend/PROPUESTA_LOGIN.md) | Propuesta BOD-UI-05 e implementación BOD-UI-07: login 55/45 y SVG original |
| [PLAN_MEJORA_VISUAL.md](frontend/PLAN_MEJORA_VISUAL.md) | Antecedente BOD-UI-06 y ejecución BOD-UI-07: ocho etapas, archivos, compatibilidad y bloqueos |
| [PRUEBAS_VISUALES.md](frontend/PRUEBAS_VISUALES.md) | Checklist único, resultados dirigidos, pendientes humanos y preparación de commit |

Reserva histórica: BOD-SEG-001 describe el antecedente; NAVEGACION ya está conciliado con el marco iframe vigente. Los informes previos no certifican esta versión ni sustituyen el checklist humano.

## Módulos documentados

- **Inicio y Reportes:** [BOD-DASH-REP-01 — integración, formatos y validación](modules/reportes/INTEGRACION_API.md). Nueve apartados, Dashboard independiente por bloques, fuentes reales y exportaciones completas Excel XML/PDF; EN VALIDACIÓN MANUAL, sin SQL nuevo ni datos ficticios.

- **Ventas y Créditos:** [BOD-VEN-CRE-01: interfaz, integración y aceptación pendiente](modules/ventas/INTEGRACION_VENTAS_CREDITOS.md). Tres secciones por módulo, venta en tres pasos, packs, clientes y deuda/abono; SQL y QR propio pendientes de revisión/configuración.

- **Compras y Proveedores:** [BOD-COM-01](modules/compras/README.md), [interfaz](modules/compras/INTERFAZ.md), [integración y checklist](modules/compras/IMPLEMENTACION.md). Órdenes/recepción/proveedores sin pagos; implementado, validación manual pendiente.

- **Caja:** [README](modules/caja/README.md), [implementación frontend](modules/caja/IMPLEMENTACION_FRONTEND.md), [exportación y administración](modules/caja/EXPORTACION_Y_ADMINISTRACION.md). Se conservan los dos documentos originales.
- **Seguridad:** [README](modules/seguridad/README.md), [inventario de permisos BOD-PER-02](modules/seguridad/INVENTARIO_PERMISOS_FRONTEND.md). Trasladado desde `docs/seguridad/`, sin descartar hallazgos.
- **Inventario:** [AUDITORIA.md](modules/inventario/AUDITORIA.md) (22 hallazgos y recomendaciones), [INVENTARIO_COMPONENTES.md](modules/inventario/INVENTARIO_COMPONENTES.md) (capacidades y reutilización), [INTEGRACION_API.md](modules/inventario/INTEGRACION_API.md) (solicitudes/campos observados, no contrato backend). Incluye conexiones focalizadas con módulos vecinos, sin auditarlos por completo.
  - BOD-INV-02-F: [REGLAS_NEGOCIO.md](modules/inventario/REGLAS_NEGOCIO.md) (aprobaciones y límites), [INTERFAZ.md](modules/inventario/INTERFAZ.md) (diseño destino, sin rediseño ejecutado), [PLAN_IMPLEMENTACION.md](modules/inventario/PLAN_IMPLEMENTACION.md) (correcciones, fases, verificaciones y checklist). Auditoría/componentes conservan el diagnóstico histórico BOD-INV-01-F; consultar el plan para estado actual de INV-F-01/02.
- Mantenimiento conserva código sin expediente modular completo. Inicio/Reportes cuentan ahora con el contrato BOD-DASH-REP-01 enlazado arriba; no se crean carpetas vacías ni contratos supuestos.

Cuando exista evidencia suficiente, usar `README.md`, `INTERFAZ.md`, `CONTRATO_API.md`, `IMPLEMENTACION.md` y `PRUEBAS.md`. No renombrar informes vigentes solo por uniformidad ni generar expedientes de módulos no revisados.

## Inventario y clasificación

El inventario previo comprendía siete documentos: estado, dos guías compartidas, dos informes de Caja, inventario de permisos y plan backend archivado. Todos se conservan (con actualización o traslado cuando corresponde). Solo se encontró `AGENTS.md` en la raíz como archivo de instrucciones.

- **Vigentes con evidencia histórica:** informes UI, seguridad/navegación, Caja y permisos. Sus resultados pertenecen a las intervenciones indicadas, no necesariamente a la versión actual.
- **Histórico:** [PLAN_BACKEND_SPRINGBOOT.md](archive/PLAN_BACKEND_SPRINGBOOT.md). Plan de una fase inicial, con rutas/reglas propuestas ya superadas; no es contrato vigente ni instrucción para intervenir el backend.
- **Duplicación detectada:** sesión/permisos en AGENTS y guía de seguridad; caché en UI/Caja; estado de Caja repetido en sus informes. Las nuevas guías enlazan los detalles, sin copiar informes completos. AGENTS conserva recordatorios técnicos por seguridad.
- **Contradicciones y límites:** centralizados en [DECISIONES.md](DECISIONES.md#contradicciones-y-tratamiento).
- **Contratos disponibles:** extractos de Caja y referencias indirectas del inventario de permisos; origen y sincronización en [INTEGRACION_API.md](frontend/INTEGRACION_API.md#fuentes-contractuales).

En la consolidación no se repitieron las auditorías ni se trasladaron documentos adicionales a `archive/`: los informes de intervención aún aportan contexto operativo. BOD-INV-01-F añade el primer diagnóstico frontend focalizado de Inventario; no reejecuta auditorías históricas ni certifica contratos externos.
