# Interfaz destino — Inventario

BOD-INV-03-F · 2026-12-04 · **IMPLEMENTADO en presentación y consultas heredadas; integración nueva BLOQUEADA por contrato**. Validación humana pendiente.

Rediseño ejecutado en `inventario.html`, `inventario.js` e `inventario.css`. Seis secciones: Productos (conserva hash `pane-stock`), Categorías, Marcas, Unidades y presentaciones, Existencias, Lotes y vencimientos. Estilos rojos locales, superficies neutras, dos temas, tablas desplazables sin ocultación de acciones. No se modifica la paleta global.

Consultas heredadas conectadas: productos, categorías y lotes, solo al activar una sección y con su permiso existente. Búsqueda/filtros explícitamente locales sobre la lista recibida, consulta de detalle y actualización fresca conservando contenido. Productos y Existencias reutilizan la misma lectura. Stock legado ambiguo se distingue de físico/disponible; datos ausentes no se convierten en cero. Costos no expuestos; precios requieren `MAN_PRODUCTO`. Alertas de fechas de lotes a 7/30 días, inclusivas y sobre registros recibidos; lote activo sigue sin indicador confirmado.

Formularios de alta/edición, catálogos nuevos, variantes/multimedia y ajustes son **vistas previas no operativas**, con campos/guardado deshabilitados y aviso de integración pendiente. No hay escrituras ni persistencia local. Indicadores globales de productos, páginas remotas de 20 y exportación completa no se simulan: controles pendientes/deshabilitados. Skeleton de tabla con columnas reales e indicadores durante la primera carga; detalle/formulario sin solicitud no introducen skeleton ni retraso artificial.

Mantenimiento conserva sus accesos porque todavía no existen reemplazos de escritura funcionales/validados. Kardex sale de navegación de Inventario y queda conservado en `inventario/kardex.js`, sin importación ni autoejecución. No se integra aún en Reportes ni se corrige su CSV ficticio. El resto del documento describe el destino aprobado, no capacidades backend actuales.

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

Kardex completo será consultable en Reportes tras validar navegación, permisos y equivalencia de información. BOD-INV-03-F autoriza retirar su acceso en Inventario conservando la implementación; no hay destino nuevo operativo certificado.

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
