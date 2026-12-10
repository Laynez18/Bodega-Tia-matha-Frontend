# BOD-DASH-REP-01 — Inicio y Reportes · 05/12/2026

**IMPLEMENTADO / EN VALIDACIÓN MANUAL**, no desplegado ni validado contra Railway. Autoridad contractual: backend hermano `docs/modules/reportes/INTEGRACION_API.md`, misma fecha. No se tocan Seguridad ni sus migraciones ni las operaciones aprobadas.

## Implementación

- Inicio: indicadores por permisos (ventas/cantidad/ticket/ganancia con origen, stock bajo/cero, deuda/vencidos), gráficos comerciales de siete días, pendientes de compra, reposición, próximos créditos, turnos abiertos/cajero y actividad comercial reciente. Cada bloque tiene petición/estado/hora independientes, sin auditoría pendiente de Seguridad. Actualización al entrar y botón manual con bloqueo; sin polling ni refresco del negocio por cambiar tema.
- Reportes: nueve apartados en la ruta existente: Resumen, Ventas, Inventario, Compras, Proveedores, Clientes, Créditos, Caja, Rentabilidad. Se retiran de esta navegación Empleados/Auditoría, que continúan en Seguridad; no se eliminan sus módulos. Gráficos de barras accesibles con títulos/unidades/valores; tarjetas y tablas mediante componentes/Bootstrap/tokens existentes, sin nuevos estilos globales ni librerías.
- Se elimina el antiguo servicio MOCK y las exportaciones que consultaban MOCK_DATA. Sin respaldo ficticio ante fallos. Resúmenes heredados/top por stock no se presentan como ventas.
- HTTP central `login/login.js`, credenciales/API key de proxy/CSRF intactos. GET fresco y servidor no-store; blob para descargar formatos reales. No se calculan finanzas en JS ni se descargan catálogos enteros para agregar localmente.

## API y filtros

Base `/api/reportes/analitica`:

- `GET /{tipo}` → criterios/alcance/indicadores/gráficos/columnas/items/página/totales/generación.
- `GET /{tipo}/opciones?campo=...&q=...` → IDs/nombres reales, 30 como máximo; buscar para localizar otros.
- `GET /{tipo}/{id}/detalle` → página de 20: venta y sus presentaciones, compras del cliente o adquisiciones. Conserva criterios y comprueba pertenencia al conjunto.
- `GET /{tipo}/exportacion?formato=excel|pdf` → conjunto completo del filtro y orden aplicados, nunca solo página visible.
- `GET /dashboard/{bloque}` → bloques ventas/rentabilidad/inventario/creditos/compras/caja/actividad independientes.

Presets: hoy/ayer/7/30 días/mes/mes anterior/personalizado, calculados con America/Lima. Aplicar filtros y Limpiar filtros (restaura mes/orden/página). Dimensiones solo según el reporte: categoría/subcategoría/producto/proveedor/cliente/cajero/método/estado. Búsqueda, día/semana/mes cuando corresponde, orden por columna y paginación de backend. Exportación usa la **última consulta aplicada**, no cambios de controles aún sin aplicar; respuesta tardía no reemplaza un reporte nuevo.

Permisos de cada tipo son AND y coinciden con el backend: Ventas REP_VENTAS; Inventario REP_INVENTARIO (costos inv:costo:ver; exportar inv:exportar); Compras REP_VENTAS+com:orden:ver; Proveedores añade com:proveedor:ver; Clientes REP_VENTAS+cuenta-cobrar:ver; Créditos cuenta-cobrar:ver+pago-cuenta:ver; Caja REP_CAJA; Rentabilidad REP_VENTAS+inv:costo:ver. Resumen exige todas las capacidades de sus fuentes. `rutas-protegidas.js` admite `{todos:[...]}` solo para expresar estas composiciones, manteniendo semántica OR anterior de arrays en otros módulos. La autoridad siempre es el servicio.

## Exportaciones y límites

