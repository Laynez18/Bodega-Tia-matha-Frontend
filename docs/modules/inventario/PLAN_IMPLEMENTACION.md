# Plan incremental — Inventario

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
