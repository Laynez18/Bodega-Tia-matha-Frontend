# Integración observada y pendiente — Inventario

**BOD-VEN-CRE-01:** el nuevo módulo Ventas ya envía versión comercial y cantidad entera; servidor valida precio independiente, convierte a Unidades y registra movimiento/consumo de lotes de la fuente vigente. Sustituye la limitación anterior de packs para ese flujo. Sin selector de unidad ni activación V2; contrato/checklist en `docs/modules/ventas/INTEGRACION_VENTAS_CREDITOS.md`.

## BOD-INV-09 — Unidad fija (vigente, sustituye COM-02)

- Clasificación conserva Categoría/Subcategoría/Marca y muestra Unidad/factor 1/paso 1 como información fija; sin selector ni `idUnidadBase` en alta/edición. Backend asigna la Unidad existente; no corregir históricos desde UI.
- Stock mínimo/inicial, ajustes y contenido de presentaciones usan paso 1, sin redondear. Presentación nueva omite unidad; backend reutiliza Unidad y conserva el ancla en versiones posteriores. Precio independiente/IGV incluido y diseño actual intactos.
- Compras: cantidades base y lotes enteros, conservando asociaciones/recepción. Ventas: `Number` + `Number.isSafeInteger`, sin `parseInt` que truncaba fracciones. Cantidades monetarias siguen decimales.
- Requiere regularización manual backend `docs/database/BOD_INV_09_unidad_base.sql`, preparada/no ejecutada. Históricos incompatibles bloquean con causa/ID, no se convierten. UI/HTTP/Railway pendientes; sin activación V2.

## Antecedente BOD-COM-02 — Unidad base en Clasificación (sustituido por INV-09)

Alta y edición muestran Categoría, Subcategoría, Marca y Unidad base. La edición precarga `unidadBase.id/nombre/abreviatura/pasoCantidad`; no calcula unidades ni pasos desde el nombre. Catálogo real `/unidades/habituales`, activo/con paso y sin filtro hardcodeado de cinco nombres, deduplicado por backend; búsqueda por nombre/abreviatura. Solo existen en el selector unidades realmente configuradas.

Si la unidad se omite o permanece igual, PATCH no la reenvía. Asignación explícita se valida con permiso/versión y solo puede completar base única factor 1 sin saldos/documentos/historia/presentaciones versionadas/corte activo. Ambigüedad, factor incorrecto o historia requieren revisión, no conversión automática ni escrituras legacy. No se alteran stock/precio/costo por este campo. Listado añade unidad/abreviatura/paso y muestra unidad junto a existencias; formularios de cantidades usan el paso real y mantienen desconocido lo no configurado.

Sin migración nueva; consulta SELECT de diagnóstico en backend `docs/database/BOD_COM_02_diagnostico_unidad_base.sql`, preparada/no ejecutada. Despliegue coordinado de ambos repositorios y validación manual pendientes.

## BOD-INV-08 — filtros y precio propio

- «Limpiar filtros» global reutilizado en las cinco vistas: cancela debounce/autocomplete, invalida respuestas anteriores, restaura búsqueda/referencias/estado ACTIVO/orden nombre ascendente/página 0 y defaults de costos autorizados, y recarga inmediatamente.
- Presentaciones: `precioVentaFinal` en formulario y listado, IGV incluido, independiente del Producto y contenido. POST alta/nueva versión admite el campo; omitido conserva el anterior, null explícito lo retira. Campo editable solo con `inv:precio:modificar`, además de gestión; backend comprueba cambios reales. Sin permiso se omite, sin precio se muestra «No informado». Arquitectura versionada e identidad producto/unidad conservadas, sin imagen separada.
- Backend requiere SQL aditivo `docs/database/BOD_INV_08_precio_presentacion.sql` antes de desplegar; no ejecutado. Sin cambios a Ventas, stock, motor, sesiones, Cloudinary o JPG/PNG/WebP (estos últimos confirmados manualmente por usuario).
- Referencia visual aprobada en estándares/componentes y AGENTS; implementación en validación manual, sin compilaciones ni pruebas automatizadas funcionales.

## BOD-INV-07 — interfaz simplificada y conexiones nuevas

