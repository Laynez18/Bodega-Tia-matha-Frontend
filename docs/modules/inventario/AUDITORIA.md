# BOD-INV-01-F — Auditoría frontend de Inventario

Fecha: 2026-12-04 · **Estado: DIAGNOSTICADO** · Despliegue: no realizado.

## Alcance y evidencia

Inspección estática completa de `inventario/inventario.html` y `inventario/inventario.js`; consulta focalizada de productos/categorías en Mantenimiento, selección y detalle comercial en Compras/Ventas y stock/Kardex/exportación en Reportes. Contexto compartido reutilizado desde las guías frontend; código compartido consultado solo para aclarar skeleton, rutas, caché, pestañas y responsive.

No se modificó HTML/CSS/JS/configuración, no se instalaron dependencias ni se ejecutaron servicios, navegador, builds, pruebas automatizadas o solicitudes a producción. Se preservaron cambios documentales preexistentes de BOD-DOC-01-F.

Verificación documental: 36 referencias Markdown locales de los cinco documentos de esta intervención sin destinos inexistentes; `git diff --check` sin observaciones; sin diferencias Git en HTML/CSS/JS/CJS/JSON/Dockerfile. No son pruebas funcionales.

**C** = comportamiento/defecto confirmado por lectura de código, no por ejecución. **R** = riesgo o efecto pendiente de validación. Una llamada existente no demuestra operación backend. No se consultó el backend ni su esquema: su auditoría y contraste PostgreSQL están en curso según el responsable. Este documento no los sustituye.

Inventario funcional y componentes: [INVENTARIO_COMPONENTES.md](INVENTARIO_COMPONENTES.md). Solicitudes, campos y permisos: [INTEGRACION_API.md](INTEGRACION_API.md). No duplicar allí el catálogo de hallazgos.

## Hallazgos priorizados

P0: integridad/seguridad o bloqueo crítico; P1: capacidad necesaria/incompleta; P2: mejora funcional/visual/rendimiento; P3: ampliación futura. La prioridad no autoriza implementación.

