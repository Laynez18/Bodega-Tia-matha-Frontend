# Estándares UI

## Actualización vigente — BOD-FINAL-01 · 05/12/2026

Esta solicitud aprobada sustituye **solo la paleta y el acabado** históricos inferiores, sin cambiar estructura, navegación, marca gráfica, procedimientos ni métricas táctiles. Inter, radios 6–8 px y dimensiones UI-08 se conservan.

| Rol | Claro | Oscuro |
|---|---|---|
| Fondo / tarjeta | #F5F6F8 / #FFFFFF | #18191E / #24262D |
| Sidebar, también móvil | #252126 | #252126 |
| Principal / hover | #C62828 / #991B1B | Iguales, texto blanco |
| Acento comercial | #F59E0B | #FBBF24 |
| Texto / secundario | #1F2937 / #64748B | #F1F5F9 / #B1BED0 |
| Borde decorativo | #E5E7EB | #404652 |
| Funcionales | Éxito #16A34A, advertencia #D97706, error #DC2626, información #2563EB | Tintas claras sobre fondos semánticos oscuros |

Para texto pequeño se mantienen tintas reforzadas (`*-ink` y `--color-text-muted`); éxito/advertencia rellenos usan texto oscuro, no blanco de contraste insuficiente. Bordes identificadores y foco no se reducen al divisor decorativo.

Dashboard/Reportes conservan regiones y datos: renderer compartido con indicadores compactos/iconos, evolución SVG, dona solo para métodos completos no negativos y barras firmadas. Leyendas exactas sin porcentajes añadidos; desconocidos no son cero, puntos ausentes interrumpen la línea. Temas mediante tokens, sin recargar negocio. Detalle y límites: [BOD_FINAL_01.md](../BOD_FINAL_01.md). IMPLEMENTADO, aceptación visual humana pendiente; no certificación de contraste renderizado ni despliegue.

**Contrato visual permanente BOD-UI-08 · 2026-12-04**, consolidado sobre BOD-UI-07. IMPLEMENTADO; aceptación visual humana pendiente, no CERRADO. No modifica contratos ni reglas de negocio.

BOD-UI-08 sustituye paleta, tipografía y medidas de BOD-UI-07 sin reconstruir archivos. Tokens/temas: `assets/themes.css`; familia: `fonts.css`; base: `global.css`; helpers/shell: `componentes-ui.css`; aliases legacy: `style-modular.css`. Las vistas usan `html.ui-visual`. No crear paletas locales, preferencias de densidad nuevas ni otro framework.

## Identidad permanente

Nombre **Bodega Tía Martha**. Isotipo original `assets/marca/isotipo.svg`: tienda con toldo, silueta blanca sobre carmín, vector cuadrado escalable sin scripts, fuentes ni referencias externas. Se reutiliza en login, sidebar, encabezado persistente, menú móvil, favicon y cargas; incluido en manifiesto público. Es recurso reutilizable para documentos y futuras aplicaciones/PWA, **no una PWA instalada ni un service worker**.

Distribución orientativa 70-20-10: predominio de superficies neutras, estructura discreta y acentos de marca. Sidebar neutral, selección suave con texto de marca e indicador lateral; no grandes superficies rojas. Mantener Bootstrap Icons: migrar a Lucide no aporta beneficio compatible sin tocar consumidores existentes.

## Presentación y estilos compartidos

- Interfaces operativas compactas, consistentes y centradas en la tarea. Reservar análisis detallados para Inicio/Dashboard y Reportes.
- Reutilizar Bootstrap 5 y los estilos de `assets/`: `themes.css` (variables/temas), `global.css` (reglas globales e importación de `componentes-ui.css`), `style-modular.css` y `fonts.css` según la página existente.
- No duplicar hojas, helpers ni estructuras de navegación para resolver un caso local. No introducir framework o dependencias sin autorización.
- Conservar formato monetario `S/ 0.00`; el IGV visual existente en Ventas es 18%, no una autorización para trasladar reglas fiscales al cliente.
- Mantener desplazamiento de tablas dentro de su contenedor y revisar móvil/ambos temas; no confundir ocultar overflow con una comprobación visual satisfactoria.

