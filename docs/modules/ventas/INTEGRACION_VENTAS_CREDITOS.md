# BOD-VEN-CRE-01 — Ventas y Créditos · 05/12/2026

**IMPLEMENTADO / EN VALIDACIÓN**, sin despliegue ni pruebas de interfaz automatizadas.

## BOD-SCAN-01 — lector local mediante cámara · 10/12/2026

**IMPLEMENTADO / EN VALIDACIÓN manual.** `ventas/lector-camara.js` añade cámara al buscador de Nueva venta. El mismo modal alterna formulario/escáner y restaura los datos al cancelar o detectar; no se apilan modales Bootstrap. Video adaptable, guía, cancelar/Escape y selección entre cámaras después del permiso. Errores de permisos/cámara inexistente/ocupada visibles en el lector.

- `@zxing/library@0.21.3`, `BrowserMultiFormatReader`, formatos EAN-13/EAN-8/UPC-A/UPC-E/Code 128 (internos incluidos). Distribución UMD original de npm, `package/umd/index.min.js`, copiada sin modificación a `assets/vendor/zxing-0.21.3/`, junto con `LICENSE` Apache-2.0. SHA-256 del JS: `d7cc8f69dd70bdcf3ac00c9ae572bf2acb9f4132ba379c72df842e4db918652d`.
- Carga diferida desde el frontend, sin CDN del lector, instalación npm de ejecución ni cambio de dependencias. La transmisión/decodificación permanece local: solo el texto va al GET existente `/api/ventas/gestion/productos/codigo?codigo=…`, por cliente HTTP central. Reiniciar el servidor estático para copiar los nuevos recursos del manifiesto. Requiere HTTPS o localhost y permiso del navegador/sistema operativo.
- `buscarCodigoExacto()` es el punto compartido con Enter del lector físico: conserva cola, `agregarProducto()`, consolidación, presentaciones y aviso «Código no encontrado». La cámara no depende del checkbox del lector por teclado. `getText()` se conserva como string exacto, sin normalizar ni convertir a número.
- Una detección cierra la vista y libera todos los tracks antes de buscar; cancelar, Escape, cambio de cámara, salida del documento/módulo, pestaña oculta y bloqueo/cierre de sesión también liberan. Identidad/turno de sesión rechazan callbacks antiguos; inicio serializado, streams concedidos después de cancelar detenidos, reproducción pendiente cancelable para poder reabrir. Sin modificar autenticación ni flujos financieros.
- Comprobado técnicamente: sintaxis JS propios/vendor, carga/exportaciones UMD real en VM, archivos/rutas del manifiesto; dobles de DOM/cámara para inicio único, duplicados, ceros iniciales, cambio de dispositivo, cancelación, permiso tardío y reproducción pendiente, navegación/logout/bloqueo y mensajes de cámara. Integración exacta/cola/agregado cotejada estáticamente. Fixture temporal fuera del repositorio; no equivale a navegador, HTTP o decodificación de productos reales.

### Pruebas manuales pendientes (usuario)

1. Nueva venta → Productos: búsqueda manual y lector de teclado/Enter siguen operativos; cámara no solicita permisos antes de pulsar su botón.
2. Permitir cámara; verificar video/guía y leer productos reales de cada formato, códigos internos y ceros iniciales. Una sola incorporación; misma selección/presentación/stock que Enter. Código inexistente muestra aviso, sin agregar.
3. Cancelar/Escape, incluso durante solicitud de permiso o primer fotograma; conceder permiso tardío y confirmar cámara apagada. Reabrir, cambiar entre cámaras, navegar a otro módulo, ocultar pestaña y cerrar sesión; comprobar indicador de cámara apagado y sin resultados tardíos.
4. Denegar permisos, probar sin cámara y con cámara ocupada; mensajes claros y cancelación disponible. Validar foco/teclado, móvil y temas claro/oscuro, sin perder formulario/carrito al volver.

Sin backend, base de datos, endpoints nuevos ni cambios de reglas. Sin servicios, commit, push o despliegue; no aceptación funcional declarada.

## BOD-COR-01 — corrección funcional/visual

