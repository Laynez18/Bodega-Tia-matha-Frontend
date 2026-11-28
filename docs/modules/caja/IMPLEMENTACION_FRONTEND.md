# Caja — Implementación frontend (BOD-CAJA-02 a BOD-CAJA-04)

## Actualización BOD-CAJA-04 — Exportación y cajas físicas

- Implementación y registro del componente CSV: [EXPORTACION_Y_ADMINISTRACION.md](EXPORTACION_Y_ADMINISTRACION.md).
- Se añade la pestaña **Cajas físicas**, separada de apertura/cierre: crear, editar,
  habilitar/deshabilitar e historial por ID permanente. No se ofrece eliminación.
- El usuario confirma migraciones BOD-CAJA-01/BOD-CAJA-03 aplicadas en Railway,
  ocho permisos asignados al administrador y acceso correcto a `/api/cajas`.
  No se repitieron migraciones ni se consultó/escribió Railway en esta intervención.
- El contrato administrativo se verificó por lectura de `ADMINISTRACION_CAJAS.md`,
  `CajaController` y `CajaRequest` del backend hermano. No se modificó el backend.
- Los resultados de pruebas documentados más abajo pertenecen a BOD-CAJA-02:
  no certifican esta ampliación. Pendiente validación manual de CSV y administración.

## Estado y fuentes

Implementación del cliente según los documentos **CAJA-01** proporcionados en el repositorio hermano `Bodega Tia matha Backend/bodeguita-backend-main`:

- `docs/modules/caja/CONTRATO_API.md`: fuente principal de endpoints, payloads, paginación e idempotencia.
- `docs/modules/caja/REGLAS_NEGOCIO.md`: jornada, relevos, métodos, turnos y restricciones comerciales.
- `docs/modules/caja/IMPLEMENTACION.md` y `PRUEBAS.md`: contexto de compatibilidad y alcance de las 25 pruebas del backend, que **no se repitieron**.
- Consulta puntual de DTO/controladores/servicios para catálogos y requests comerciales existentes. Solo lectura; no se modificó el backend.

No se cambió el contrato API, PostgreSQL, autenticación, reglas de negocio ni permisos del servidor. No se ejecutaron migraciones, limpieza, despliegues ni operaciones contra Railway.

**Antecedente BOD-CAJA-02:** la comprobación local de `http://127.0.0.1:8080/api/auth/me` obtuvo `ECONNREFUSED`. Los resultados automatizados históricos descritos abajo corresponden a **Chrome real con API simulada**, no a servicios Java/PostgreSQL reales. El estado posterior confirmado por el usuario se registra arriba y en `docs/ESTADO_PROYECTO.md`.

## Archivos

| Archivos | Motivo |
| --- | --- |
| `caja/caja.html`, `caja/caja.js` | Reemplazo del flujo anterior por Estado de caja, Movimientos e Historial; apertura/cierre explícitos y consultas reales. |
| `assets/caja-api.js` | Lecturas frescas por API central, estado por caja, comprobación de turno propio, importes y formato monetario. |
| `assets/operacion-financiera.js` | UUID seguro, snapshot de intención, bloqueo de campos, reintento inmutable y protección ante resultado ambiguo/incompleto. Cierre seguro de modales durante transiciones. |
| `login/login.js` | Opción interna `fresco`, invalidación de caché tras mutaciones y versión de caché para impedir repoblación por lecturas anteriores. No cambia requests HTTP ni cookies/CSRF. |
| `assets/caja-notificacion-global.js` | Notificación del turno propio mediante estado operativo; avisa pendientes anteriores y errores sin inventar una caja abierta. |
| `assets/rutas-protegidas.js`, `assets/sidebar.html` | Permisos de las tres pestañas, acceso de cierre y enlace a Historial. |
| `ventas/ventas.html`, `ventas/ventas.js` | Contado, crédito y pago parcial; neto aplicado, vuelto solo visual, UUID, turno propio y sin anulación CRUD de ventas emitidas. |
| `compras/compras.html`, `compras/compras.js` | Pago con Caja opt-in, método/importe condicionales, almacén real y UUID; sin edición/anulación insegura. |
| `creditos/creditos.js` | Saldo fresco antes del cobro, UUID, sin elección de usuario/aperturas ajenas, actualización tras confirmación. |
| `reportes/reportes.html`, `reportes/reportes.js` | Elimina cierre diario/herencia y datos simulados de Caja; muestra campos financieros del servidor y pagina historial. Corrige colisión de nombre importado de sesión que impedía evaluar el módulo. |
| `scripts/serve-public.js` | Incluye los dos módulos compartidos nuevos en el manifiesto público. |
| `scripts/comprobar-caja.cjs` | Suite Chrome/CDP con servidor de archivos de lista cerrada y API simulada. No se publica. |
| `docs/modules/caja/IMPLEMENTACION_FRONTEND.md` | Decisiones, instrucciones, pruebas y bloqueos. |

