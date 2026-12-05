# BOD-VEN-CRE-01 — Ventas y Créditos · 05/12/2026

**IMPLEMENTADO / EN VALIDACIÓN**, sin despliegue ni pruebas de interfaz automatizadas.

- Ventas: Ventas del día / Clientes / Comprobantes. Alta en tres pasos: general o cliente DNI (consulta Factiliza explícita/manual, sin teléfono), búsqueda paginada por nombres/códigos y presentaciones con precio independiente, cobro efectivo/Yape/a cuenta. Total visual en céntimos; servidor recalcula precio, IGV incluido, conversión y disponibilidad.
- Créditos: Cuentas por cobrar / Clientes autorizados / Historial de abonos. Búsqueda/filtros/paginación SQL real; autorización manual con límite/plazo y versión, cinco compras identifican candidato sin autoautorizar. Perfil incluye historial y pendiente, y alerta de crédito legacy no conciliado.
- Reutiliza Bootstrap, tokens/temas, `skeleton`, errores, carga, botón Limpiar y `crearOperacion`. Modales con `.modal-content.ui-modal-desplazable` y header/body/footer directos. Cliente/producto se buscan remotamente sin cargar catálogos completos; selecciones de carrito persisten entre búsquedas. Sin rediseños de Inventario/Compras.
- Cliente general no admite crédito. Precios se envían solo como `precioEsperado`; la presentación se identifica por su versión, no por un factor editable. Cantidades enteras; efectivo recibido/vuelto separados del neto; QR solo desde configuración real y confirmación Yape explícita.
- Una intención financiera conserva cuerpo/UUID y bloquea campos mientras su resultado sea incierto; cierre de modal y recarga advertidos. Reintentar no genera otra operación. Un 409 solo se desbloquea al consultar que no existe confirmación bajo el bloqueo del servidor; no se persisten ventas/pagos ficticios en navegador.
- Permisos literales del backend: `venta:crear`, `cliente:crear/editar`, `boleta:ver`, `cuenta-cobrar:ver/generar`, `pago-cuenta:ver/registrar`. Sin alias automáticos VEN_REGISTRAR/CRE_* ni concesiones; revisar asignaciones existentes con responsable. Sidebar/rutas actualizados; Mantenimiento retirado solo del menú, archivos y rutas internas preservados.
- HTTP central de `login/login.js`, sesión/CSRF/API key del proxy; listados frescos. Contrato efectivo en backend `docs/modules/ventas/INTEGRACION_VENTAS_CREDITOS.md`, base `/api/ventas/gestion`. Código compartido solo entre ambas vistas en `ventas/operaciones.js`, incluido en manifiesto público.

## Dependencias y aceptación pendiente

Aplicación manual autorizada de backend `docs/database/BOD_VEN_CRE_01_ventas_creditos.sql` tras Inventario/Compras/Caja e INV-09. No ejecutar limpiezas por inferencia. QR propio no aportado: Yape queda bloqueado hasta configuración, no simulado. No se activa V2 ni se modifica Factiliza/Cloudinary.

Verificación local: sintaxis/imports/manifiesto y pruebas críticas backend, no PostgreSQL/Factiliza/Yape reales. Validar manualmente tres pasos, consulta DNI fallida/manual, general/cliente, precio cambiado, packs y líneas repetidas, stock agregado/lotes vencidos, apertura ajena/ausente, vuelto/digital separado, crédito no autorizado/vencido/sobre límite, abono parcial/total/sobrepago, reintento tras pérdida de respuesta y rechazo, scroll/foco/móvil/ambos temas. Comprobante **interno**, sin emisión SUNAT/pasarela ni impresión fiscal simulada.