## Patrones reutilizables

### Precedente aprobado de Inventario — BOD-INV-08

El diseño actual de Inventario queda como referencia para **futuros módulos**, sin reconstruir formularios ni modificar otros módulos. Antes de añadir componentes o CSS, revisar los helpers globales de [COMPONENTES_UI.md](COMPONENTES_UI.md); las funciones locales de Inventario son referencia, no una nueva biblioteca global.

- Formularios: conservar agrupación por tarea (Identificación, Clasificación, Precios y Existencias en Producto), etiquetas visibles, ayudas breves, opcionales vacíos y errores junto al formulario. Referencias por autocomplete de nombres, sin IDs técnicos visibles; dependencias categoría/subcategoría y validaciones del servidor.
- Tablas: cabecera clara, contenedor con scroll propio, imagen solo donde corresponda (Producto), importes `S/ 0.00`, acciones explícitas y estado con texto. Presentaciones sin imágenes separadas; precio independiente con IGV, nunca proporcional al contenido.
- Búsqueda/filtros: debounce, consultas reales, descarte de respuestas tardías, orden explícito y retorno a primera página al cambiar criterios. **Limpiar filtros**, rojo mediante `botonLimpiarFiltros`, restaura criterios iniciales/orden/página y consulta inmediatamente; no borra datos ni pide confirmación.
- Botones/modales: reutilizar clases y helper de carga, conservar etiquetas/disabled/foco, evitar doble envío y modales superpuestos. Mantener el formulario ante error y cerrar solo tras guardado confirmado; no sustituir el diseño aprobado.
- Paginación e indicadores: anterior/siguiente, resultados/página y contadores del servidor, no de las filas visibles. Inventario usa 20; futuros módulos respetan su contrato. No inventar ceros, métricas ni éxitos.
- Estados/mensajes: diferenciar consultando, actualizando, vacío, error y sin permiso. Estado administrativo Activo/Inactivo separado de stock suficiente/mínimo/bajo/agotado; color siempre acompañado de texto.
- Colores: reutilizar marfil `#FAF7F2`, carbón `#292524`, carmín `#B91C32` y tokens claro/oscuro existentes. Conservar badges actuales: suficiente/activo verde, mínimo amarillo, bajo naranja, agotado rojo e inactivo neutro; no convertir esta semántica de Inventario en regla de todos los dominios.

Cloudinary y JPG/PNG/WebP: validación manual confirmada por el usuario; preservar implementación. Este precedente no acredita por sí mismo pruebas visuales de futuros módulos ni cierre general de UI-08.

La API y ejemplos completos están en [COMPONENTES_UI.md](COMPONENTES_UI.md); no se reproducen aquí.

| Necesidad | Recurso existente / uso |
|---|---|
| Carga inicial | `skeleton` para tabla, indicador, formulario o información; reemplazar por contenido real |
| Carga en acción | `conBotonCargando` / `setBtnLoading` sobre el botón; restaurar en éxito y error, evitar doble envío |
| Vacío/error/reintento | `estadoInterfaz` / `estadoDesdeError`; distinguir ausencia de datos de fallos |
| Notificaciones | `toast`, texto seguro, tipo y duración adecuados |
| Acción sensible | `confirmar`, cancelación segura; no abrir encima de otro modal Bootstrap |
| Validación | `mostrarErroresFormulario` y `limpiarValidacion`; preservar errores desconocidos en resumen |

En `<tbody>`, envolver skeleton/estados en fila y celda válidas. Mantener roles accesibles, foco, estados de carga y movimiento reducido. El bloqueo visual no sustituye idempotencia del servidor.

La adopción es progresiva: Login y Roles usan los helpers descritos en BOD-UI-001; Caja registra su reutilización posterior. Otros módulos pueden conservar componentes propios: no se declara una migración global.

## Exportación de tablas