| ID | Prioridad / evidencia | Hallazgo, ubicación y efecto | Recomendación delimitada |
|---|---|---|---|
| INV-F-01 | **P0 · C/R** | `inventario.js:44-61,88-100,119-132`: nombres, códigos, lotes, tipos, fechas y mensajes de error se concatenan en `innerHTML` sin escape. Sumidero de inyección confirmado; explotación/XSS depende del contenido que llegue de API y defensas externas no comprobadas | Usar nodos/texto seguro; validar manualmente en entorno autorizado con datos controlados, sin asumir sanitización backend |
| INV-F-02 | **P0 · C/R** | Categorías en `mantenimiento.html:376` tiene tabla sin `id`; `mantenimiento.js:252` usa `table.id || "productos"`. Desactivar categoría genera **DELETE `/api/productos/{idCategoria}`**. Ruta incorrecta confirmada; posible desactivación/eliminación de producto homónimo depende de autorización y comportamiento backend. El handler global acepta cualquiera de los permisos MAN listados, no el específico de entidad | Priorizar corrección aprobada y delimitada de despacho/permiso antes de validar desactivaciones reales; no reproducir contra datos reales |
| INV-F-03 | **P1 · C** | `inventario.html:224,283,331` y `inventario.js` completo: Nuevo Ingreso, Nuevo Lote, Filtrar, lápiz de Stock y ojos de Lotes/Kardex carecen de manejadores/formulario/modal operativo; solo existe modal de apariencia | Definir acciones necesarias con contrato real; retirar/deshabilitar o completar controles en una intervención autorizada |
| INV-F-04 | **P1 · C/R** | `inventario.js:48` usa `stock`; `mantenimiento.js:58` usa `stockActual` para el mismo GET de productos. Los módulos suponen campos distintos y sustituyen ausencia por cero. Discrepancia confirmada; cuál es correcto está pendiente de DTO real | Sincronizar mapeo antes de mostrar existencias; no elegir una clave por intuición ni confundir dato desconocido con cero |
| INV-F-05 | **P1 · C/R** | Stock y Kardex generan **8 celdas con 7 cabeceras** (`inventario.html:233-239,340-346`; JS:45-56,120-127). Stock agrega Estado bajo cabecera Acciones y deja lápiz sin título; Kardex agrega detalle sin cabecera. Lotes tiene 7/7 pero vacío/error usa colspan 8. CSS global oculta columna 8+ bajo 576 px | Alinear esquema de tabla/colspan y revisar acciones móvil; efecto visual por comprobar en navegador |
| INV-F-06 | **P1 · C** | No hay paginación, ni remota ni local, en Stock/Lotes/Kardex: GET sin parámetros y render `forEach` completo. No existe tamaño de 20, buscador o filtro activo. Reportes repite listas completas y filtra Kardex por fecha en memoria | Aplicar orientación de 20 por página con contrato acordado; no presentar filtro local como consulta global del servidor |
| INV-F-07 | **P1 · C/R** | `reportes.js:242-251,279-287,722`: Exportar Inventario usa directamente `MOCK_DATA.productos`, independientemente de `MOCK_ENABLED=false`. La pantalla sí intenta API real. CSV ficticio confirmado en el flujo, sin necesidad de fallo HTTP; no exporta Kardex ni respeta su rango | Priorizar exportación basada en datos reales/visibles con helper compartido; no usar este CSV como evidencia de existencias |
| INV-F-08 | **P1 · C/R** | `inventario.js:139-142` carga productos, lotes y movimientos al iniciar aunque paneles estén ocultos por permisos. El guard protege entrada y paneles, pero no filtra estas tres funciones. Un usuario solo INV_KARDEX también provoca GET de productos/lotes y viceversa | Carga por pestaña autorizada, conservar autorización backend; no afirmar fuga de datos sin probar respuesta del servidor |
| INV-F-09 | **P1 · C/R** | `reportes.html:555,558` tiene subpestañas `#pane-stock-reporte`/`#pane-kardex-reporte`; `pestanas.js:53-65` escribe su hash y desactiva globalmente todos los paneles; `rutas-protegidas.js:23-27` no registra esos hashes y el guard revalida en `hashchange`. Conexión incompatible en código: puede ocultar contenedor/denegar al consultar Kardex | Resolver navegación anidada/registro antes de consolidar Kardex en Reportes; verificar clic, enlace directo, regreso y permisos reales |
| INV-F-10 | **P1 · C/R** | Inventario no muestra precios. Mantenimiento y selectores comerciales usan `precioVenta` (y fallback `pVenta` solo en Mantenimiento). No se confirma disponibilidad de precio de compra/mayoreo en DTO. `mantenimiento.js:18,57` asume número para `toFixed`, sin normalización | Mostrar precios acordados y tipo/moneda correctos tras cotejar contrato; ausencia de campo no equivale a importe cero |
| INV-F-11 | **P1 · C** | Gestión de productos/categorías está en Mantenimiento: botones Nuevo/Editar sin flujo conectado; solo hay listado y handler de desactivación. No existen formularios de producto/categoría que puedan trasladarse completos | Llevar categorías a Inventario según orientación; definir una única ubicación de gestión de productos y evitar prometer CRUD existente |
| INV-F-12 | **P1 · C/R** | `inventario.js:80-87`: vencimiento nulo/vacío/inválido puede clasificarse como Vigente (NaN no satisface comparaciones; null produce fecha de época). Fecha ISO sin hora se interpreta con reglas de zona del navegador; umbral fijo 30 días | Distinguir sin fecha/inválida y acordar semántica comercial; probar límites hoy/30 días/zona. No aprobar política de lotes implícitamente |
| INV-F-13 | **P1 · C/R** | `inventario.js:124-126` y Reportes separan entrada/salida solo por signo de `cantidad` y muestran `stockNuevo || 0`. No cotejan tipo, stock anterior, unidad o almacén. Si backend envía cantidades positivas con tipo de salida, se representa mal | Contrastar semántica de movimientos y saldo, mantener valores servidor sin recalcularlos |
| INV-F-14 | **P2 · C/R** | Inventario consulta una sola vez; no refresca al cambiar pestaña, recuperar visibilidad o tras operaciones de otros documentos. Caché HTTP del cliente 30 s más arrays ya renderizados sin caducidad de vista. Compras/Ventas refrescan sus listas, no catálogo de productos tras cada registro | Definir refresco explícito y lecturas frescas pertinentes; validar concurrencia sin anular indiscriminadamente la caché |
| INV-F-15 | **P2 · C/R** | Respuestas se suponen arrays (`length`, `forEach`); un envoltorio paginado sin `length` puede mostrarse como “No hay…” en vez de error de contrato. Campos ausentes se silencian con `|| 0`/`|| ""`. Fechas sin formato uniforme | Validar forma y campos según DTO; distinguir vacío, desconocido y fallo. No adaptar a un envoltorio supuesto |
| INV-F-16 | **P2 · C/R** | Inventario usa skeleton compartido y mensajes vacíos, pero errores genéricos sin reintento, sin distinción 403/conexión/servidor; captura de sesión descarta el error y deja permisos vacíos. Botones solo icono sin nombre accesible. Tipografía/tema compartidos cargados; contraste/overflow no comprobados | Adoptar estados/toast y accesibilidad existentes; revisar manualmente ambos temas, teclado y móvil |
| INV-F-17 | **P2 · C** | Stock/Kardex se repiten en Inventario y Reportes; Mantenimiento duplica lectura de producto con interpretación diferente de stock. No es duplicación de escrituras, pero sí de proyección y mantenimiento de datos | Mantener consulta operativa compacta; consolidar Kardex en Reportes conservando campos/lógica válidos, enlaces y permisos acordados |
| INV-F-18 | **P2 · C/R** | Compras `setupSearchInput:101-120` y Ventas `:134-153` repiten selector nombre+precio e ID oculto. Al cambiar texto no vacío sin coincidencia, conservan ID previo hasta blur. Ninguno busca código de barras | Extraer selector seguro solo con alcance aprobado; limpiar selección inválida y separar búsqueda exacta de código de etiqueta descriptiva |
| INV-F-19 | **P1 · C/R** | Compras permite costo libre y `parseInt(cantidad)`, envía `precioUnitario`; Venta toma precio del array cargado, agrega cantidades sin comprobación local de disponibilidad. No seleccionan lote/presentación; Venta no envía almacén en payload revisado. Compra repetida del mismo producto conserva precio de la primera línea aunque se introduzca otro costo | Cotejar contrato/políticas de unidades, stock, precios, almacenes y lotes; servidor debe validar. No concluir corrupción o ausencia de controles backend |
| INV-F-20 | **P2 · C** | `filaVacia` busca `#productos tbody`/`#categorias tbody` en Mantenimiento y `#stock tbody`/`#kardex tbody` en Reportes, pero tablas revisadas no tienen esos IDs. En respuesta vacía se limpia tbody y no se muestra mensaje | Unificar estado vacío con referencia DOM real; conservar información visible al trasladar pantallas |
| INV-F-21 | **P3 · C** | Sin repositorio/cargador/vista de imágenes, búsqueda exacta por código ni captura USB/cámara/teléfono en el alcance inspeccionado | Preparación incremental en inventario de componentes; no seleccionar proveedor/dependencia ni diseñar endpoint unilateral |
| INV-F-22 | **P1 · C/R** | Sin UI identificada de subcategorías, marcas, unidades, presentaciones, almacenes/stock por almacén o ajustes. Lotes solo lista global. Son brechas frente al inventario funcional solicitado, no prueba de que falten capacidades backend | Priorizar únicamente necesidades aprobadas después del contraste backend/PostgreSQL |

