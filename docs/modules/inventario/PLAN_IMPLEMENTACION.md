# Plan incremental — Inventario

## BOD-INV-04-F — integración coordinada · 04/12/2026

**IMPLEMENTADO en código / EN VALIDACIÓN integrada y manual, no CERRADO ni desplegado.** Autorización directa para implementar; contrato efectivo cotejado en backend, sin informe diagnóstico nuevo. Este apartado prevalece sobre las fases/entregas históricas inferiores.

- Integradas las seis vistas con V2: productos/variantes, clasificación y familias, precios/estado, catálogos y versiones de presentaciones; consultas de existencias/lotes y comando de ajuste del almacén operativo.
- Filtros/orden/páginas de 20 en servidor, contadores independientes de página y CSV completo. Acciones según permisos literales, versiones y UUID. Sin rediseño, escrituras legacy, cambios financieros o activación.
- Archivos funcionales: `inventario/inventario.js`, `login/login.js` (Blob/headers/no-store), `assets/rutas-protegidas.js` y enlaces de Inventario en `assets/sidebar.html`. HTML/CSS, manifiesto y dependencias sin cambios.
- Verificación dirigida con Node/VM y DOM/API simulados, fixture temporal fuera de repositorios: paginación/total/contadores/vacío/409, ausencia de solicitudes con permiso legacy únicamente, descarte de respuesta tardía, alta sin precio, whitelist PATCH/versiones, nueva versión de presentación, conservación/cambio de UUID, ruta/opciones de exportación, credenciales/CSRF/headers/Blob/no-store. Sintaxis ES modules de los tres JS e imports locales comprobados; sin sumideros HTML ni rutas legacy en el módulo. Estos fixtures **no son pruebas contra PostgreSQL o HTTP real ni navegador**.
- Sin builds, suite masiva, servicios, SQL, activación, datos productivos, commits, push o despliegue. No hay cambios Java ni motivo para repetir compilación/pruebas backend.

### Checklist manual BOD-INV-04-F — pendiente, entorno aislado autorizado

1. Reiniciar servidor estático; abrir seis vistas por pestaña y enlace directo, ambos temas, teclado/móvil. Confirmar aspecto UI-08 conservado, modales, foco y formularios de referencias.
2. Con permisos literales parciales/sin permisos/`*`, verificar navegación y solicitudes; lectura común `inv:producto:ver`, costos opt-in y cada permiso de acción. Revocar sesión y comprobar 401/403 sin datos residuales.
3. Con expansiones ausentes o motor desactivado comprobar 409 explícito, sin escrituras legacy ni CSV ficticio. No activar ni migrar para completar este checklist sin aprobación independiente.
4. En entorno V2 habilitado/autorizado con más de 20 resultados: buscar/filtrar/ordenar, anterior/siguiente, contadores constantes entre páginas del mismo conjunto; cambiar filtros rápidamente, vacío y error. CSV con todos los filtrados, cabeceras en vacío, códigos con ceros y costos solo autorizados.
5. Crear variante sin precio y, con permisos correspondientes, precio inicial/stock inicial sin lotes. Editar clasificación/código/mínimos; cambiar precio y estado; probar código duplicado, subcategoría incompatible, cero/saldo/paso/referencias inválidas y versión obsoleta. Confirmar error visible y UUID reutilizado en reintento del mismo contenido.
6. Alta/edición/desactivación/reactivación de categorías, subcategorías, familias, marcas y unidades; duplicados/referencias activas/paso referenciado rechazados por servidor. Presentaciones: crear, versionar manteniendo producto/unidad, estado; no esperar conversiones comerciales nuevas.
7. Existencias/lotes: filtros autorizados, null no convertido a cero y origen identificado. Ajuste solo del almacén operativo con motivo; lote/FEFO/bajas/correcciones no habilitados. Rollback real, idempotencia concurrente y trazabilidad requieren validación backend/PostgreSQL pendiente.
8. Tras escritura exitosa comprobar refresco/invalidación de vistas relacionadas. No retirar Mantenimiento ni declarar sustitución operativa hasta validación humana.

Bloqueos: expansiones/corte/permisos y pruebas HTTP/PostgreSQL; motor desactivado. Aceptación funcional/visual y despliegue pendientes por separado.

## BOD-INV-03-F — entrega actual · 2026-12-04

**IMPLEMENTADO: interfaz y lecturas heredadas. BLOQUEADO: integración del modelo nuevo por contrato backend.** Sin nueva auditoría ni planificación. La autorización del responsable amplía el alcance anterior únicamente según la solicitud BOD-INV-03-F.