Cinco vistas definitivas, sin familias/unidades/lotes/existencias independientes. Producto incorpora `costoUnitario`, `idImagen`, inicial y POST `/productos/{id}/ajustes` con motivo/versión/UUID. Autocompletado remoto y unidad de `/unidades/habituales`, sin IDs visibles; clasificación padre-hijo y debounce con descarte de respuestas tardías. Galería/carga JSON de `/imagenes` hacia Cloudinary por backend, miniaturas/fallback; no secretos ni URLs arbitrarias del cliente. `inventario/codigos.js` genera Code128-B SVG y usa BarcodeDetector para cámara compatible; USB como entrada normal. Etiqueta requiere código permanente rellenado por SQL07. Manifiesto público actualizado. Pruebas visuales/Cloudinary/lector físico en Railway pendientes; no equiparar integración implementada con validación real.

## BOD-INV-06 · contrato operativo actualizado

Alta con stock cero, edición comercial, estado y precio V2 funcionan sin activar motor tras instalar el SQL consolidado `docs/database/BOD_INV_06_catalogo_operativo.sql` del backend. No se usa escritura legacy alternativa. Stock inicial/ajustes conservan 409 sin corte. Contadores/paginación real de 20 existentes; CON_STOCK/SIN_STOCK y orden físico ahora sobre stock global antes del corte. `precioVentaLegacy` se muestra separado del final; costo autorizado opt-in predeterminado, con `origenCosto` explícito si procede de p_compra. Edición histórica no exige regularizar unidad para metadatos; nuevas altas requieren unidad con paso configurado. Las referencias inferiores a motor obligatorio para todas las mutaciones son históricas. Validación funcional en Railway pendiente; sin cambio visual/Seguridad, SQL ejecutado o despliegue.

## Integración vigente BOD-INV-04-F — 04/12/2026

**IMPLEMENTADA en frontend, EN VALIDACIÓN integrada/manual.** Este apartado sustituye las descripciones de integración heredada inferiores, conservadas como antecedentes. No hay certificación HTTP, SQL ni despliegue.

- Fuente cotejada directamente: backend `bodeguita-backend-main`, HEAD observado `0c68048`, `docs/modules/inventario/CONTRATO_API.md` secciones **19/20**, DTO `CatalogoV2`, proyecciones de `CatalogoInventarioRepository` y detalle/administración de `CatalogoInventarioService`. No se utilizan las propuestas 11–18 como rutas efectivas.
- Todas las solicitudes propias de las seis vistas usan **`/api/inventario/v2`**, `api` central y sesión compartida. Acceso común literal **`inv:producto:ver`** en módulo, registro de rutas y los seis enlaces del sidebar. No se traducen permisos legacy ni se conceden privilegios.
- Productos: GET colección y detalle remoto por ID; POST registro (variante independiente), PATCH edición comercial/clasificación con `versionEsperada`, PATCH estado y POST precio final con versión. Alta/precio conservan `Idempotency-Key` UUID mientras el contenido del formulario no cambie, incluso tras error de red. No se reintenta una versión obsoleta automáticamente.
- Alta: categoría/unidad base, códigos comerciales conservados como texto, clasificación opcional, control de vencimiento, IGV, mínimos/máximos; precio inicial solo con `inv:precio:modificar`. Sin precio se omite ese campo, no se inventa cero. Inicial opcional solo con `inv:inicial:registrar`, cantidad y costo explícitos juntos, mediante motor; lotes siguen bloqueados por backend. Edición excluye unidad, IGV, precio, saldo y actor.
- Permisos de acción: `inv:producto:crear`, `inv:producto:editar`, `inv:producto:estado`, `inv:precio:modificar`; backend valida además precondiciones y permisos complementarios. Mutaciones no disponibles operativamente por el solo hecho de mostrar el formulario.
- Categorías incluye selector interno de categorías/subcategorías/familias; Marcas mantiene su vista; Unidades y presentaciones permite seleccionar ambos catálogos, sin añadir vistas principales. GET detalle, POST/PATCH administrativo, estados de catálogos mediante PATCH; presentaciones mediante POST alta/nueva versión y PATCH estado. Sin DELETE. Referencias de producto/unidad de una versión existente quedan fijas.
- Escrituras de clasificación: `inv:clasificacion:gestionar`; unidades: `inv:unidad:gestionar`; presentaciones: `inv:presentacion:gestionar`. Formularios de referencias incorporan búsqueda remota y páginas de 20, con ID visible; no descargan catálogos completos ni deducen relaciones por nombre. Backend valida relación categoría/subcategoría y referencias activas.
- Búsqueda y filtros admitidos por recurso, estado y orden whitelist, **`pagina=0,tamano=20`**. Los filtros de texto/ID se aplican con botón/Enter; selecciones consultan servidor. Orden y páginas reales, sin filtrar/paginar arrays localmente. Respuestas fuera de orden se descartan por generación. Si se reduce el conjunto, se consulta la última página válida.
- `totalElementos,totalPaginas,contadores` proceden del conjunto filtrado completo del servidor, no de las filas visibles. Se muestran los agregados disponibles, no indicadores globales inventados de 7/30 días. No se presentan sumas de físico/reservado de unidades heterogéneas como un KPI consolidado de Existencias.
- Exportación solo productos y `inv:exportar`: GET `/productos/exportacion` con instantánea de filtros/orden aplicados; Blob del CSV completo generado por backend, no helper de tabla ni iteración de páginas. Criterios sin aplicar/carga/error bloquean la descarga; conjunto vacío puede exportar cabeceras.
- Costos solo solicitados al seleccionar `incluir=costos` y con `inv:costo:ver`; no se obtienen en detalle de producto. No se calculan ganancias.
- Existencias y lotes: listados V2 con ámbitos/filtros disponibles y detalle de la proyección recibida (no hay GET singular documentado). Disponible null se mantiene como no informado. Origen legacy de productos se identifica; filtros de almacén/existencias y orden físico/disponible anteriores al corte pueden devolver 409, sin aproximación local.
- Ajuste mediante POST `/ajustes`, solo `inv:ajuste:registrar`: producto, signo, cantidad, motivo y UUID; formulario separado explícito para **almacén operativo configurado por servidor**, no acción sobre una fila de cualquier almacén ni edición de saldo. No envía almacén/costo/actor.
- Cliente `login/login.js`: permite `respuesta:"blob"`, fusiona headers particulares con CSRF/JSON/credenciales y conserva reintento CSRF; no cachea Blob ni respuestas `Cache-Control: no-store`. Mutaciones siguen invalidando caché central; Inventario invalida vistas relacionadas y recarga solo la vista actual.
- 401 redirige al login; 403/409/otros fallos de listado retiran filas/contadores y deshabilitan navegación/exportación. Formularios conservan datos y errores del servidor; no hay fallback legacy ni persistencia ficticia. No interpretar un fallo de refresco posterior como reversión de una escritura exitosa.