## Integridad: qué se puede modificar hoy

- **Inventario:** solo GET. No hay escrituras de stock, cantidad de lote, `stockNuevo`, precios ni ajustes. Los controles que sugieren edición/ingreso no realizan cambios en el código revisado.
- **Mantenimiento:** no hay formulario operativo de precio/stock/producto/categoría en el alcance; sí se construye DELETE genérico con el peligro INV-F-02.
- **Compras:** cantidad/costo unitario del detalle y almacén son editables; se envían dentro de una compra, no mediante PUT directo de existencias ni actualización maestra de precio.
- **Ventas:** cantidad del detalle editable; precio procede del producto en memoria, no de un input de precio revisado. Se envía precio en request, no una modificación del catálogo.
- **Reportes:** lecturas y CSV; su exportación falsa es una inconsistencia independiente de persistencia.
- No se encontró persistencia de inventario ficticia en `localStorage`/`sessionStorage` en el módulo: `mm-theme` es preferencia visual. Sí hay filas HTML de ejemplo y datos mock en Reportes. El skeleton reemplaza filas de ejemplo cuando inicia la carga; esto no las convierte en datos reales.

## Organización recomendada, sin implementación

Orientaciones aportadas por el responsable en esta intervención: **20 registros por página**, **Kardex en Reportes conservando datos/lógica**, **categorías en Inventario**, **precios visibles**, módulos compactos y reutilización sin duplicados. No se han aplicado.

1. Atender con autorización específica INV-F-01/02 y CSV ficticio antes de operar/validar acciones sensibles.
2. Contrastar DTO, permisos y capacidades paginadas con el resultado backend/PostgreSQL. Documentar lo confirmado, no inferir rutas nuevas.
3. Delimitar reorganización: Inventario como operación de productos/stock/lotes y categorías; Reportes como consulta detallada de Kardex. Decidir ubicación única del maestro de productos. Ajustar enlaces y permisos solo tras acuerdo.
4. Completar acciones aprobadas con componentes actuales, paginación de 20, filtros claramente delimitados, refresco y precios reales.
5. Separar imágenes/lectores como ampliaciones posteriores con políticas propias.

No se modifica el roadmap general: el diagnóstico de Inventario es una intervención autorizada puntual, no una aprobación para adelantar su implementación frente a otros módulos.

## Decisiones y validación pendientes

- Origen/revisión de DTO y endpoints vigentes, lista frente a página, permisos exactos; conciliar `stock`/`stockActual`, tipos numéricos y significado del signo.
- Políticas de stock, reservas, costos, lotes, presentaciones y códigos de barras **no aprobadas**; también definir responsables del maestro, almacén de venta y fecha comercial sin inventarlos.
- Alcance de precios visibles/editables, cantidades fraccionarias, combinación de líneas con costos distintos y metadatos necesarios para trazabilidad.
- Seguridad/capacidad de archivos; unicidad/normalización de códigos; asociación temporal/revocación de teléfono.
- Revisión humana en entorno autorizado: usuarios INV_STOCK/INV_KARDEX/REP_INVENTARIO/MAN_CATEGORIA por separado, datos faltantes/inválidos, más de 20 registros, móvil/temas/teclado, subpestañas y refresco entre operaciones.
- No ejecutar desactivaciones ni payloads de inyección en datos reales. Pruebas destructivas o de seguridad requieren entorno y autorización explícitos.

**Cierre de diagnóstico:** hallazgos documentados, sin correcciones ni certificación de funcionamiento. Próxima intervención de Inventario: conciliación de contrato y plan de correcciones para aprobación humana.