- Seis vistas, rojo local claro/oscuro, filtros locales declarados, detalle de filas reales, alertas de vencimientos y carga por pestaña/permiso con skeleton estructural. Productos/Existencias comparten datos; actualización fresca conserva filas. No se agregan escrituras ni endpoints.
- Formularios preparados y deshabilitados; campos desconocidos identificados. Sin costos expuestos, edición de saldo, filas ficticias ni guardado local. Paginación remota de 20/exportación completa/indicadores globales pendientes, no simulados.
- Mantenimiento se conserva al no existir reemplazo CRUD operativo. Kardex retirado de navegación, código preservado en `inventario/kardex.js`; Reportes no modificado.
- Archivos: Inventario HTML/JS/CSS y Kardex; cambios acotados en sidebar, registro de paneles y manifiesto público. `skeletonContenido` adapta únicamente la ruta Inventario a tarjetas y columnas de la sección activa, sin cambiar la barrera de sesión. Contrato y límites actuales en [INTEGRACION_API.md](INTEGRACION_API.md).
- Verificación mínima: sintaxis de los cuatro ES modules afectados y manifiesto, imports relativos, recursos HTML y correspondencia de enlaces/paneles. Sin navegador, API real, escrituras, suite general ni build. No certifica integración funcional.
- Sin commit, push ni despliegue.

### Checklist manual BOD-INV-03-F

1. Reiniciar servidor estático; abrir seis secciones mediante pestaña y enlace directo, en ambos temas, escritorio/móvil, teclado y zoom 200 %. Confirmar scroll de tablas, acciones accesibles y rojo sin azul decorativo.
2. Con usuarios autorizados `INV_STOCK`, `MAN_CATEGORIA`, `MAN_PRODUCTO` y `*`, comprobar accesos y precio; sin permisos, ninguna consulta/acción del panel. Costos no visibles. No enviar cambios reales.
3. Revisar red: solo fuente activa, sin GET de Kardex ni marcas/unidades; Productos/Existencias reutilizan lectura; Actualizar solicita datos frescos y conserva filas. Error de red mantiene contenido; 403 lo retira; 401 vuelve a login.
4. Probar respuesta vacía, incompatible, campos faltantes, `stock`/`stockActual` distintos, cero y textos hostiles en entorno controlado. No deben aparecer ceros fabricados, HTML ejecutado ni falsas vigencias.
5. Comprobar búsqueda/filtros locales, inactivos ocultos y desconocidos identificados; selección de categoría conservada tras refresco. Indicadores globales, filtros sin contrato, paginación/exportación y Guardar permanecen pendientes.
6. Consultar producto/lote real y vistas previas de alta/edición/catálogos/ajuste: sin persistencia ni solicitudes de escritura; no editar saldo. Revisar vencimientos hoy/7/30 días, vencidos y fechas inválidas; vacío de lotes informativo.
7. Confirmar Mantenimiento conservado, sin Kardex en navegación de Inventario; Reportes mantiene sus pendientes conocidos (INV-F-07/09), no usar su CSV como evidencia.

---

BOD-INV-02-F · 2026-12-04. Solo fase 0 autorizada funcionalmente. Las demás fases son planificación, no autorización de código, contratos o despliegue.

## Fases y dependencias

| Fase | Estado | Alcance / condición de avance |
|---|---|---|
| 0 — Seguridad inmediata | **IMPLEMENTADO**, validación manual pendiente | INV-F-01 y INV-F-02 exclusivamente; detalle abajo |
| 1 — Conciliación backend | **PENDIENTE** | Recibir contrato definitivo/revisión, resultado SQL, DTO y matriz de permisos; resolver stock/variantes/precios/ajustes/filtros y datos autorizados |
| 2 — Consulta y gestión sustituta | **PENDIENTE** | Aprobar intervención: secciones de INTERFAZ, 20 por consulta, filtros reales, indicadores, precio de venta/costo autorizado, estado administrativo separado; no mayorista |
| 3 — Exportación completa | **PENDIENTE** | Mismo conjunto filtrado y permisos; acuerdo de consistencia y descarga/paginación con backend. Sin cambios globales en exportación de Caja |
| 4 — Existencias, ajustes y lotes | **PENDIENTE** | Reglas aprobadas y operaciones servidor; motivo obligatorio, sin editar stock, físico/disponible e historial |
| 5 — Migración de responsabilidades | **PENDIENTE** | Retirar gestión de productos/categorías en Mantenimiento solo después de sustitutos operativos/validados; trasladar Kardex a Reportes sin pérdida y con navegación protegida corregida |
| 6 — Multimedia y códigos | **PENDIENTE** | Cloudinary firmado y modal reutilizable tras contrato; etiquetas/USB/cámara en intervenciones delimitadas. No lector remoto/QR ni fotos |