## Caja

### Estado de caja

- Las pestañas son **Estado de caja**, **Movimientos**, **Historial** y **Cajas físicas**. Apertura y cierre son formularios dentro de Estado de caja.
- Se mantiene `#pane-apertura` para compatibilidad con enlaces existentes y se agrega `#pane-historial`.
- El selector consulta `/api/cajas` (requiere `caja:ver`) y el estado operativo; solo incluye cajas habilitadas. Desde BOD-CAJA-03, `CajaDto` incluye `estado`. La administración lista también las deshabilitadas.
- La bandera operativa es el booleano `aperturada`; nunca se usa la veracidad de la cadena `"0"`.
- Se muestran jornada, ID de apertura/turno, ID de cajero, tipo, fondo, ingresos/egresos físicos y digitales separados y saldo esperado del servidor.
- Se muestran pendientes anteriores, incluidos los que el endpoint informa para otras cajas. No se generan turnos, heredan fondos ni se borran pendientes al cambiar de fecha.
- El ID de usuario identifica al cajero porque el detalle no proporciona un nombre. No se inventa `nombreUsuario` ni `numeroTurno`.

### Apertura

- Consulta el estado justo antes de enviar. Si cambió caja o clasificación primera/relevo exige revisar la intención.
- Primera: pide **fondo de sencillo**. Relevo: pide **efectivo recibido**, nunca un saldo anterior.
- Acepta cero. Exige casilla de confirmación del importe y confirmación global de la operación.
- Envía exclusivamente `idCaja`, `montoInicial`, `efectivoConfirmado`, `observacion` y `claveOperacion`.
- Respuestas ambiguas conservan importe, caja y UUID; el botón reenvía exactamente la intención pendiente aunque el estado del servidor ya muestre abierta la caja.

### Cierre

- Consulta `/api/aperturas-caja/{idAperturaCaja}/saldo` antes de confirmar.
- Muestra esperado, pide contado, permite cero y observación opcional de hasta 200 caracteres.
- Solo la diferencia preliminar se calcula visualmente. El resultado definitivo se muestra directamente desde el detalle devuelto por el servidor.
- No exige propiedad del turno si el usuario tiene `CAJ_CERRAR`.
- El cierre no recibe UUID en el contrato. Tras un resultado ambiguo se vuelve a consultar **el ID de la intención original**. Si el servidor informa C se muestra ese estado definitivo sin repetir PUT ni afirmar quién ejecutó el cierre ambiguo. Si sigue abierto, se puede reintentar el mismo cierre.

### Movimientos

- Consulta `/api/movimientos-caja?idAperturaCaja=...&pagina=0&tamano=50`; apertura opcional.
- Paginación de listas, sin inventar `totalPaginas`: se permite avanzar hasta página vacía.
- Búsqueda por tipo/concepto/método/descripción y filtro efectivo/digital **sobre la página disponible**, claramente etiquetados.
- Tipo/concepto/método se cargan de catálogos reales. Tipo y concepto se validan por GET individual antes de registrar; el concepto 3 queda excluido.
- Usa turno propio vigente y omite fechas, usuario, vínculos de venta/compra y `afectaEfectivo`: esta última clasificación corresponde al servidor.
- No ofrece edición. Solo ofrece anulación a manuales creados en el documento actual que sigan perteneciendo al turno propio vigente; vuelve a validar turno antes de DELETE y pide confirmación.
- Históricos, automáticos y manuales de turnos cerrados no reciben botón de anulación.

### Historial y Reportes

- Historial filtra por `idCaja`, `desde`, `hasta`, `pagina`, `tamano`; usa jornada devuelta y permite consultar el detalle actualizado de cada apertura.
- Resumen diario consulta el endpoint correspondiente con fecha y caja opcional; muestra filas del servidor y no suma fondos/relevos.
- Reportes consulta todas las páginas requeridas para su rango de fechas y presenta esperado, contado y diferencia del servidor.
- Se retiraron la finalización manual del día, sus formularios/botones, `/api/cierres-dia`, cálculos de herencia, generación local de turnos y registros simulados de Caja. Los mocks preexistentes ajenos a Caja en Reportes continúan deshabilitados; no se amplió esta tarea a una auditoría de otros reportes.
- No hay persistencia financiera en `localStorage`/`sessionStorage`. Solo permanecen preferencias existentes de tema/menú.