Reutilizar `assets/exportar-tabla.js`. El contrato de `exportarTablaCSV` y `vincularExportacion`, atributos `data-exportable`/`data-no-exportar`, alcance de página visible y formato CSV seguro están en [Exportación y administración de Caja](../modules/caja/EXPORTACION_Y_ADMINISTRACION.md#componente-reutilizable-de-exportación).

Para el helper de tabla renderizada: no prometer exportación completa, consultar API ni incluir controles/columnas ocultas. Deshabilitar exportación durante carga, error, ausencia de filas o filtros de servidor no aplicados. Reportes conserva una función privada previa; su migración al helper no se realizó.

**Excepción funcional aprobada para el futuro Inventario:** exportar todos los resultados filtrados, no solo la página ni las columnas que permita ver el dispositivo. Requiere contrato/backend y adaptador de datos independiente; no alterar globalmente la exportación de Caja. [Plan específico](../modules/inventario/INTEGRACION_API.md#exportación-completa-pendiente).

## Validación manual prioritaria

Según el alcance autorizado, comprobar carga/vacío/error/reintento; permisos y sesión; bloqueo/restauración de acciones; cancelación de modales; filtros/paginación; retorno entre páginas; ancho móvil y temas claro/oscuro. En operaciones financieras verificar resultado del servidor y ambigüedad, no solo el toast.

Separar pruebas simuladas, integración real, aprobación humana y despliegue. Los comandos y resultados históricos siguen en sus informes. BOD-DOC-01-F no ejecutó pruebas ni navegador.

<a id="sistema-visual-propuesto--bod-ui-06"></a>

## Sistema visual vigente — BOD-UI-08

### Densidad y métricas

La antigua meta espacial ≈80 % de UI-07 queda como antecedente, no criterio de reducción adicional en UI-08. Priorizar legibilidad, ejecución compacta y tamaños táctiles; no perseguir porcentajes mediante texto pequeño ni recortar contenido.

Sin `zoom`, `transform: scale()` ni reducción de raíz como atajo. Raíz 16 px y cuerpo 14 px; el usuario conserva zoom propio. Tokens con sufijos `normal`/`compact`, aliases efectivos y muestra normal estática en galería mediante `data-ui-density="normal"`:

| Magnitud / token efectivo | Normal | Compacta predeterminada | Táctil / excepción |
|---|---:|---:|---|
| `--ui-control-h` (botón estándar) | 40 px | 40 px | mínimo 44 px |
| `--ui-button-compact` (`btn-sm`) | 34 px | 34 px | mínimo 44 px |
| `--ui-field-h` (input/select) | 42 px | 42 px | mínimo 44 px; login 44 px |
| `--ui-row-h` (fila simple de referencia) | 48 px | 44 px | mínimo 44 px; crecer por contenido |
| `--ui-header-h` (encabezado común mínimo) | 64 px | 52 px | crecer si envuelve |
| `--ui-page-pad` (contenido escritorio) | 24 px | 16 px | 16 px |
| `--ui-card-pad` | 16 px | 16 px | 16 px |
| `--ui-group-gap` | 16 px | 12 px | 12–16 px |
| Separación de grid por `--ui-group-gap` | 16 px | 12 px | 12 px |
| `--ui-sidebar-w` | 240 px | 224 px | offcanvas 280 px, máximo `100vw - 32px` |
| Pestaña / acción mínima (`--ui-control-h`) | 40 px | 40 px | mínimo 44 px |
| Título de módulo (`--ui-title-size`) | 24 px | 24 px | crecimiento natural |
| Indicador/total (`--ui-kpi-size`) | 32 px | 28 px | crecimiento natural |

Perfil compacto operativo predeterminado. Normal solo como muestra explícita, sin selector. `pointer: coarse` y anchos menores de 576 px elevan controles/acciones a 44 px; fila crece con botones o texto multilínea.

### Tipografía y espaciado

**Inter**, con `system-ui`, `-apple-system`, Segoe UI y sans-serif como alternativas; sustituye la descarga previa de Poppins, no añade una segunda familia. Cuerpo/botones/formularios 14 px; tablas 13–14 px; ayuda 13 px; etiquetas/badges 12 px; sección/modal 18 px; tarjeta 14–16 px; módulo 24 px; KPI 28–32 px. Iconos 20 px y secundarios 16 px. Controles móviles 16 px para evitar zoom automático. Pesos 400/500/600, sin jerarquía basada únicamente en tamaño.

Interlineado de cuerpo 1.5 y título 1.25; números con cifras tabulares y alineación derecha. No usar mayúsculas sostenidas, color rojo ni gran tamaño como única jerarquía. La escala no obliga a hacer diminutas etiquetas o abreviar datos financieros.

Espaciado **4 / 8 / 12 / 16 / 24 / 32 / 48 px** mediante `--ui-space-*`; el alias legado `--ui-space-5` apunta a 24 px. Labels 4 px, separación compacta/grid 12 px, paneles 16 px. No cambiar rem para simular densidad.

Login conserva formulario 400 px y composición 55/45; controles ahora 44 px, título de acceso 24 px. Mensaje comercial puede llegar a 40 px sin trasladar esa escala a los módulos operativos.

### Paleta y semántica implementadas

**Carmín único #B91C32**, hover #991B2E, activo #88172A y texto blanco, en ambos temas. Azul solo para información semántica o series analíticas diferenciadas, nunca primario operativo. Un origen en `themes.css`, mapeo Bootstrap y aliases legacy; Inventario ya consume los mismos tokens sin paleta paralela.

| Rol | Claro: texto/acento y fondo | Oscuro: texto/acento y fondo |
|---|---|---|
| Primario / hover / activo | `#B91C32` / `#991B2E` / `#88172A` | iguales; texto `#FFFFFF` |
| Selección suave / texto seleccionado | `#FCE8EB` / `#B91C32` | `#49232B` / `#FDA4AF` |
| Acento | `#B91C32` | `#FB7185` |
| Secundario neutral / superficie | `#57534E` / `#F5F5F4` | `#D6D3D1` / `#2C2C30` |
| Fondo / panel | `#FAF7F2` / `#FFFFFF` | `#18181B` / `#242426` |
| Texto principal / secundario oficial | `#292524` / `#78716C` | `#F5F5F4` / `#A8A29E` |
| Divisor / borde identificador de control | `#E7E5E4` / `#8C8580` | `#3B3B3E` / `#85817E` |
| Éxito: texto/fondo suave | `#166534` / `#DCFCE7` | `#86EFAC` / `#173524` |
| Advertencia: texto/fondo suave | `#92400E` / `#FEF3C7` | `#FCD34D` / `#3D2E16` |
| Error: texto/fondo suave | `#991B1B` / `#FEE2E2` | `#FCA5A5` / `#432323` |
| Información: texto/fondo suave | `#1D4ED8` / `#DBEAFE` | `#93C5FD` / `#1E304B` |

Contraste dirigido: el secundario oficial #78716C queda en 4.40–4.49:1 sobre superficie secundaria/crema; conservarlo como referencia, pero usar `--color-text-muted: #706963` en ayudas pequeñas, placeholders, cabeceras de tabla y pestañas sobre esas superficies (5.05:1 sobre crema). No usar bordes decorativos débiles como único identificador de controles. Cálculo de colores planos, no certificación de la cascada renderizada.

No asignar “verde = activo” a todos los dominios: estado administrativo, disponibilidad, financiero y vencimiento son conceptos distintos; acompañar color con texto preciso e icono cuando ayude. Inactivo neutral no significa error; pendiente/advertencia no significa fallo.

Separar borde decorativo de borde identificador del control. Objetivos de verificación: contraste **4.5:1 en texto normal**, **3:1 en texto grande aplicable** y **3:1 en indicadores/bordes necesarios para identificar interacción**. No se declara certificación visual; validar tokens, hover, focus, disabled y mezclas reales.

### Bordes, elevación e interacción

- Radio: 6 px en controles, 8 px en tarjetas/modales, píldora solo en estados. Borde 1 px; evitar dobles bordes de tarjeta dentro de tarjeta.
- Sombra discreta actual para contenedores, mayor elevación solo modal/menú. Evitar desplazamiento al hover en tarjetas no accionables.
- Focus visible: contorno propuesto 2 px, separación 2 px, color con contraste validado por tema; no borrar focus al compactar. Hover y selección también con indicador no cromático.
- Una acción primaria por contexto; secundarias neutras, destructivas separadas y confirmadas según flujo existente. Iconos con nombre accesible; nunca ocultar la única acción fuera de pantalla.
- Carga con `aria-busy`, texto y bloqueo localizado; éxito/error veraces. Mantener comportamiento de helpers y de operaciones financieras, sin añadir confirmaciones indiscriminadas.
- Movimiento 150 ms y `prefers-reduced-motion`; sin retardos artificiales de carga.

### Layout, formularios y responsive

- Operación: ancho fluido, una capa de tarjeta si aporta agrupación; encabezado, herramientas, tabla/formulario y pie de consulta, sin repetir título en cada envoltorio. Análisis: contenido máximo orientativo 1600 px, bloques informativos explícitos.
- Formularios: grid 12 columnas; código/fecha/cantidad 2–3, persona/producto 4–6, descripción 12 según contenido. Dos columnas típicas desde 768 px, tres solo si cada campo mantiene ancho útil >=220 px; una columna en móvil. No sumar márgenes laterales a columnas que ya completan la fila.
- Toolbar flexible: buscador mínimo orientativo 240 px en escritorio; filtro >=160 px; móvil a ancho completo con filtros expandibles, sin ocultar criterios activos.
- Modal: máximo 480 px sencillo, 720 px medio, 1120 px comercial; ancho nunca mayor que viewport menos 32 px. Cabecera/pie 12–16 px de padding, cuerpo con scroll y foco gestionado por Bootstrap; sin modales superpuestos.
- **BOD-COM-02 — desplazamiento reutilizable:** usar `modal-dialog-scrollable` y `.modal-content.ui-modal-desplazable`, con cabecera, `.modal-body` y pie como hijos directos. Si hay formulario, el propio `<form>` es `.modal-content`, no una envoltura intermedia que rompa el flex de Bootstrap. Altura limitada a viewport (`dvh`, fallback `vh`), cabecera/pie fuera del scroll y cuerpo `min-height:0; overflow-y:auto`, barra nativa sin ocultar y espacio reservado mediante `scrollbar-gutter`. Los botones permanecen accesibles; tablas se desplazan horizontalmente solo en su contenedor. Bootstrap bloquea el fondo y gestiona foco/cierre. Aplicado a todos los modales de Compras (incluidos detalle, documentos y asociaciones), **opt-in**, sin modificar los modales de Inventario confirmados manualmente ni refactorizar otros módulos. Ejemplo en [componentes](COMPONENTES_UI.md#modal-con-desplazamiento--bod-com-02).
- Breakpoints Bootstrap **576 / 768 / 992 / 1200 / 1400 px**. <576 controles táctiles; 768–991 grid si cabe y menú móvil; >=992 sidebar fija. Marco, skeleton y menú usan el nuevo umbral de 992, sin cambiar rutas ni permisos.
- Tabla con scroll horizontal propio y cabeceras accesibles; no ocultar automáticamente toda columna 8+. Priorizar campos por módulo y permitir consultar el dato completo; importes/acciones no desaparecen por índice.
- Un propietario claro del scroll por región: marco, vista y modal no deben sumar tres scrolls verticales ni recortar el pie. `min-height: 0`, flujo flexible y alturas mínimas, no zoom ni `overflow:hidden` como reparación universal.
- Paginación visual reutilizable con rango, anterior/siguiente y estado ocupado; totales solo si existen. **20 registros es regla de Inventario**, no cambio automático del contrato/tamaño de Caja ni de todos los módulos.

## Aceptación pendiente

UI-08: comprobaciones técnicas mínimas, sin navegador ni backend real. Las pruebas Chrome de UI-07 son históricas y no certifican esta revisión. Checklist único actualizado: [PRUEBAS_VISUALES.md](PRUEBAS_VISUALES.md). Aceptación visual, zoom 200 %, táctil y flujo real pendientes.

El cumplimiento del 80 % no justifica reducir áreas táctiles, descartar información, ocultar errores ni eliminar confirmaciones financieras. Medición de contraste en colores planos no sustituye revisión de la cascada real. Plan y prioridades en [PLAN_MEJORA_VISUAL.md](PLAN_MEJORA_VISUAL.md).