### Dependencias y límites operativos

- V2 requiere expansiones revisadas **01/02/03**. Productos/precios/estado/inicial y ajustes requieren **motor activo y corte válido 01→02→03→05**; motor sigue desactivado. No se ejecutó SQL, concedieron permisos ni consultó producción.
- Precios V2 no cambian `p_venta` ni cálculo comercial legacy. Presentaciones versionadas no completan conversiones/fracciones en Compra/Venta.
- Sin comandos nuevos de lotes, FEFO, bajas/correcciones, multimedia, etiquetas o Kardex; sin vínculo proveedor/presentación en esta interfaz. Mantenimiento se conserva hasta sustitución validada; Reportes y sus pendientes no se modifican.
- Comprobaciones aisladas de sintaxis/imports, DOM/API simulados y transporte realizadas; **API real, PostgreSQL, CSRF real, concurrencia/rollback DB y aceptación humana pendientes**. Checklist vigente en el plan.

Actualización BOD-INV-03-F · 2026-12-04. Fuente: **código frontend**, no contrato backend. Estado de sincronización: **pendiente de contrato definitivo**. Interfaz nueva preparada, lecturas heredadas reutilizadas. No se hicieron solicitudes HTTP reales.

## Integración vigente BOD-INV-03-F

- Solo `GET /api/productos`, `/api/categorias` y `/api/lotes`, sin parámetros nuevos y exigiendo arrays de objetos. Se usa `api` central y sesión compartida, sin cambios de cookies/CSRF.
- Productos/Existencias/Lotes requieren `INV_STOCK`; Categorías, `MAN_CATEGORIA`. Marcas/Unidades son preparación visual bajo acceso de Inventario (`INV_STOCK`), sin requests ni permisos de escritura nuevos. Precio de venta limitado a `MAN_PRODUCTO` o `*`, según lectura heredada de Mantenimiento; costos siempre pendientes de matriz/DTO.
- Activación por hash, fuente deduplicada productos/existencias y actualización explícita `{ fresco: true }`. Primera carga con skeleton estructural; actualización conserva filas y muestra aviso. 403 retira datos previos de la vista; 401 redirige al login.
- `stock`/`stockActual` se presentan como **stock reportado legado**, no físico ni disponible. Si ambos existen y difieren se muestra desconocido. Cantidades ausentes no se sustituyen por cero.
- Búsqueda y clasificación/disponibilidad/estado son **filtros locales de la lista recibida**, no parámetros backend ni prueba de consulta global. Inactivos reconocidos excluidos inicialmente; estados ausentes se identifican como no informados. Sin listado paginado supuesto.
- Páginas de 20, totales/indicadores globales y exportación de todos los filtrados siguen pendientes: no se descarga un CSV parcial ni se simula paginación local. Subcategoría/marca/almacén deshabilitados sin contrato.
- Consulta de detalle usa exclusivamente campos de la fila cargada. Historial por ID, ajustes, CRUD, variantes, imágenes, códigos, stock por almacén y corrección/baja de lotes no conectados. Formularios deshabilitados, sin request ni almacenamiento local.
- Kardex conservado como función exportada en `inventario/kardex.js` (GET heredado con `INV_KARDEX`); no se invoca en Inventario ni está integrado en Reportes.

