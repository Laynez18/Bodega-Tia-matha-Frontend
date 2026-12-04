# Interfaz destino — Inventario

BOD-INV-02-F · 2026-12-04 · **APROBADO como lineamiento; NO IMPLEMENTADO**.

No es un rediseño ejecutado. Stock/Lotes/Kardex y accesos de Mantenimiento se conservan; únicamente cambian renderizado seguro y protección de categorías. Reglas en [REGLAS_NEGOCIO.md](REGLAS_NEGOCIO.md); brechas originales en [AUDITORIA.md](AUDITORIA.md).

## Estructura preparada

Conservar marco de navegación, Bootstrap, temas, tipografía y tarjetas/tablas actuales. Organizar navegación compacta a estas secciones, sin añadir dashboards analíticos:

| Sección destino | Contenido previsto | Acciones / condiciones |
|---|---|---|
| Productos y variantes comerciales | Indicadores compactos y tabla principal; detalle/resumen de historial | Gestión única desde Inventario cuando exista sustituto operativo; formularios diferenciando maestro/variante según contrato |
| Categorías y subcategorías | Jerarquía y estado administrativo | Gestión exclusiva futura; desactivación actual bloqueada hasta contrato válido |
| Marcas | Catálogo compacto, nombre/estado según datos autorizados | Operaciones por definir con backend, no botones ficticios |
| Unidades de medida | Catálogo y referencias de unidad | No suponer conversiones/presentaciones automáticas |
| Existencias y ajustes | Físico/disponible, alertas y consulta por ámbito acordado | Stock no editable; formulario de ajuste con motivo obligatorio, confirmación y resultado servidor |
| Lotes y vencimientos | Consulta de lotes, cantidades y alertas de fechas | Fechas ausentes/inválidas no deben aparentar vigencia; umbrales y reglas pendientes |

Kardex completo será consultable en Reportes tras validar navegación, permisos y equivalencia de información. Conservar accesos actuales hasta ese momento; no copiar dos implementaciones nuevas.

## Productos: jerarquía de consulta

1. Indicadores discretos: productos activos, existencias, stock bajo y sin stock. Deben representar el ámbito acordado, no el conteo casual de la página de 20.
2. Buscador por nombre/código interno/código comercial; filtros categoría, subcategoría, marca y estado. Inactivos excluidos inicialmente; filtros aplicados visibles y restablecibles.
3. Tabla: **imagen principal | nombre/variante | clasificación | costo autorizado | precio de venta | stock | acciones**. Los códigos pueden acompañar al nombre sin ensanchar innecesariamente la tabla.
4. Estado administrativo y condición de stock con etiquetas distintas; físico/disponible identificados explícitamente. No mostrar “0” para campos desconocidos.
5. Controles de paginación real de 20, con totales solo cuando los informe el contrato. No descargar todo para simular paginación.
6. Botón “Exportar resultados filtrados”, independiente de la página visible y de columnas ocultas por responsive; costo sujeto a permiso. Flujo técnico pendiente documentado en [INTEGRACION_API.md](INTEGRACION_API.md#exportación-completa-pendiente).

No habrá campo ni columna de precio mayorista. Costo y permisos de edición dependen del backend; no deducirlos de roles o inventar códigos.

## Formularios y detalle

- Formularios de producto/variante y catálogos usarán validación por campo, errores reales y botón con carga. Campos editables/obligatorios todavía no definidos por DTO: este documento no crea requests.
- Ajustes: motivo obligatorio, datos de operación únicamente según contrato, confirmación y bloqueo de doble envío; nunca input para sobrescribir directamente el saldo.
- Detalle de producto con resumen de historial y enlace a análisis/Kardex cuando exista destino equivalente; no fabricar movimientos.
- Mantener contenido al fallar, distinguir acceso denegado, conexión, servidor, vacío y carga. Reintentar lecturas sin repetir escrituras ambiguas.

## Biblioteca multimedia

Modal reutilizable para seleccionar imagen existente o subir archivo autorizado; una imagen principal por variante. Mostrar miniatura/estado/errores y permitir reemplazo según contrato.

No entrada libre de URL externa, captura de fotografía ni credenciales Cloudinary. La firma se obtiene del backend; formatos, límites, vigencia y asociación de activos pendientes. No implementar integración hasta disponer de contrato.

## Etiquetas y escaneo: reserva funcional

Prever acción/espacio para etiquetas y lectura USB/cámara, sin controles habilitados que aparenten funcionar todavía. Lectura resuelve selección por código, no autoriza movimientos, stock o precios. Cámara destinada a códigos, no fotos. Sin teléfono remoto ni QR de emparejamiento.

## Componentes reutilizables y responsive

- `mostrarSkeletonTabla`/`skeleton`, `estadoInterfaz`/`estadoDesdeError`, `toast`, `confirmar`, `mostrarErroresFormulario`/`limpiarValidacion`, `conBotonCargando`/`setBtnLoading`.
- Modal Bootstrap con foco, cancelación y limpieza; API/sesión compartidas sin cliente alternativo.
- Tablas con desplazamiento propio, acciones con nombre accesible y cabeceras coherentes. Revisar ocultación global de columnas 8+ en móvil sin modificar CSS global en esta intervención.
- [Guía de componentes](../../frontend/COMPONENTES_UI.md). `exportar-tabla.js` solo cubre DOM visible: no satisface por sí mismo la exportación completa requerida.
- Validación futura manual en ambos temas, móvil/escritorio y teclado. No se certifica visualmente una interfaz aún no implementada.
