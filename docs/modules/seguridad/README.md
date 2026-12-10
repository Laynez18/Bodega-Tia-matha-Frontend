# Seguridad — entrada documental

## BOD-QA-02 / QA-004 · 10/12/2026

**IMPLEMENTADO / EN VALIDACIÓN manual.** Causa real: backend filtraba siempre `estado='1'`, DTO no devolvía estado y frontend tenía reactivación deshabilitada. `seguridad/empleados.html` añade Todos (inicial)/Activos/Inactivos; `empleados.js` consulta `estado=todos|1|0`, lectura fresca, descarta respuestas antiguas y conserva/reajusta página tras cambiar estado. Badge real y reactivación; edición de inactivos no se ofrece (conserva regla de edición activa).

- Backend hermano: GET `/api/empleados` acepta `estado=todos|1|0`; **default HTTP 1 para compatibilidad de consumidores operativos**, mientras el listado administrativo envía `todos`. DTO añade `estado`. Nuevo PATCH `/{id}/activacion`, mismo `SEG_USUARIO`, bloqueo/revalidación viva y protección de identidad/jerarquía existentes; no reactiva cuentas/roles/privilegios por separado.
- DELETE conserva baja lógica; sin eliminación ni esquema nuevo. Prohibición de baja del empleado asociado a privilegio activo conservada (incluido último superadministrador), sesión/login existentes rechazan empleado inactivo. Históricos/relaciones/auditoría se conservan; el registro por triggers depende del esquema vigente, no se da por instalado.
- `seguridad/usuarios.js` solicita **estado=1** explícito para que el catálogo de nuevas asociaciones no incluya inactivos; backend continúa exigiendo empleado activo. No se cambia autenticación ni autorización.
- Verificado: sintaxis de ambos JS; Chrome headless con API simulada comprueba Todos inicial, baja visible/Inactivo, filtros activos/inactivos y reactivación. Backend: 7 tests nuevos de filtro/DTO/baja lógica/activación/permiso/jerarquía/privilegiado y 8 existentes de sesión correctos, con dobles sin DB. No acreditan PostgreSQL, auditoría real, concurrencia o permisos HTTP desplegados.
- Pendiente humano: repetir baja/reactivación y filtros con datos reales autorizados, buscar en Usuarios sin ofrecer inactivos; sesión de empleado desactivado debe perder acceso y no volver a autenticar; probar denegación directa sin permiso/por jerarquía y protección del último superadministrador. Cotejar historial/auditoría sin datos eliminados. Sin SQL/commit/push/despliegue.

## BOD-SEG-01 — consolidación · 05/12/2026

**IMPLEMENTADO / EN VALIDACIÓN MANUAL**, no cierre funcional ni despliegue. Esta sección prevalece sobre tareas históricas siguientes.

### Cambios y contrato