Las tablas y observaciones siguientes conservan la evidencia histórica BOD-INV-01/02; no describen el ciclo de carga nuevo.

## Solicitudes propias de Inventario

Todas pasan por `api` importada de `login/login.js`, con credenciales, CSRF cuando corresponde y caché compartida descritos en [guía central](../../frontend/INTEGRACION_API.md).

| Responsable | Método / ruta literal consumida | Parámetros / cuerpo | Campos leídos de cada elemento |
|---|---|---|---|
| `inventario.js` `cargarStock` | GET `/api/productos` | Ninguno / sin cuerpo | `codigoBarras`, `nombre`, `stock`, `stockMinimo` |
| `inventario.js` `cargarLotes` | GET `/api/lotes` | Ninguno / sin cuerpo | `nLote`, `nombreProducto`, `cantidadActual`, `fVencimiento` |
| `inventario.js` `cargarKardex` | GET `/api/movimientos-inventario` | Ninguno / sin cuerpo | `fMovimiento`, `nombreProducto`, `nombreTipoMovimientoInv`, `cantidad`, `stockNuevo` |
| `inventario.js` sesión compartida | Obtención de sesión; servicio compartido consulta GET `/api/auth/me` cuando necesita red | Sin cuerpo; posible reutilización de sesión | `permisos` |

Listas se suponen arrays JSON. No se consumen `content`, total, número de página o enlaces de paginación. No hay `pagina`, `tamano`, búsqueda, fecha, producto, almacén o lote como parámetros. Tampoco POST/PUT/PATCH/DELETE propios de Inventario.

## Permisos observados, no matriz backend

- Guard/rutas: Stock y Lotes requieren `INV_STOCK`; Kardex `INV_KARDEX`; existe comodín `*`. Sidebar usa los mismos códigos.
- JS local: ojo Lotes condicionado a `INV_STOCK`; ojo Kardex a `INV_KARDEX`. Ambos inactivos. Lápiz Stock y botones de cabecera no tienen comprobación específica de escritura.
- Las tres lecturas se ejecutan tras obtener sesión aunque el usuario no tenga permiso de todos los paneles. Filtrar DOM no equivale a filtrar requests.
- Mantenimiento: productos `MAN_PRODUCTO`, categorías `MAN_CATEGORIA`. BOD-INV-02-F excluye categorías del dispatcher de escritura y exige el permiso correspondiente al recurso reconocido; ya no acepta cualquiera de los MAN para una acción de producto.
- Reportes: Inventario/Kardex requiere `REP_INVENTARIO` en el registro frontend; no se conoce su equivalencia con `INV_KARDEX` del backend.
- Compras `COM_REGISTRAR`, Ventas `VEN_REGISTRAR` para registrar; no se verificó qué permisos de lectura necesita cada catálogo.

Confirmar contra matriz backend antes de cambiar claves. No conceder ni traducir permisos para ocultar un 403.

## Conexiones focalizadas