## Integraciones comerciales

### Ventas

- Valida turno propio de la jornada vigente; no permite usar el de otro cajero.
- POST conserva las estructuras actuales de detalle y usa `estado:"1"`, `claveOperacion`, `esCredito`, `montoPagado` e `idMetodoPago`.
- Contado: importe neto total visual. Crédito: cero o pago parcial explícito, sin sobrepago visual. El backend determina el total financiero y valida el método.
- El efectivo recibido es exclusivamente una calculadora de vuelto para el método efectivo del contrato (`id=1`); nunca se transmite efectivo bruto ni vuelto.
- No crea movimientos por separado. No ofrece editar ni eliminar/anular convencionalmente ventas emitidas.
- Se retiran los campos de documento/estado libre del request de venta porque `VentaRequest` no los admite en ese formato. Se muestran los datos realmente incluidos en `VentaDto`.

### Compras

- `pagarConCaja:false` por defecto: **omite** `idMetodoPago` y `montoPagado`, y no exige un turno para una compra sin Caja.
- Con fondos: exige turno propio, método efectivo activo (`id=1` según contrato) e importe positivo no superior al total visual.
- Carga almacenes reales y envía `idAlmacen`, requerido por el request preexistente; usa `documento` y `estado:"1"`.
- No ofrece edición/anulación convencional: `CompraDto` no informa si existe movimiento financiero, por lo que no se puede determinar con seguridad qué compras permiten CRUD. Se adopta un criterio conservador para todas las filas, sin consultar ni modificar reglas contables.

### Cobros

- Consulta la cuenta actual al abrir y antes del POST. Rechaza cero, negativos, precisión inválida y sobrepago respecto al saldo actualizado.
- Envía UUID, cuenta, método, monto, documento y observación. **Omite `idUsuario` e `idAperturaCaja`**: el servidor toma la sesión y su turno.
- Tras confirmación vuelve a consultar cuentas/pagos; no reduce el saldo local por adelantado.
- Un cobro ambiguo se reintenta con el mismo snapshot, sin recalcular importe a partir del saldo ya reducido del servidor.

## Idempotencia, sincronización y seguridad

- `crypto.randomUUID()` o UUID v4 con `crypto.getRandomValues`; no se usa `Math.random`.
- Una intención guarda en memoria ruta, método y cuerpo serializable. El UUID se crea solo una vez al iniciar la escritura, después de las validaciones/confirmación.
- Durante la operación los campos quedan bloqueados. Doble clic se bloquea tanto en botón como en la intención.
- Red, 5xx, 409 o respuesta financiera incompleta conservan la intención; no se generan automáticamente otra clave ni un payload distinto.
- Un 400/403/404 confirmado libera la intención para corregir datos. Un 409 se mantiene conservadoramente para revisión/reintento, no se fuerza una clave nueva.
- Un 2xx financiero sin ID esperado no se anuncia como éxito.
- Se advierte antes de abandonar el documento si hay una operación pendiente. **No se persisten importes en el navegador**: si se fuerza recarga/cierre/logout se pierde el snapshot; antes de iniciar otra operación hay que verificar el resultado con el servidor. Esta es una limitación explícita, no una recuperación idempotente tras reiniciar el navegador.
- La limpieza de sesión borra las intenciones en memoria, preservando el comportamiento de seguridad.
- La API central invalida su caché después de mutaciones exitosas e impide que una lectura anterior vuelva a llenarla. `fresco:true` es una opción interna del helper, no un campo ni cambio de contrato HTTP.
- Las vistas de Caja se refrescan tras mutaciones, retorno por historial, cambio de pestaña y regreso a documento visible. Las lecturas relevantes de ventas/compras/cuentas también omiten la caché.
- Se reutilizan cookies, CSRF, barrera previa, permisos y navegación segura de BOD-SEG-001. La administración sigue usando navegación completa; cada documento inicializa sus eventos una sola vez, con marcas adicionales en el DOM.
- Se reutilizan skeletons, toast, confirmaciones, botones con carga, estados vacío/error/reintento y validación compartida de BOD-UI-001.

## Instrucciones y pruebas