- Archivos modificados: `seguridad/{empleados,usuarios,roles,permisos,auditoria}.js`. Reorganización de controles existentes y Bootstrap/componentes comunes, sin cambios globales de estilo, dependencias ni archivos públicos nuevos.
- Empleados: `obtenerURL` y helper de sesión inexistentes corregidos; catálogos siempre reales, sin IDs de respaldo ficticios. Identificación → laboral → adicionales contraídos; scroll de modal existente, fecha de ingreso opcional y consulta DNI mediante `/api/personas/consultar-dni/{dni}` como Clientes. Ante fallo, registro manual, sin verificar ficticiamente DNI. Backend rechaza duplicados y protege identidad privilegiada.
- Usuarios: `/api/empleados` devuelve Page, no array; se usa `content` y búsqueda remota `busqueda=DNI/nombre&size=30` (buscar si no aparece en primera lista). Catálogos `/api/usuarios/tipos` y `/roles` frescos; empleado → usuario → contraseña/confirmación → roles; tipo conservado porque es FK obligatoria, no mecanismo de autorización. Roles no asignables se muestran bloqueados; asignaciones existentes no se retiran por estar bloqueadas. Autocomplete off/new-password y contraseñas vacías al abrir.
- Usuarios GET ahora conserva inactivos/`estado`; nuevo `PATCH /api/usuarios/{id}/activacion` y `PUT /api/usuarios/{id}/clave` con `{clave}`, éxito 204. El reset usa el mismo modal con solo dos campos; ninguna contraseña actual se consulta o devuelve. Backend protege asociación única incluso en cuentas inactivas y permisos/jerarquía/privilegio.
- Roles: mismo formulario, GET fresco. Alta empieza vacía; nombre duplicado/crítico/nivel/uso se validan en servidor. Sin eliminación física ni concesiones automáticas. Roles nuevos llegan al abrir catálogo o volver al foco; no se sobrescriben cambios pendientes en matriz.
- Permisos: mismo `/api/permisos/matriz`; selector de rol, funcionalidades CRUD solo con claves existentes, Todos/intermedio y operaciones especiales. Mantiene códigos en datos/título de ayuda, agrupación visual sin mover/eliminar registros de Mantenimiento ni cambiar asignaciones actuales. Guardado solo diferencias de un rol; error conserva cambios. Privilegio SEG-04 sigue por API separada y contraseña del actor.
- Auditoría: consume Page real de `/api/auditoria`, no arrays; error inserta un nodo, no `[tr]` convertido a texto. Fecha/usuario/empleado/módulo/acción/detalle/IP-equipo; filtros `busqueda,modulo,accion,fechaInicio,fechaFin,page,size=20`. Consulta sin cargar `/api/usuarios`, para no exigir `SEG_USUARIO`; actor/históricos desactivados conservados por backend, no reconstruidos. Solo lectura con `SEG_AUDITORIA`.
- Fuente contractual: backend hermano, `docs/modules/seguridad/DIAGNOSTICO_PERMISOS.md`, BOD-SEG-01 (05/12/2026), y `MATRIZ_ENDPOINTS_PERMISOS.md`. HTTP central, sesión, API key en proxy, CSRF y tratamiento 401/403 intactos. Si cambian matriz/roles/credenciales/estado, backend invalida sesión en siguiente solicitud: login nuevo obligatorio; la UI puede conservar opciones hasta consultar, pero eso no concede acceso.

### SQL y evidencia

SQL backend preparado/no ejecutado: `src/main/resources/db/migration/V20261205_01__seguridad_consolidacion_REVISION.sql`, sobre dependencias efectivas SEG-04/INV-07/COM-01/VEN-CRE-01, con respaldo/revisión/autorización previa. Incluye fecha_ingreso nullable, restricciones únicas y auditoría de operaciones en fuentes existentes. No retroactivo, sin eliminación de datos ni asignaciones. Duplicados históricos o dependencias/trigger incompatible bloquean para revisión humana. Corrección del borrador SEG-04 06 duplicado/truncado y autoaprobado: confirmar instalación y no reejecutar si existe; bootstrap siempre independiente.

Comprobaciones realizadas: sintaxis de cinco ES modules y whitespace, revisión de contratos/columnas/PK/imports; backend **35 pruebas focalizadas correctas**, compilación incluida, dobles sin datasource. Sin UI automatizada, servicios, PostgreSQL/SQL/HTTP/Factiliza reales, commits/push/despliegue. No se acredita operación por tener interfaz.

### Checklist manual pendiente

1. Confirmar esquema/versiones autorizadas y privilegiado vigente; revisar SQL antes de desplegar. Nueva sesión.
2. Empleados: catálogos reales, DNI correcto/fallo/manual, documento duplicado, fechaIngreso/editar/adicionales/scroll/baja y disponibilidad en Usuarios.
3. Usuarios: empleado fuera de primera lista por DNI/nombre, cuenta duplicada/inactiva, alta/editar/roles permitidos y bloqueados, activar/desactivar/reset, contraseñas nunca precargadas.
4. Roles: nuevo sin permisos, duplicado, nivel inválido/igual/superior, rol crítico/utilizado y actualización de selectores.
5. Matriz: Todos/ninguno/parcial, especiales, solo rol elegido, guardar/error/reintento y otros roles intactos; usuario afectado debe recibir 401/login nuevo y luego permisos efectivos. Probar también HTTP directo no autorizado en entorno aprobado.
6. Superadministrador/empleado asociado protegidos, último privilegiado y revocación/versiones; no existe bypass por nombre de rol.
7. Auditoría: cada operación nueva (sesión, seguridad y comerciales), rollback/reintento sin duplicar el mismo evento, filtros/páginas/vacío/error e históricos inactivos. Los triggers futuros dependen de SQL aprobado.
8. Ambos temas, teclado, móvil y modales; aceptación humana separada de despliegue. No ejecutar operaciones en producción sin autorización específica.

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