| Área / fuente | Solicitud observada / datos | Límite relevante |
|---|---|---|
| Mantenimiento `cargarProductos` | GET `/api/productos`; lee `idProducto || id`, `codigoBarras`, `nombre`, `categoria || idCategoriaProducto`, `precioVenta || pVenta`, `stockActual`, `stockMinimo`, `estado` | Misma ruta, otra clave de stock. Precio con `toFixed` asume número; no formulario de actualización de precio |
| Mantenimiento `cargarCategorias` | GET `/api/categorias`; `idCategoriaProducto || id`, `nCategoriaProducto || nombre`, `descripcion`, `estado` | Sin subcategorías; estado leído no garantiza interpretación correcta para tipos distintos de cadena |
| Mantenimiento, handler `desactivar` (BOD-INV-02-F) | Despacho explícito por tbody: productos → `/api/productos`, clientes → `/api/clientes`, proveedores → `/api/proveedores`; DELETE con ID codificado, sin cuerpo; conserva sesión/CSRF y recarga | Se elimina fallback a productos. Categorías deshabilitada/excluida, sin ruta de escritura nueva. No certifica contratos ni semántica de DELETE backend; no invocar para comprobar sobre datos reales |
| Compras `:123-141` | GET `/api/productos`, GET `/api/almacenes`; producto `id`, `nombre`, `precioVenta`; almacén `id`, `nombre`, estado usado por helper `activo` | Sin stock por almacén ni recepción por lote en UI revisada. Otros catálogos comerciales fuera de este inventario focal |
| Compras `:367-386` | POST `/api/compras`; relación inventario: `idAlmacen`, `detalles[{idProducto,cantidad,precioUnitario}]` | También envía `idProveedor`, `documento`, `fCompra`, `estado`, `pagarConCaja` y opcional `idMetodoPago`,`montoPagado`; wrapper financiero añade `claveOperacion` según expediente Caja. No se reaudita contrato financiero |
| Ventas `:156-172,373-391` | GET `/api/productos`; POST `/api/ventas`, `detalles[{idProducto,cantidad,precioUnitario}]` | Otros campos del cuerpo: `idCliente`, `fVenta`, `idMetodoPago`, `estado`, `esCredito`, `montoPagado`; UUID por wrapper. Sin lote/presentación/almacén explícitos en este payload; no implica que backend no resuelva esos datos |
| Reportes `:535-597` | GET `/api/productos` y `/api/movimientos-inventario` mediante `fetchWithMock` (mocks de consulta desactivados) | Mismos campos que Inventario; fechas filtradas localmente con `fMovimiento`; sin parámetros paginados |
| Reportes exportación `:242-251` | No HTTP; CSV construido de `MOCK_DATA.productos` | Fuente ficticia activa en exportación, aunque consultas no usen fallback mock. No es persistencia de negocio ni dato real |

Los cuerpos comerciales completos se describen aquí solo como evidencia cliente; las reglas financieras siguen en [expediente Caja](../caja/IMPLEMENTACION_FRONTEND.md). No se comprobó su aceptación real ni actualización del catálogo.

## Validaciones, errores y sincronización

- Inventario no valida forma de lista, números, fecha válida ni presencia de campos obligatorios. `|| 0` y `|| ""` ocultan ausencias; calcula bajo stock y estado de vencimiento localmente.
- Clasifica movimientos por signo de cantidad; no deriva el saldo: muestra `stockNuevo`. No se envía ni permite editar el saldo.
- 401 conserva mecanismo central y redirección local. Desde BOD-INV-02-F, errores y datos de Inventario son texto mediante nodos seguros, sin interpretar HTML; errores de categoría también protegidos. No se añade reintento ni detalle por campos. Sesión local captura errores y vacía permisos.
- Tres GET al inicio en paralelo, sin lazy loading ni chequeo local por permiso. Son rutas distintas, no duplicados entre sí. GET de productos/movimientos se repite entre pantallas; caché/deduplicación opera en el documento, no como caché global entre documentos/pestañas.
- Invalidación general tras mutación exitosa existe en cliente central, pero **no repinta automáticamente arrays/vistas**. Inventario no escucha visibilidad, mutaciones o regreso a pestaña; no usa `fresco:true`.
- Compras/Ventas cargan catálogo al iniciar y tras registro refrescan sus listas comerciales, no `productos`. Un precio cambiado en otra sesión puede quedar en memoria hasta recargar; validación autoritativa debe ser del servidor.
- No hay paginación local ni remota en Inventario o consultas stock/Kardex revisadas. Filtro de fecha de Reportes es local tras obtener lista completa; zona/forma de fecha también necesitan cotejo.

## Datos omitidos y límites de inferencia

**Disponibilidad evidenciada solo como expectativa cliente:** la misma ruta de productos se utiliza en Mantenimiento para categoría, estado y precio de venta, pero Inventario no los muestra. Estos campos son candidatos a recuperar tras comprobar DTO real. Los IDs son utilizados por vecinos y tampoco se muestran en Inventario.