Fases pueden delimitarse nuevamente con aprobación humana; ningún componente debe habilitar acciones ficticias mientras espera backend.

## Fase 0 — cambios realizados

### INV-F-01

`inventario/inventario.js`: celdas, badges, iconos, vacíos y errores construidos con nodos; todo dato externo va a `textContent`. Se elimina el uso de `innerHTML` en este archivo, conservando consultas, permisos, skeleton, clases, orden/cantidad de columnas y lógica de stock/vencimientos.

Nombre/descripción de categorías en Mantenimiento ya usaban `celdaTexto`; su error y controles se construyen ahora con nodos/dataset, evitando interpolar identificadores en atributos HTML.

No se corrigen fuera de alcance los desajustes de columnas, umbrales de vencimiento, mapeo stock ni botones inactivos.

### INV-F-02

`mantenimiento/mantenimiento.js`: desactivar categoría queda deshabilitado con explicación y sin acción de escritura asociada. El dispatcher deja de inferir recurso desde `table.id` con fallback a productos: resuelve explícitamente tbody de productos/clientes/proveedores y permiso propio, excluyendo categorías y orígenes desconocidos/empleados (estos últimos tienen su controlador).

El ID se codifica como segmento de ruta. No hay ruta DELETE de categorías nueva ni persistencia local. La separación impide que una categoría, incluso con `data-accion="desactivar"` forzado, despache una modificación de productos. No se valida aquí la semántica backend de los DELETE existentes.

La modificación puntual de Mantenimiento corresponde exclusivamente al riesgo INV-F-02 allí localizado; no se reaudita ni rediseña ese módulo. Clientes/proveedores ya no pueden caer por defecto al recurso productos.

## Verificaciones dirigidas

Resultados de esta intervención:

- Sintaxis ES modules de ambos JS correcta mediante `node --input-type=module --check` con contenido por stdin; cuatro imports relativos existentes.
- Comprobación aislada Node/VM en archivo temporal fuera del repositorio, ejecutando el código de ambos módulos con DOM/API simulados: valores hostiles permanecen como texto, sin crear img/script; se conservan columnas/badges/permisos, mensajes vacíos/error y redirección 401.
- Categoría normal/desactivación forzada sin DELETE; botón deshabilitado y sin acción asociada; permisos por recurso, cancelación, rutas de productos/clientes/proveedores e ID con `/` codificado comprobados con API simulada. Orígenes ajenos no despachan.
- 48 referencias documentales locales sin destinos inexistentes; `git diff --check` sin observaciones. Sin sumideros HTML (`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`) en Inventario.
- Diferencias funcionales limitadas a `inventario/inventario.js` y `mantenimiento/mantenimiento.js`; los demás cambios anteriores del árbol se conservaron. No se ejecutaron suites generales, builds, producción ni escrituras reales.

La comprobación aislada no reemplaza Chrome/Firefox ni confirma permisos/transacciones backend. La aceptación humana sigue pendiente.

## Checklist manual — entorno autorizado, sin datos reales destructivos

1. Reiniciar servidor local tras cambios estáticos. Ver Stock/Lotes/Kardex con datos normales: mismas filas, badges, skeleton y tratamiento de 401.
2. Con respuestas controladas, nombres/códigos/lotes/tipos/fechas y error como `<img src=x onerror=...>` deben verse literalmente, sin elementos/eventos ejecutados. Confirmar categoría/descripción como texto.
3. Categorías: papelera deshabilitada y explicación; sin confirmación ni request de escritura. Comprobar también usuario `*` y forzar evento/atributo **solo en fixture local**, sin DELETE resultante.
4. Con fixture de red, una acción de producto se dirige solo a productos; cancelar no envía nada; permiso de categoría no autoriza producto. IDs con `/` no alteran el recurso.
5. Listado de categorías, productos y Kardex siguen accesibles; no se retiraron pantallas ni se alteró exportación de Caja/Reportes.

## Pendientes conservados

INV-F-03 a 22 siguen abiertos, incluido **INV-F-07: CSV ficticio de Inventario en Reportes**; no fue autorizado corregirlo aquí y no debe usarse como evidencia de existencias. Los informes de BOD-INV-01-F son evidencia histórica, no descripción actual de INV-F-01/02.

Despliegue: **no realizado**. Sin dependencias nuevas, commits ni push.