- Usuario confirma VEN-CRE-01 desplegado y SQL aplicado en Railway, con pruebas manuales favorables de búsqueda, efectivo/vuelto y emisión/listado. Se conserva ese flujo; las correcciones nuevas aún requieren despliegue y aceptación manual.
- Nueva venta pasa al encabezado junto al título; filtros de fecha/método real, tipografía/controles/tablas/tokens compartidos. Se conserva el mismo sidebar global, sin un menú o tipografía alternativos para Ventas. CSS nuevo solo de composición/documento.
- Tres etapas visibles/actual/completadas, con datos conservados. Cliente limpio DNI/nombre/Nuevo cliente: búsqueda local exacta antes de Factiliza, registro con espera y selección estricta de ID/DNI, sin información crediticia en esta etapa. No se convierte una selección incompleta en general. Un DNI no registrado se informa como tal; general si no se registra. Backend también coteja la identidad.
- Productos: buscador + Agregar, base/cantidad 1 inicial; tabla editable con presentación/precio/cantidad/subtotal/retirar y ±. Agregados manuales y escaneos consolidan producto/presentación, sin mezclar versiones distintas; suma de bases/stock y céntimos revalidada al editar. Precio final e Inventario se revalidan en servidor.
- Modo escaneo habilitado significa captura de Enter **solo en el buscador de productos**; no detecta físicamente USB ni captura otros campos. Código exacto → agregado automático; inexistente → aviso breve. Cola de lecturas preserva acumulados y bloquea avanzar mientras se procesa.
- Pago conserva efectivo/vuelto y QR/confirmación manual Yape. A cuenta se agrega al selector únicamente si el servidor informa autorización vigente, sin vencimientos y con crédito suficiente; se actualiza al cambiar cliente/total y se revalida al confirmar.
- Comprobante con logo/nombre/número/fecha/cliente/DNI/líneas/totales/método, efectivo/vuelto cuando corresponde. `ventas/comprobante.js` usa únicamente datos de la respuesta histórica: ver, PDF descargable con logo/texto y páginas, impresión A5 mediante documento aislado. No se recalculan importes con precios actuales ni se atribuye validez SUNAT; comprobantes generales históricos siguen generales.
- Sin SQL adicional, históricos intactos, sin cambios de Caja/V2/CSRF/idempotencia. Sintaxis JS comprobada; aceptación visual/funcional y PDF/impresión manuales pendientes. No se ejecutaron pruebas de interfaz.

- Ventas: Ventas del día / Clientes / Comprobantes. Alta en tres pasos: general o cliente DNI (consulta Factiliza explícita/manual, sin teléfono), búsqueda paginada por nombres/códigos y presentaciones con precio independiente, cobro efectivo/Yape/a cuenta. Total visual en céntimos; servidor recalcula precio, IGV incluido, conversión y disponibilidad.
- Créditos: Cuentas por cobrar / Clientes autorizados / Historial de abonos. Búsqueda/filtros/paginación SQL real; autorización manual con límite/plazo y versión, cinco compras identifican candidato sin autoautorizar. Perfil incluye historial y pendiente, y alerta de crédito legacy no conciliado.
- Reutiliza Bootstrap, tokens/temas, `skeleton`, errores, carga, botón Limpiar y `crearOperacion`. Modales con `.modal-content.ui-modal-desplazable` y header/body/footer directos. Cliente/producto se buscan remotamente sin cargar catálogos completos; selecciones de carrito persisten entre búsquedas. Sin rediseños de Inventario/Compras.
- Cliente general no admite crédito. Precios se envían solo como `precioEsperado`; la presentación se identifica por su versión, no por un factor editable. Cantidades enteras; efectivo recibido/vuelto separados del neto; QR solo desde configuración real y confirmación Yape explícita.
- Una intención financiera conserva cuerpo/UUID y bloquea campos mientras su resultado sea incierto; cierre de modal y recarga advertidos. Reintentar no genera otra operación. Un 409 solo se desbloquea al consultar que no existe confirmación bajo el bloqueo del servidor; no se persisten ventas/pagos ficticios en navegador.
- Permisos literales del backend: `venta:crear`, `cliente:crear/editar`, `boleta:ver`, `cuenta-cobrar:ver/generar`, `pago-cuenta:ver/registrar`. Sin alias automáticos VEN_REGISTRAR/CRE_* ni concesiones; revisar asignaciones existentes con responsable. Sidebar/rutas actualizados; Mantenimiento retirado solo del menú, archivos y rutas internas preservados.
- HTTP central de `login/login.js`, sesión/CSRF/API key del proxy; listados frescos. Contrato efectivo en backend `docs/modules/ventas/INTEGRACION_VENTAS_CREDITOS.md`, base `/api/ventas/gestion`. Código compartido solo entre ambas vistas en `ventas/operaciones.js`, incluido en manifiesto público.

## Dependencias y aceptación pendiente

En COR-01 el usuario confirma la aplicación de backend `docs/database/BOD_VEN_CRE_01_ventas_creditos.sql`; no reejecutarlo ni ejecutar limpiezas por inferencia. COR-01 no requiere SQL. Yape conserva el QR que realmente devuelva la configuración; si falta, sigue bloqueado, sin simulación. No se activa V2 ni se modifica Factiliza/Cloudinary.

Verificación local: sintaxis/imports/manifiesto y pruebas críticas backend, no PostgreSQL/Factiliza/Yape reales. Validar manualmente tres pasos, consulta DNI fallida/manual, general/cliente, precio cambiado, packs y líneas repetidas, stock agregado/lotes vencidos, apertura ajena/ausente, vuelto/digital separado, crédito no autorizado/vencido/sobre límite, abono parcial/total/sobrepago, reintento tras pérdida de respuesta y rechazo, scroll/foco/móvil/ambos temas. Comprobante **interno**, sin emisión SUNAT/pasarela ni impresión fiscal simulada.