**No comprobado como disponible en API:** imagen/identificador multimedia, costo autorizado, marca, unidad, presentación, subcategoría, stock por almacén, reservas, ubicación de lote, costo/stock anterior o vínculos comerciales de movimiento. No afirmar que la API los devuelve ni crear columnas con datos supuestos. La nueva interfaz excluye precio mayorista por decisión BOD-INV-02-F.

Ubicación en Stock es siempre `"-"` y el número de fila no es ID de producto. El código mostrado proviene de `codigoBarras`, no de un campo demostrado de código interno.

## Preguntas de sincronización para backend

1. ¿Qué revisión de DTO/rutas/matriz debe tomarse como fuente y qué cambios surgen del contraste PostgreSQL?
2. ¿Productos expone `stock` o `stockActual`, con qué tipo/ámbito/unidad? ¿Qué precios y metadatos están realmente disponibles?
3. ¿Las tres listas aceptan paginación/filtros? ¿Qué forma de respuesta/totales y semántica se acuerdan para 20 registros?
4. ¿`cantidad` de movimiento lleva signo o debe interpretarse con tipo? ¿Qué representan `stockNuevo` y la fecha?
5. ¿Cómo se relacionan almacenes, lotes, vencimientos, unidades y presentaciones con compra/venta y permisos?
6. ¿Qué operaciones reales existen para categorías/ajustes/precios e imágenes/códigos, y cuáles requieren aprobación de políticas?

No hay respuestas nuevas asumidas: cualquier contrato futuro debe registrar origen, revisión y sincronización con backend.

## Exportación completa pendiente

Requisito aprobado: exportar **todos los resultados filtrados**, no las 20 filas visibles. `assets/exportar-tabla.js` obtiene texto del DOM y no consulta ni pagina; no satisface este requisito. **No se cambia ese componente ni la exportación de Caja u otros módulos**.

Plan para una intervención posterior:

1. Fijar una instantánea de filtros, orden y ámbito autorizados (incluye estado por defecto); la exportación debe usar exactamente esos criterios y no datos ficticios.
2. Acordar con backend si entrega un archivo completo o permite recorrer páginas con garantías de consistencia, terminación y límites. No elegir ruta, verbo, campos o envoltorio aún.
3. Si se acuerda recorrido, obtener todas las páginas sin depender del DOM/visibilidad ni mezclar cambios de filtros; definir cancelación, progreso y tratamiento de fallos. No anunciar archivo completo si faltan páginas.
4. Usar proyección de columnas exportables y permisos reales: excluir controles, secretos y costos no autorizados; conservar tipos/códigos y prevenir fórmulas CSV.
5. Reutilizar convenciones seguras de BOM/escape/neutralización y Blob del helper mediante adaptador futuro orientado a datos, sin importar módulos de negocio ni alterar el comportamiento actual de Caja.
6. Validar coincidencia de filtros, total y permisos con más de 20 resultados, cero resultados, fallo intermedio y cambios concurrentes. Criterio de consistencia pendiente de backend, no inventar un snapshot.

INV-F-07 en Reportes continúa pendiente: su CSV ficticio no se corrigió porque el único alcance funcional actual es INV-F-01/02.

## Capacidades exigidas al contrato futuro

Esta lista expresa necesidades, **no DTO, permisos ni endpoints nuevos**:

- Productos/variantes y catálogos jerárquicos; identidad de código interno/comercial, estados y precio de venta; costo autorizado sin precio mayorista.
- Filtros reales, páginas de 20, orden estable, totales/indicadores y exportación completa consistente.
- Stock físico/disponible y por ámbito, ajustes con motivo, historial y lotes/vencimientos con reglas aprobadas.
- Una imagen principal por variante, biblioteca y autorización de carga **firmada por backend para Cloudinary**. Faltan formato/vigencia de autorización, límites, asociación/reemplazo/borrado y permisos.
- Cliente central actual JSON-serializa cuerpos: no asumir multipart o archivo como cuerpo compatible. Acordar transporte firmado de subida y confirmación de asociación sin enviar secretos al navegador ni aceptar URL arbitraria.
- Búsqueda por código y futuras etiquetas/USB/cámara; sin teléfono remoto ni QR de emparejamiento. No implementar fotografía.

Origen de estas necesidades: aprobación humana BOD-INV-02-F. La revisión backend que las soportará sigue **pendiente**. [Reglas](REGLAS_NEGOCIO.md), [interfaz](INTERFAZ.md) y [plan](PLAN_IMPLEMENTACION.md) distinguen aprobación, implementación y bloqueo.
