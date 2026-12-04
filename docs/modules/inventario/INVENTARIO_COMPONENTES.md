# Inventario funcional y componentes — BOD-INV-01-F

Estado **DIAGNOSTICADO** · 2026-12-04. Ubicaciones y capacidades observadas en código, **sin validación real**. Hallazgos y prioridades se mantienen solo en [AUDITORIA.md](AUDITORIA.md).

## Pantallas y capacidades

| Funcionalidad | Ubicación / responsables | Capacidad y acciones aparentes | Dependencias / deficiencia |
|---|---|---|---|
| Productos | `inventario/inventario.html#pane-stock`, JS `cargarStock`; `mantenimiento/mantenimiento.html#pane-productos`, JS `cargarProductos` | Inventario lista código, nombre, stock/mínimo, ubicación “-” y badge; Mantenimiento lista categoría, precio y estados. Lápiz/Nuevo Producto sin flujo; desactivar sí construye DELETE | GET productos, permisos, contrato numérico; discrepancia stock y columnas |
| Categorías | `mantenimiento.html#pane-categorias`; `mantenimiento.js:159-193,238-258` | Lista nombre/descripción/estado y acciones. Nuevo/Editar sin implementación; desactivar conectado al dispatcher incorrecto | GET categorías, MAN_CATEGORIA; todavía no en Inventario |
| Subcategorías | Sin pantalla/control/consumo identificado en Inventario ni maestro revisado | No capacidad identificada | Confirmar soporte y necesidad backend, no inferir a partir de categorías |
| Marcas | Mismo alcance | No capacidad identificada | Contrato/política pendientes |
| Unidades de medida | Mismo alcance; cantidades en detalle Compras/Ventas | No selector de unidad; cantidades comerciales se convierten con `parseInt` | Cantidades fraccionarias y conversiones no definidas |
| Presentaciones comerciales | Sin selector/maestro identificado | No capacidad identificada | No asumir equivalencia unidad/paquete ni código por presentación |
| Precio de venta | `mantenimiento.js:57`, `ventas.js:170,317`, `compras.js:139` | Visible en lista Mantenimiento y etiquetas de selección; usado en detalle de Venta | Ausente en Inventario; nombres alternos/tipo requieren cotejo |
| Precio de compra | `compras.html` modal: `compra-modal-costo`; `compras.js:289-315` | Costo unitario editable por detalle; se envía en compra | No maestro consultado ni precio de compra mostrado en Inventario; no confundir detalle con costo vigente |
| Precio de mayoreo | Sin control/campo consumido identificado en alcance | No capacidad identificada | Disponibilidad y reglas no aprobadas |
| Existencias | Stock de Inventario; productos Mantenimiento; Reportes stock | Consulta de agregado producto y alerta bajo mínimo | Sin almacén/unidad/reserva ni distinción desconocido/cero; no hay escritura directa |
| Almacenes | `compras.js:127-137,372`; select `compra-almacen` | Lista almacenes activos y envía recepción en compra | Sin CRUD/consulta de existencias por almacén en Inventario; ubicación es guion |
| Lotes | `inventario.html#pane-lotes`; JS `cargarLotes` | Lista lote/producto/cantidad/vencimiento/estado; Nuevo Lote y ojo sin flujo | GET global; sin detalle, creación, ubicación, filtros o paginación |
| Vencimientos | `inventario.js:80-87` | Badge cliente: vencido, próximo <=30 días o vigente | Fechas ausentes/inválidas y zona no tratadas; criterio no constituye política aprobada |
| Ajustes | Botón “Nuevo Ingreso” en Stock | Solo representación visual; ningún formulario/request | No operación de ajuste ni validaciones de motivo/cantidad identificadas |
| Movimientos/Kardex | `inventario.html#pane-kardex`; JS `cargarKardex`; `reportes.html#pane-inventario` subpanel Kardex | Inventario lista fecha/producto/tipo/entrada/salida/saldo; Reportes repite y filtra fechas en memoria | Botón filtro/detalle Inventario inactivo; navegación anidada Reportes incompatible; semántica signo pendiente |
| Imágenes | Sin UI/cargador/campo consumido en alcance | No miniatura, galería, carga o reemplazo | No endpoint/almacenamiento de imágenes identificado; no implica inexistencia backend |
| Códigos de barras | `inventario.js:46`, Mantenimiento/Reportes producto | Muestra `codigoBarras` como texto bajo “Código” | Sin búsqueda exacta/validación/alta/generación/lectura; no diferenciar código interno y barras en la etiqueta |

No existen formularios ni modales de negocio de Inventario; su único modal es **Configuración/Apariencia**. Compras y Ventas sí tienen modales de operación comercial con selección de producto; **no son formularios duplicados de mantenimiento de producto**.

## Estructura visual y estados actuales