1. Configurar el proxy local con un backend CAJA-01 **ya preparado por su responsable**; no iniciar una migración desde el frontend.
2. Ejecutar `npm start`. Reiniciar tras editar archivos estáticos: el servidor copia un manifiesto al arrancar.
3. Abrir `/caja/caja.html`. Confirmar permisos y datos del servidor antes de cualquier operación real.

Pruebas reproducibles, sin dependencias adicionales:

```sh
node scripts/comprobar-caja.cjs
node scripts/comprobar-seguridad.cjs
node scripts/comprobar-ui.cjs
# Se puede pasar la ruta del ejecutable de Chrome como primer argumento.
```

Resultados ejecutados en Windows/Chrome headless:

- **Caja: 20 grupos de comprobaciones**, con API simulada: tres pestañas/cajas activas; confirmación/cero; primera y relevo; UUID/payload idéntico tras respuesta ambigua; cierre cero por ID correcto y reconciliación sin segundo PUT; cierre ajeno; ingreso digital y egreso efectivo, catálogos y anulación; paginación, sin acciones sobre históricos/automáticos; detalle/resumen; venta contado, crédito cero y parcial; vuelto neto; rechazo de 2xx financiero incompleto; reintentos de venta/compra/cobro y bloqueo de doble envío; compra con/sin fondos; saldo de cobro actualizado/sobrepago; pendiente anterior; permisos; error de conexión por bloqueo CDP; retorno a Caja sin duplicar vista; Reportes sin herencia ni cierre diario; 375 px en ambos temas.
- **Seguridad: 20 grupos aprobados** de BOD-SEG-001.
- **Componentes UI: 27 comprobaciones aprobadas** de BOD-UI-001.
- Verificación de sintaxis ES modules/scripts modificados, 153 imports/recursos relativos, manifiesto público y diferencias Git.

La suite de Caja usa DTOs sintéticos del contrato y simula un 503 después de confirmar la escritura para probar ambigüedad; además bloquea una petición real de navegador para comprobar el caso de conexión. No prueba transacciones, stock, triggers o permisos del backend real. No se afirma revisión visual humana ni pruebas reales de integración; tampoco se repitieron las 25 pruebas del backend.

## Bloqueos y dependencias pendientes

1. **Backend no disponible localmente.** Repetir apertura/relevo/cierre/cero, saldo, movimiento efectivo/digital, egresos, anulación, filtros, cuentas, compras y ventas con usuarios reales en un entorno autorizado. No usar una base compartida como fixture ni ejecutar limpieza para facilitar las pruebas.
2. **Permisos de lectura:** estado, saldo y resumen exigen `CAJ_APERTURAR`; CAJ_CERRAR por sí solo no permite consultar saldo. Desde BOD-CAJA-03 el historial admite también `caja:ver`; el frontend permite esa consulta administrativa sin habilitar el detalle de saldo ni el resumen financiero. GET `/api/cajas` requiere `caja:ver`. No se conceden permisos desde el cliente.
3. **Naturaleza de métodos ausente en `MetodoPagoDto`.** No se inventa un campo ni se clasifica por nombre. Manuales/cobros muestran métodos activos y el servidor decide si admiten efectivo/digital/crédito; un método no compatible recibe el rechazo real. El backend debe exponer metadatos en una evolución futura si se requiere filtrado perfecto del catálogo. Compras/calculadora de vuelto usan exclusivamente el ID de efectivo documentado.
4. **Estado de tipos/conceptos ausente en listas.** Se validan individualmente antes del POST; las listas pueden incluir un elemento desactivado que después rechaza el GET/servidor. No se inventa su estado.
5. **Origen/UUID de movimientos ausente en DTO.** La anulación se limita conservadoramente a manuales creados en el documento actual. Después de recargar, no se ofrece anular aunque un manual aún pudiera cumplir las reglas del servidor.
6. **Compra sin metadatos financieros en DTO.** Se oculta CRUD convencional para todas las compras hasta poder distinguir de forma autorizada las que no están vinculadas a movimientos.
7. **Reintentos después de abandonar el documento:** la intención solo vive en memoria. Si el usuario fuerza la salida, debe consultar al servidor antes de iniciar una nueva intención. No se añadió persistencia financiera, pagos mixtos ni reversos contables.
8. **Integración visual/comercial pendiente:** comprobar revisión humana y navegadores móviles, errores reales 400/403/409 y concurrencia entre cajeros. La generación de cuentas por cobrar conserva su flujo del backend; marcar una venta a crédito no inventa generación automática de deuda adicional.