- **Excel OOXML real (.xlsx), QA-003**: generado con POI en backend; hojas Información/Reporte con metadatos, indicadores y todas las filas, tipos numéricos/fechas/booleanos, IDs como texto y sin fórmulas a partir de contenido externo. Botón Excel (.xlsx), Accept OOXML y descarga con extensión correcta; no se renombra un XML.
- **PDF multipágina, QA-002**: PDFBox en backend, identidad/fechas/filtros/indicadores/totales/tabla, A4 vertical/horizontal según columnas y bandas si son numerosas, encabezados completos/repetidos y texto envuelto con métricas reales. Sin gráficos incrustados ni validez SUNAT. WinAnsi: carácter no representable produce error comprensible y alternativa XLSX Unicode, no sustitución silenciosa.
- No se instalaron dependencias frontend. >50 000 filas provoca 413 con solicitud de reducir filtros, nunca exportación parcial. Detalles/historiales tienen sus propias páginas.
- Stock/valoración y estados de padrón/autorización son actuales donde se indica; rotación comercial, ventas y recepciones corresponden al periodo. Créditos diferencian otorgamiento/abono del periodo y saldo al corte conciliado. Costos actuales son estimaciones, faltantes son «No verificable», no ceros simulados. Categorías/nombres sin snapshot y timestamps antiguos sin zona tienen límites históricos que deben revisarse.

## Archivos y validación

- `inicio/inicio.js`, `reportes/reportes.js`, nuevo `assets/analitica-ui.js`; rutas de Reportes en `assets/rutas-protegidas.js`, enlaces del grupo Reportes de `assets/sidebar.html` y manifiesto `scripts/serve-public.js`. Shell/HTML/identidad global y módulos operativos conservados.
- Backend: **15 tests focalizados correctos**, sin datasource ni SQL; autorización, filtros, composición/preagregación, decimales, XML/PDF y límites. Java compilado en esas comprobaciones; JS/manifiesto/imports/whitespace revisados. No navegador ni UI automatizada, HTTP/PostgreSQL reales, servicios o despliegue.
- **No requiere migración nueva.** Usa expansiones comerciales existentes y no tablas/triggers de Seguridad. Prerrequisitos de arranque de cambios SEG preexistentes en el workspace no se modifican ni se dan por aplicados.
- Pendiente: validación manual financiera/HTTP/visual con checklist único del contrato backend: concordancia con módulos operativos, packs, filtros/fronteras Lima, deuda histórica, varios turnos, costos estimados/faltantes, permisos/costos ocultos, exportación de todas las filas, errores parciales del Dashboard, temas/móvil/teclado/scroll. Sin SQL, commits/push/despliegues ni activación de V2.

## BOD-QA-02 — exportaciones · 10/12/2026

**IMPLEMENTADO / EN VALIDACIÓN manual.** Causas cotejadas directamente: XML 2003 enviado/descargado como `.xml` (el navegador lo presenta como árbol), y PDF monoespaciado de 7 puntos con columnas fijas/cabeceras recortadas sin medición real. Generador común corregido en backend, sin modificar consultas ni totales; detalle contractual y evidencia en su documento homónimo.

Frontend: `assets/analitica-ui.js` y `reportes/reportes.js`; mismo cliente HTTP, filtros aplicados, permisos y formato lógico `excel|pdf`. Sintaxis comprobada; Accept/nombre/extensión cotejados, cabeceras HTTP comprobadas en tests de controlador backend. Backend: 18 casos dirigidos de analítica, reapertura XLSX/PDF y renderizado/medición PDF sin DB, no pruebas reales Microsoft Excel.

Pendiente manual: exportar los nueve reportes con filtro/orden aplicados, cero resultados y varias páginas; abrir `.xlsx` en Microsoft Excel sin aviso de reparación, cotejar tipos/fechas/importes/cantidades/IDs/totales/todas las filas. Abrir PDF en navegador/lector, comprobar encabezado/filtros/columnas/bandas/numeración/filas largas, sin cortes ni superposición. Validar permisos de exportación y valores contra reportes operativos. Sin commit/push/despliegue.