- Un encabezado, tres pestañas y una tarjeta/tabla por pestaña. Bootstrap 5.3, Icons 1.11, `fonts.css`, `themes.css`, `global.css`, `style-modular.css`.
- Esqueleto mediante `mostrarSkeletonTabla(tbody)`, con fila válida y retirada en `finally`. Se invoca para las tres consultas en paralelo al iniciar.
- Filas vacías y errores textuales implementados directamente; sin reintento ni uso local de toast, `estadoDesdeError`, confirmación o validación por campos.
- Sin buscadores, filtros activos, paginación o exportación en Inventario. “Filtrar” no hace nada. En Reportes hay fechas globales, no paginación, y CSV con origen ficticio.
- Tablas en `table-responsive`, pestañas `flex-nowrap overflow-auto`, espaciado responsive y menú offcanvas. CSS reduce tipografía/controles en móvil y oculta columna 8+ bajo 576 px; afecta acciones generadas. No se hizo revisión visual real.
- Poppins con fallback desde estilos compartidos; tablas `.table`, no `.table-modular`. No hay evidencia suficiente para certificar consistencia de contraste/tipografía renderizada en temas o descarga CDN.
- Botones de acción iconográficos sin `aria-label`/título; faltan cabeceras de columnas generadas y distinguir estados de error.

## Distribución y duplicación

| Conexión focalizada | Qué se repite / qué no | Reutilización posible, no aplicada |
|---|---|---|
| Mantenimiento ↔ Inventario | GET y proyección de productos, badge de stock con campos diferentes. Categorías gestionadas fuera de Inventario | Acordar un único maestro y mapeo de producto; trasladar categorías con permisos/rutas existentes conciliados |
| Inventario ↔ Reportes | Stock y Kardex, signo de movimiento y saldo. Reportes agrega filtro fecha local | Consolidar consulta Kardex en Reportes sin perder trazabilidad; preservar acceso operativo mediante enlace si se aprueba |
| Compras ↔ Ventas | `llenarDatalist`, `setupSearchInput`, ID oculto, selección por nombre+precio y carrito | Selector de producto compartido con selección exacta e ID coherente; no importar un módulo completo para reutilizar sus funciones privadas |
| Inventario ↔ Compras/Ventas | Consumen producto pero tienen responsabilidades distintas. No escriben existencias directamente en el alcance | Refresco coordinado y DTO coherente; backend determina efectos de compra/venta |

No se identificó dependencia de importación directa de Inventario hacia los módulos vecinos: comparten API y recursos de `assets/`. Cargar todos los paneles al entrar sí es trabajo innecesario; la sesión compartida puede deduplicar consultas, no debe contarse cada consumidor como un request de red distinto.

## Componentes disponibles

| Recurso | Situación / límite |
|---|---|
| `assets/componentes-ui.js` | Ya se usa `mostrarSkeletonTabla`; disponibles skeleton, estados, toast, confirmación, validación y botones de carga. [Guía](../../frontend/COMPONENTES_UI.md) |
| `assets/btn-loading.js` | Bloqueo/restauración reutilizable para futuras acciones; no hay escrituras Inventario actualmente |
| `assets/exportar-tabla.js` | Exportación segura de tabla renderizada, BOM y exclusión de controles; no incorporado en Inventario/Reportes. Alcance de página visible, no exportación total automática |
| `login/login.js` y `assets/sesion-compartida.js` | API central, cookies/CSRF, errores, caché e invalidación; no crear fetch paralelo |
| Rutas protegidas, guard, sidebar y pestañas | Protección y navegación existentes; compatibilidad de pestañas anidadas por resolver antes del traslado de Kardex |
| Estilos/temas/fuentes compartidos | Base compacta y responsive existente; revisar selectores globales que ocultan columnas |
| `celdaTexto` local en Mantenimiento/Reportes | Ejemplo existente de `textContent`, no helper compartido importable sin efectos; preferible a concatenar datos en HTML |

## Preparación para ampliaciones futuras

| Capacidad futura | Base aprovechable | Cambios eventualmente necesarios / acuerdos previos |
|---|---|---|
| Repositorio propio de imágenes | API central, sesión/permisos, modal y estados compartidos | Confirmar almacenamiento/backend, identificadores y acceso; límites MIME/tamaño/dimensiones, limpieza de huérfanos y autorización. Sin persistir binarios como sustituto backend |
| Cargar/reemplazar/visualizar | Botones de carga, validación, confirmación, estados vacíos y errores | UI de selección/preview/miniatura y contrato acordado. Cliente actual JSON-serializa cuerpos: no asumir soporte multipart por pasar un archivo a `api`; evolución explícita sin alterar CSRF |
| Código exacto | Campo consumido `codigoBarras`, selector textual comercial existente | Preservar cadenas/ceros iniciales, confirmar unicidad, producto/presentación, normalización y búsqueda remota disponible. No inventar `/buscar` ni reutilizar nombre+precio como código |
| Lector USB teclado | Inputs y eventos DOM nativos | Campo/foco y terminador configurables, lectura exacta y confirmación de selección, bloqueo de doble lectura y no enviar formularios accidentalmente. No exige elegir dependencia |
| Cámara | Estados/permisos UI y flujo común de selección de producto | Permiso de cámara, HTTPS, disponibilidad/compatibilidad de decodificación y cierre del stream al salir; alternativa teclado. No hay captura existente identificada |
| Teléfono temporal como lector remoto | Sesión y API como infraestructura conceptual, no canal remoto existente | Acuerdo de emparejamiento temporal autenticado, caducidad/revocación, permisos, límites y prevención de repetición; canal/backend por definir. Un código leído no debe autorizar stock/precio ni operaciones financieras |

Ningún proveedor, biblioteca, endpoint o política de presentación/código ha sido seleccionado. Estas ampliaciones no se declaran implementadas ni aprobadas.
