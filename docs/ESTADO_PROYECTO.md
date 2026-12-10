# Estado del proyecto — Frontend Bodega Tía Martha

## BOD-APK-02 — descarga Android desde Dashboard · 10/12/2026

**IMPLEMENTADO / EN VALIDACIÓN manual**, sin despliegue. Git frontend inicialmente limpio. Solo frontend: `inicio/inicio.js`, `serve.json`, `scripts/serve-public.js`, nuevo `assets/downloads/Bodega-Tia-Martha.apk` y este estado.

- Copia binaria del APK debug BOD-APK-01, sin modificar/recompilar: **1 234 690 bytes (≈1,18 MiB)**. SHA-256 original/copia/descarga local iguales: `d6ebb8fc8e3fe4d3cde31ee9ce696a5b9c37fb9405e5c8c231b860fc3b371445`.
- Botón «Descargar APK» con icono junto a Actualizar, secundario outlined con tokens institucionales por tema, mismas dimensiones y flex-wrap móvil. Aviso visible: versión Android de prueba, Android 8.0 o superior. Se incorpora tras obtener sesión; guard/permisos del Dashboard conservados.
- Ruta relativa `../assets/downloads/Bodega-Tia-Martha.apk` (desde Inicio); URL pública estática `/assets/downloads/Bodega-Tia-Martha.apk`. Descarga directa con nombre `Bodega-Tia-Martha.apk`, sin pestañas, servicios externos ni credenciales adicionales; el archivo estático no incorpora un nuevo control de acceso.
- Incluido en manifiesto público; MIME `application/vnd.android.package-archive`, `Content-Disposition: attachment`, nombre fijo, `no-cache` y `nosniff` en serve.json. No excluido de Git ni Docker; 1,18 MiB queda por debajo del límite habitual de GitHub de 100 MiB y no se identificó impedimento por tamaño. COPY del Dockerfile y manifiesto existentes incluyen el recurso; no se verificaron cuotas/remoto/versión Railway publicados.
- Verificado: sintaxis JS/JSON, copia de staging con manifiesto real y HTTP local mediante serve-handler, cabeceras/nombre/tamaño/hash y descarga real en Chrome headless sin pestaña nueva. Geometría 1280/375/320 px, claro/oscuro: sin desbordamiento y misma altura de ambos botones; Actualizar conserva peticiones con API simulada. Sin cambios a indicadores/gráficos/lógica, QA-02, lector, backend/DB o repositorio Android.
- Pendiente usuario: aceptación visual humana, descargar/abrir e instalar desde navegador Android real y comprobar en Railway tras despliegue autorizado/reinicio de estáticos. El WebView del APK BOD-APK-01 tiene una allowlist de descargas que no incluye APK; la autodescarga desde esa app no está soportada por esa versión y no se amplió aquí. APK continúa pendiente de aceptación funcional en dispositivo. Sin commit/push/despliegue.

## BOD-QA-02 — correcciones finales · 10/12/2026

**IMPLEMENTADO / EN VALIDACIÓN manual**, no desplegado. Ambos Git inicialmente limpios; BOD-SCAN-01 existente preservado.

- QA-001: HTML móvil legacy divergente sustituido en inicialización por copia del sidebar autorizado; sin Mantenimiento, IDs/collapse propios y enlaces coherentes. Solo `assets/inject-sidebar.js`, no se retiran rutas ni permisos internos. [Navegación](frontend/NAVEGACION.md).
- QA-002/003: PDF anterior de 7 puntos/columnas fijas corregido en backend con PDFBox; Excel XML sustituido por OOXML real/POI. Frontend `assets/analitica-ui.js`, `reportes/reportes.js` ajustan etiqueta/Accept/extensión `.xlsx`; mismos datos/totales/filtros/endpoints. [Contrato y checklist](modules/reportes/INTEGRACION_API.md).
- QA-004: filtro Todos inicial/Activos/Inactivos, badges reales/reactivación en `seguridad/empleados.{html,js}`; `seguridad/usuarios.js` conserva selección solo activa explícita. Backend añade estado al DTO/filtro y PATCH de activación con permiso/lock/jerarquía existentes. Baja lógica, protección de privilegiados, sesión y auditoría conservadas. [Seguridad](modules/seguridad/README.md).
- Evidencia: sintaxis de cinco ES modules/diff; Chrome headless con fixtures HTTP para coherencia móvil/IDs/collapse y listado/filtros/baja visible/reactivación. Backend: 33 tests dirigidos correctos sin datasource (18 analítica/documentos, 7 empleados, 8 sesión), compilación y reapertura XLSX/PDF, renderizado y límites de texto PDF. No equivalen a datos productivos, Excel real ni aceptación visual.
- Pendiente humano: menús/roles/temas/móvil; nueve reportes en Excel/lector PDF, filtros/todas las filas/totales/columnas extensas; empleados y permisos/acceso inactivo/último privilegiado/auditoría real. No requiere SQL nuevo; sin migraciones, datos eliminados, servicios de aplicación, commit/push/despliegue.

## BOD-SCAN-01 — cámara en Ventas · 10/12/2026

**IMPLEMENTADO / EN VALIDACIÓN manual**, no desplegado. Botón de cámara junto al buscador, vista de escaneo dentro del modal existente (sin superposición ni pérdida de datos), video/guía/cancelación/selector de cámaras. ZXing 0.21.3 local con licencia Apache-2.0; sin CDN del lector ni envío de imágenes/video.

- Misma búsqueda exacta, cola y `agregarProducto()` del lector por teclado; texto detectado sin conversión/trim, ceros iniciales conservados y un resultado por sesión. Búsqueda manual, presentaciones y flujos financieros intactos.
- Cámara solo tras activar; cierre/cancelación/cambio de cámara/navegación/logout liberan tracks, con invalidación de callbacks y tratamiento de permisos tardíos. Mensajes para permisos, ausencia y cámara ocupada; código no registrado usa aviso existente.
- Archivos: `ventas/{lector-camara.js,operaciones.js,ventas.css}`, `assets/vendor/zxing-0.21.3/{index.min.js,LICENSE}`, manifiesto `scripts/serve-public.js` y documentación de Ventas/estado.
- Verificado: sintaxis de JS propios/vendor, carga UMD real en VM, recursos del manifiesto y comprobaciones dirigidas con DOM/cámara dobles (duplicados, ceros, cambios, cierre, inicio/permiso/reproducción pendientes, navegación/logout y errores). Cotejo estático del camino exacto/cola/agregado y diff. Sin navegador, cámara/HTTP/productos reales, servicios ni pruebas masivas.
- Pendiente del usuario: checklist [BOD-SCAN-01](modules/ventas/INTEGRACION_VENTAS_CREDITOS.md#bod-scan-01--lector-local-mediante-cámara--10122026). Reiniciar estáticos para publicar recursos; HTTPS o localhost obligatorio para cámara. Ambos Git inicialmente limpios; backend/SQL/módulos ajenos sin cambios, sin commit/push/despliegue.

## BOD-FINAL-01 — acabado visual de entrega 1.0 · 05/12/2026

**IMPLEMENTADO / EN VALIDACIÓN visual humana**, no CERRADO ni desplegado. Paleta comercial aprobada en esta solicitud, sidebar oscuro, controles/estados compartidos e indicadores/gráficos analíticos mejorados sin reorganizar pantallas. Evolución SVG, dona de métodos y barras con valores reales; datos desconocidos/ceros/negativos preservados. Resumen: [BOD_FINAL_01.md](BOD_FINAL_01.md).

- Solo frontend/presentación y documentación. Mismos endpoints, permisos, nueve reportes, filtros, exportaciones y actualización manual. Controladores operativos, backend, SQL, motor y reglas intactos.
- Sintaxis de tres JS y whitespace comprobados; CSS revisado estáticamente. Sin pruebas automatizadas, navegador, build, servicios, SQL, commits/push/despliegue. Aceptación visual/móvil/temas y validaciones funcionales previas pendientes.
- Manuales y archivos de conversión preexistentes preservados; no se interfiere con su generación. La preparación visual no certifica versión publicada ni resuelve la incidencia «A cuenta».

## BOD-DOC-01 — manuales oficiales · 05/12/2026

**IMPLEMENTADO documentalmente / EN VALIDACIÓN humana.** Elaborado [Manual de usuario](manuales/MANUAL_USUARIO.md), con 17 capítulos desarrollados, procedimientos de todos los módulos y nueve reportes, requisitos/resultados/advertencias y 50 figuras pendientes numeradas, sin imágenes simuladas. Manual de programador en el backend: 25 capítulos y cuatro diagramas Mermaid.

- Documentación existente priorizada y cotejo estático selectivo de pantallas/rótulos/contratos. Ambos Git inicialmente limpios; solo documentación modificada. Sin pruebas, compilación, instalaciones, servicios, SQL, producción, commits/push/despliegue.
- Se separan implementación, confirmaciones del usuario, aprobación y despliegue; Seguridad y analítica siguen EN VALIDACIÓN, motor desactivado e incidencia «A cuenta» conservados. No se atribuye verificación bancaria a Yape ni validez SUNAT a comprobantes.
- Pendientes: completar datos académicos y operativos, identificar versiones, obtener las 50 figuras autorizadas y revisión/aprobación humana. No se confirma aplicación de migraciones por la documentación; discrepancia CAJA-03 señalada en manual técnico. Índice actualizado.

## BOD-DASH-REP-01 — Inicio y Reportes · 05/12/2026

**EN VALIDACIÓN MANUAL** (estado EN VALIDACIÓN): conectado en código a fuentes reales, no desplegado ni certificado contra Railway. Cambios preexistentes SEG-01 conservados sin modificación funcional ni SQL.

- Inicio: ventas/cantidad/ticket/ganancia con origen, stock bajo/cero y deuda/vencidos, gráficos de siete días, caja/cajero, pendientes/reposición/proximidad de crédito y actividad desde operaciones comerciales. Bloques independientes con permisos/carga/error/vacío/hora propia, botón Actualizar y sin polling.
- Reportes: nueve apartados solicitados, presets/filtros Lima, búsqueda/opciones remotas/orden/paginación real y detalles paginados. Gráficos de barras accesibles y componentes actuales; identidad/estilos globales sin cambios. Eliminado MOCK_DATA y exportación ficticia del antiguo Reportes.
- Excel **XML 2003 (.xml, no XLSX)** y PDF multipágina, todo el filtro aplicado con indicadores/metadatos. >50 000 filas falla sin parcial; PDF WinAnsi limita caracteres y ofrece XML Unicode. Costos desconocidos/estimados y estado actual vs histórico se declaran.
- Archivos: `inicio/inicio.js`, `reportes/reportes.js`, nuevo `assets/analitica-ui.js`, rutas/enlaces de Reportes y manifiesto. No se modifican operaciones, Seguridad, vencimientos de productos ni PWA; V2 desactivado.
- **15 comprobaciones backend dirigidas correctas**, sin datasource/SQL; compilación incluida. Sintaxis/imports/manifiesto y whitespace revisados; no UI automatizada, navegador/HTTP/PostgreSQL reales, servicios, commits/push/despliegue.
- **Sin migración nueva**; analítica no depende de tablas/triggers nuevos de Seguridad. El arranque del árbol que conserva SEG previo puede seguir condicionado por sus prerrequisitos: no se modifican ni se dan por aplicados.
- Contrato y checklist: [Reportes](modules/reportes/INTEGRACION_API.md) y contrato backend enlazado allí. Pendientes del usuario: confirmar entorno/versiones/permisos autorizados, validación financiera y exportaciones reales, temas/móvil/teclado/scroll y despliegue autorizado. La implementación no certifica las consultas PostgreSQL ni cierra otros pendientes.

## BOD-SEG-01 — Seguridad · 05/12/2026

**EN VALIDACIÓN MANUAL** (estado EN VALIDACIÓN): cinco apartados implementados coordinadamente, no CERRADO ni desplegado. Prevalece sobre «BOD-SEG-01 no iniciada» inferior. Ambos Git inicialmente limpios.

- `seguridad/empleados.js`: eliminadas referencias inexistentes y opciones con IDs inventados; API/catálogos reales (también Distrito), consulta DNI Factiliza/manual, formulario existente compacto por identificación/laboral/adicional contraído y scroll común. Fecha de ingreso opcional nueva, requiere SQL backend.
- `seguridad/usuarios.js`: corregido Page de Empleados tratado como array; búsqueda remota DNI/nombre, roles dinámicos/asignables, tipo conservado por FK obligatoria, credenciales limpias/off/new-password, reset explícito, activación y listado real de inactivos. Asociación única y protección de identidad son autoridad del servidor.
- `seguridad/roles.js`: GET fresco; formulario de tres campos conservado. Backend protege jerarquía, duplicados, críticos/utilizados y no asigna permisos a roles nuevos.
- `seguridad/permisos.js`: selector de un rol, agrupación por funcionalidad vigente, Todos/intermedio y especiales sin inventar claves ni borrar históricos. Guarda solo diferencias; roles nuevos se refrescan al volver al foco si no hay cambios pendientes. SEG-04 privilegiado conservado.
- `seguridad/auditoria.js`: corregidos Page como array y `replaceChildren([tr])`; ahora siete columnas, filtros/búsqueda/páginas reales de 20, carga/error/vacío, sin depender del permiso de administrar usuarios. Backend consulta fuentes existentes y conserva inactivos; cobertura futura de actividad condicionada a migración de triggers, no hay backfill.
- **35 pruebas críticas backend correctas con dobles**, compilación incluida, sintaxis de los cinco JS/whitespace correctos. Sin pruebas UI automatizadas, navegador/API/PostgreSQL/Factiliza real, SQL, servicios, commits/push/despliegue. No se modifican estilos globales, manifiesto, identidad ni reglas comerciales; V2 desactivado.
- **Bloqueos:** nuevo SQL backend `V20261205_01__seguridad_consolidacion_REVISION.sql` preparado/no ejecutado y dependencias efectivas por confirmar. Borrador SEG-04 06 corregido por duplicación/truncamiento/autoaprobación: cotejar instalación, no reejecutar si existe. Nombramiento inicial nunca automático. Cambiar permisos/roles/contraseña/estado invalida sesión en siguiente solicitud (401); requiere login nuevo y no basta vaciar caché.
- Pendientes del usuario: revisión/autorización SQL con respaldo/entorno, despliegue independiente autorizado, login nuevo y aceptación manual funcional/visual/móvil/temas según [checklist de Seguridad](modules/seguridad/README.md#bod-seg-01--consolidación--05122026). Se conservan la incidencia «A cuenta» y demás pendientes previos fuera de alcance.

## Continuidad vigente tras COR-03 — cierre para `/clear` · 05/12/2026

Prevalece sobre pendientes/próximas tareas históricos inferiores. Confirmaciones del usuario, no pruebas nuevas del agente ni aprobación financiera exhaustiva:

- Inventario y presentaciones **operativos**; Compras y Proveedores **aprobados**.
- Escáner mediante celular **operativo** y búsqueda por código interno/fabricante **corregida** (COR-02). Conservar invalidación inmediata de selección/resultados, captura antes de encolar, protección de búsquedas nuevas, consolidación y `agregarProducto()` compartida.
- QR Yape **operativo**, corrección visual COR-03 **realizada**: 320 px centrado/adaptable y checkbox Bootstrap centrado/desmarcado inicialmente. URL dinámica, variable `confirmado` y bloqueo sin confirmación conservados; aceptación visual exhaustiva no confirmada.
- Ventas y registro de clientes **operativos**, autorización de créditos **funcional**, historial de deudas y movimientos de abonos **funcionales**, Caja **operativa**.
- **Pendiente:** opción «A cuenta» aparece intermitentemente, causa desconocida. No confundir autorización funcional con elegibilidad/venta a crédito validada en todos los casos. Siguen pendientes las validaciones financieras no confirmadas expresamente (límites/mora/saldos/sobrepago/apertura/stock/lotes/atomicidad/concurrencia/reintentos).
- **Control de vencimientos aplazado** por dependencias de Inventario/lotes, sin retirar validaciones existentes. **Reportes, Dashboard, identidad visual y PWA pendientes**; conservar UI-08 sin inferir aprobación integral ni comenzar rediseño.
- **Próxima: BOD-SEG-01 — Consolidación integral de Seguridad: Empleados, Usuarios, Roles, Permisos y Auditoría**, **PENDIENTE**, no iniciada. Usuario dará especificación completa después de `/clear`.
- Retomar con `AGENTS.md` → este resumen → `docs/README.md` → documentación necesaria de Seguridad. Conservar SEG-03/04 existentes, componentes/temas y contratos; no repetir auditorías ni empezar cambios sin especificación. `ventas/operaciones.js` compartido con Créditos: no alterar incidentalmente flujos financieros.
- Mantener HTTP central, sesión/CSRF/permisos y API key solo en proxy; cantidades enteras/Unidad, precios independientes, backend como autoridad, UUID/cola y flujo Cliente → Productos → Pago. V2 desactivado y `ddl-auto=validate` intactos.
- Migraciones y confirmaciones se centralizan en backend `docs/database/REGISTRO_MIGRACIONES.md`, sin duplicar listado. Operatividad confirmada no acredita aplicación de scripts individuales; COR-01/02/03 no requieren SQL. Versiones desplegadas exactas no verificadas.
- Ambos Git inicialmente limpios. Este cierre modifica solo documentación y conserva `AGENTS.md`; sin pruebas, sintaxis, compilación, servicios, SQL, commits/push/despliegue. Recuperar Git antes de editar tras `/clear`.

## BOD-COR-03 — presentación del pago Yape · 05/12/2026

- **IMPLEMENTADO / pendiente de validación manual.** QR dinámico centrado, ancho 320 px y proporción/adaptabilidad mediante Bootstrap `img-fluid`, con separación del control.
- Confirmación como checkbox Bootstrap convencional y conjunto centrado, etiqueta explícita y desmarcado inicial. Variable `confirmado` y bloqueo existente de venta Yape sin confirmación conservados; sin cambios backend/configuración/reglas.
- Usuario confirma QR registrado y visible; no se realizaron pruebas, compilaciones ni comprobaciones automatizadas, commits/push/despliegue.

## BOD-COR-02 — búsqueda y escaneo en Ventas · 05/12/2026

- **IMPLEMENTADO / pendiente de validación manual.** Cambiar texto invalida inmediatamente selección, indicador, botón y resultados anteriores; el buscador compartido de clientes conserva su contrato.
- Agregado manual captura selección antes de encolar; limpieza/foco tras éxito protegidos por revisión para no borrar búsquedas/lecturas nuevas. Enter mantiene consulta exacta y agregado automático por `agregarProducto()`, con estado visual sincronizado. Cola, presentaciones, consolidación, stock y flujo financiero conservados.
- Backend acepta códigos internos y de fabricante exactos, trim sin alterar guiones/ceros y rechazo de ambigüedad. Sin pruebas de ningún tipo, sintaxis, compilación, servidores, SQL, commits/push/despliegue. Sin bloqueos encontrados; usuario realizará la validación.

## Continuidad al cierre de sesión · 05/12/2026

Leer `AGENTS.md` → este resumen → [integración y aceptación](modules/ventas/INTEGRACION_VENTAS_CREDITOS.md); Compras en [implementación](modules/compras/IMPLEMENTACION.md). Las secciones inferiores son antecedentes, no órdenes para repetir diagnósticos, pruebas o SQL.

- **Actual: BOD-COR-01, IMPLEMENTADO / EN VALIDACIÓN**, no CERRADO. Correcciones terminadas en código; no hay una nueva intervención en curso. VEN-CRE-01 y su SQL en Railway fueron confirmados por el usuario, no verificados independientemente por el agente. Despliegue/aceptación de COR-01 aún no confirmados.
- **Incidencias implementadas, pendientes de aceptación manual:**
  - COM-F01: solo asociados activos, selección bloqueada sin proveedor y confirmación de cambio.
  - VEN-F04/F11 (**prioridad crítica**): identificación/alta por DNI, espera del registro, ID conservado y cotejado por backend; no general silencioso ante identidad incompleta ni reasignación de históricos.
  - VEN-F05/06/07/10: punto de venta con presentación por línea, ±/cantidad entera, escaneo Enter en buscador, consolidación y stock acumulado.
  - VEN-F08: A cuenta únicamente elegible por servidor; conservar efectivo/vuelto y Yape con QR propio/confirmación.
  - VEN-F01/02/03/09/12: identidad compartida/sidebar, encabezado/filtros, etapas visibles y documento interno con PDF/impresión.
- **Conservar lo aprobado:** búsqueda manual, cantidades/subtotales/total, cobro/vuelto, confirmación en efectivo y emisión/listado ya observados por el usuario en VEN-CRE-01. No reconstruirlos ni ampliar otros módulos. Reglas técnicas/financieras y migraciones son autoridad del backend; cantidades enteras/Unidad, conversiones, sesión/CSRF, atomicidad/idempotencia, V2 desactivado y `ddl-auto=validate` permanecen.
- **Archivos clave:** `compras/compras.js`, `ventas/{operaciones.js,comprobante.js,ventas.css,ventas.html}` y `scripts/serve-public.js` (incluye los recursos nuevos). `operaciones.js` se comparte con Créditos: mantener aisladas las correcciones de Ventas. Reutilizar `assets/componentes-ui.js`, `operacion-financiera.js` y el sidebar/estilos globales, sin identidad visual alternativa.
- **Evidencia existente:** 13 casos focalizados backend y compilación/sintaxis correctos, descritos abajo; ninguna prueba de interfaz ni de lector/PDF real. Este cierre no ejecuta pruebas/servicios/SQL.
- **SQL:** sin migración de COR-01. Consultar en el repositorio backend `docs/database/REGISTRO_MIGRACIONES.md`: distingue aplicación confirmada por usuario de aplicación no confirmada. No inferir ejecución de INV-09/DB-01 u otras expansiones, ni reejecutar VEN-CRE-01 o limpiezas para continuar.
- **Git:** ambos árboles limpios al comenzar este cierre; solo se actualiza documentación. No se verificaron hashes/remoto ni se realizaron commits/push/despliegues; el usuario los gestionará. Recuperar instrucciones y estado antes de tocar código tras `/clean`.
- **Próxima tarea:** confirmar versión de COR-01 desplegada por el usuario y validar manualmente primero VEN-F11 (DNI/ID, venta, comprobante, historial/contador), después COM-F01, escáner/repetidos/cantidades, crédito y PDF/impresión/temas/móvil. Registrar resultados sobre estos documentos; corregir solo fallos reproducidos antes de ampliar.
- **Bloqueos:** no hay bloqueo técnico de implementación identificado; quedan aceptación y despliegue de COR-01 y disponibilidad real de configuración/permisos/QR no comprobadas. No declarar cerrada la intervención por superar comprobaciones locales.

## BOD-COR-01 — corrección funcional y visual Compras/Ventas · 05/12/2026

- **IMPLEMENTADO / EN VALIDACIÓN**, Git inicial limpio. Usuario confirma VEN-CRE-01 desplegado y SQL aplicado, con aceptación manual parcial de búsqueda, cantidades, subtotales/total, efectivo/vuelto y emisión/listado. Se conserva el flujo; estas correcciones no están desplegadas.
- COM-F01: solo asociados activos del proveedor, controles bloqueados sin selección, mensaje de vacío y confirmación inline para retirar líneas al cambiarlo; backend valida asociación. Administración de asociaciones/recepción intactas.
- VEN-F01/02/03/09: encabezado con Nueva venta, filtro de fecha/método real, estilos/tokens/controles y mismo sidebar compartidos; tres etapas siempre visibles con estado y datos preservados. Sin identidad visual separada ni cambios de otros módulos.
- VEN-F04/11: DNI/nombre/Nuevo cliente, búsqueda local exacta antes de Factiliza, espera/validación del registro e ID confirmado; cliente conservado entre etapas y enviado con DNI para cotejo. Se corrige el camino de registro asíncrono + ID ausente → general silencioso; no se afirma una traza HTTP productiva no aportada ni se reasignan históricos.
- VEN-F05/06/07/10: producto base/cantidad 1, presentación dentro de línea, ±/cantidad entera/precio/subtotal/retirar; consolidación por producto/presentación y consumo acumulado de bases. Escaneo Enter solo en buscador, exacto, agregado automático/cola/aviso si falta; sin simular detección USB. Búsqueda manual conservada.
- VEN-F08/12: A cuenta solo con elegibilidad del servidor para el total, sin afectar efectivo/vuelto/Yape aprobados. Documento comercial interno con logo/cliente/DNI/snapshots, PDF descargable e impresión aislada compacta A5; sin usar precios actuales ni validez SUNAT.
- Sintaxis JS/imports/manifiesto y diff correctos; **13 pruebas backend focalizadas correctas** sin datasource, sin suite general ni pruebas UI automáticas. Sin SQL adicional, V2/Caja/CSRF/idempotencia intactos. Validación visual/funcional, escáner, PDF/impresión manuales pendientes; sin commits/push/despliegue. Detalle breve en documentación existente de Compras/Ventas.

## BOD-VEN-CRE-01 — Ventas y Créditos · 05/12/2026

- **IMPLEMENTADO / EN VALIDACIÓN**, Git inicial limpio. Ventas: Ventas del día/Clientes/Comprobantes; venta en tres etapas (general/DNI sin teléfono, productos/presentaciones, efectivo/Yape/a cuenta). Créditos: cuentas/autorizados/historial de abonos. Consultas SQL paginadas y filtros, historial/candidato desde cinco compras, autorización manual con límite/plazo/versiones y abonos parciales/totales en efectivo.
- `ventas/operaciones.js` compartido solo entre ambos módulos y manifiesto actualizado. Cliente HTTP/sesión/CSRF, helpers visuales y financieros, scroll de modal/temas y componentes existentes reutilizados; UUID/cuerpo congelado en reintentos, cierre bloqueado mientras resultado incierto y consulta de confirmación bajo lock antes de desbloquear un 409. Sin persistencia ficticia ni pasarelas. Permisos literales del backend; Mantenimiento retirado del sidebar, funcionalidades/archivos/rutas internos conservados.
- Backend implementa conversión de packs, precio final independiente, stock/lotes/movimientos/comprobante y deuda/abono atómicos. **54 pruebas dirigidas correctas sin datasource**, no validación PostgreSQL/HTTP. Sintaxis de módulos/cliente financiero/rutas/manifiesto y `git diff --check` correctos; sin pruebas UI automatizadas.
- SQL backend `docs/database/BOD_VEN_CRE_01_ventas_creditos.sql` preparado/no ejecutado, requiere revisión y aplicación autorizadas tras dependencias vigentes e INV-09. **QR propio pendiente de aportar/configurar**: Yape no se simula y queda bloqueado. Aceptación manual desktop/móvil/temas y despliegue coordinado pendientes. Contrato/checklist en `docs/modules/ventas/INTEGRACION_VENTAS_CREDITOS.md`. Sin activación V2, commits/push/despliegue ni cambios de credenciales/Factiliza/Cloudinary.

## BOD-INV-09 — Unidad física fija · 05/12/2026

- **IMPLEMENTADO / EN VALIDACIÓN**, Git inicial limpio. Inventario retira selector de unidad en registro/edición y muestra Unidad/factor 1/paso 1 fijo; cantidades/ajustes/contenido enteros. Clasificación restante, diseño, precios independientes y funcionalidades previas conservados; backend asigna Unidad, sin envío de selección.
- Compras: orden/recepción/repartos de lotes paso 1 y suma exacta; sin cambios a asociaciones ni flujo de recepción. Ventas: validación entero positivo sin `parseInt`/truncamiento, atributo `step=1`; contrato sigue por producto base, conversión de packs no disponible en ese contrato (pendiente preexistente).
- `node --check` correcto en `inventario/inventario.js`, `compras/compras.js`, `ventas/ventas.js`, y ambos `git diff --check` correctos. Backend: **82** pruebas dirigidas correctas sin datasource (detalle en su estado); SQL manual INV-09 preparado/no ejecutado y sin cambios JPA/tipos NUMERIC. No equivale a validación PostgreSQL/HTTP o visual.
- Requiere aprobación y ejecución manual de backend `docs/database/BOD_INV_09_unidad_base.sql`, que bloquea inconsistencias antes de regularizar, y despliegue coordinado autorizado. Conflictos reales/IDs desconocidos; aceptación manual pendiente. Sin motor V2, servicios, pruebas UI automáticas, commits/push/despliegue ni modificaciones Caja/Créditos/Seguridad/Cloudinary/Factiliza.

## BOD-COM-02 — RUC, scroll, asociaciones y unidad base · 05/12/2026

- **IMPLEMENTADO / EN VALIDACIÓN**, Git inicial limpio. Proveedor solo RUC: dos grupos compactos fiscal/contacto, Consultar RUC explícito/manual ante fallo, razón fiscal/dirección reales, sin campos personales/compañía/dirección de contacto/observaciones/segundo nombre. Listado/detalle/búsqueda/DTO alineados; registros y columnas históricos no eliminados.
- Scroll corregido en constructor común de todos los modales de Compras: el form es `.modal-content.ui-modal-desplazable`, cabecera/body/pie hijos directos. Cuerpo independiente con barra nativa, alto viewport y header/footer accesibles, fondo/foco Bootstrap. Causa anterior: form intermedio rompía el flex del `modal-dialog-scrollable`. Estándar opt-in documentado en ESTANDARES_UI/COMPONENTES_UI, sin refactorizar Inventario ni otros módulos.
- Asociaciones: carga solo existentes, resultados al buscar nombre/códigos y Solo asociados, Agregar a la derecha, lista inferior/contador/Retirar; estado independiente de búsquedas/páginas, sin duplicados ni checkboxes. Backend separa asociación comercial de validación de cantidades (causa del 409); productos incompletos asociables pero no aptos automáticamente para recibir.
- Inventario: Categoría/Subcategoría/Marca/Unidad base en Clasificación al registrar/editar, unidad actual precargada, catálogo SQL real y pasos/abreviaturas, cantidades con unidad. Asignación explícita solo cuando sea segura; saldos/historia/base ambigua/factor inválido requieren revisión, sin cambios automáticos a stock/precio/costo.
- Compatibilidad estática de esquema existente/DTO/JPA/API/frontend y sintaxis de ambos JS/diff correctos. **38 pruebas dirigidas backend correctas**, sin DB/SQL/HTTP real; metadatos conservan BOOLEAN nativo COM-01 y NUMERIC(12,3). Sin migración nueva, build completo, servicios, commits/push/despliegue.
- Pendiente validación visual/manual escritorio/móvil/temas y flujo integrado tras despliegue coordinado autorizado. SELECT de diagnóstico en backend `docs/database/BOD_COM_02_diagnostico_unidad_base.sql`, preparado/no ejecutado; revisión humana de históricos con saldos/documentos antes de regularizar. Checklist en `docs/modules/compras/IMPLEMENTACION.md`. Sin cambios de Caja/Ventas/Créditos/Cloudinary, token Factiliza o motor V2.

## BOD-COM-01 — Compras y Proveedores · 04/12/2026

- **IMPLEMENTADO / EN VALIDACIÓN**, Git inicial limpio. Únicamente Órdenes de compra → Proveedores, sidebar/guard `com:` y manifiesto actualizados. Formularios agrupados, autocomplete remoto por nombres/códigos, imágenes/unidades/costos, recepción completa con lotes, cancelación y detalles informativos, proveedores/Factiliza manual/asociaciones por páginas.
- Precedente de Inventario y helpers globales reutilizados: skeleton real, botones/carga/confirmación/errores/toasts y rojo «Limpiar filtros». Dos listados con filtros combinables/orden/página SQL de 20, contadores del servidor y CSV completo. Tokens claro/oscuro existentes; CSS de composición propio, sin framework/paleta ni rediseño de Inventario.
- API central sesión/CSRF, versiones y UUID estables de alta/recepción. Comprobantes opcionales JPG/PNG/WebP con preview/sustitución/historial; lectura autorizada Blob desde backend, nunca URL pública permanente. Sin pagos/métodos/deudas/Caja; proveedor activo por defecto y verificación Factiliza invalidada al cambiar documento, registro manual si 502/fallo externo.
- Documentación solicitada en `docs/modules/compras/{README,INTERFAZ,IMPLEMENTACION}.md`, con checklist breve y decisión base/packs: compras suman bases; Ventas aún no consume versión/factor ni lotes/FEFO, no se implementó ni certificó aquí.
- Comprobado: sintaxis de `compras.js`, `rutas-protegidas.js`, `serve-public.js`, revisión de imports/recursos/diff. Backend: 41 pruebas críticas dirigidas correctas con dobles; no equivalen a navegador, DDL, PostgreSQL, API/Cloudinary/Factiliza reales. Aceptación visual/móvil/funcional pendiente.
- Activación: revisar/aplicar manualmente el único SQL nuevo del backend `docs/database/BOD_COM_01_compras_proveedores.sql` sobre dependencias existentes; backend, asignación explícita de claves `com:` en Seguridad, frontend, reiniciar estáticos y nueva sesión. Recepción requiere único principal activo. Sin SQL, servicios, commits, push o despliegue ejecutados.

## BOD-INV-08 — filtros, precio y precedente visual · 04/12/2026

- **IMPLEMENTADO / EN VALIDACIÓN**, Git inicial limpio. Botón rojo global `botonLimpiarFiltros` en las cinco vistas: restaura criterios/orden/página, cancela debounce/autocomplete, invalida respuestas antiguas y recarga inmediatamente.
- Precio independiente con IGV en alta/edición/listado de Presentaciones mediante versiones existentes; sin fórmula proporcional, sin imagen propia. Campo solo con permiso de precio, omitido conserva precio anterior; backend protege cambios y requiere SQL08 antes de desplegar ambos proyectos.
- Patrones actuales aprobados como referencia futura en `docs/frontend/ESTANDARES_UI.md`, `COMPONENTES_UI.md` y AGENTS; sin rediseño, CSS nuevo ni refactor masivo. Cloudinary/JPG/PNG/WebP validados manualmente **según usuario**, preservados.
- Comprobaciones: revisión estática de cambios/imports y sintaxis JS; sin navegador, compilación, pruebas automatizadas funcionales, SQL, servicios, commits/push/despliegue. Pendiente manual: limpiar desde página posterior y con debounce en curso en cada vista; filtros/orden por defecto, sin respuestas tardías; precio propio/0/edición/conservación sin permiso e identidad histórica, ambos temas/móvil.

## BOD-INV-07 — navegación y formulario simplificados · 04/12/2026

- Cinco submenús: Productos → Presentaciones → Categorías → Subcategorías → Marcas. Retirados de navegación Existencias/Lotes/Familias/Unidades; sin eliminar estructuras. Existencias/ajustes desde Productos. Sidebar, paneles y registro de acceso alineados sin cambiar permisos.
- Formulario por grupos, imagen/observaciones/clasificación/unidad/costo/precio IGV/stock inicial/mínimo/vencimiento/código fabricante; códigos internos automáticos, sin IDs/familias/máximo/estado/versiones visibles. Nuevos activos. Presentaciones simplificadas sin conversión entre productos.
- Autocompletados remotos con nombres, debounce/generación y subcategoría filtrada por categoría; búsqueda dinámica y páginas reales de 20. Contadores del servidor y estados administrativos/stock separados; marfil/carbón/carmín con colores semánticos y tokens oscuros.
- Cloudinary: archivo JPG/PNG, vista previa, carga por API autenticada, biblioteca remota y reemplazo; miniaturas/fallback. Code128-B local sin dependencia: visualizar/descargar SVG/imprimir; lector USB en código fabricante y cámara mediante BarcodeDetector en navegadores compatibles (no se simula soporte en Firefox/Safari).
- Backend admite inicial y ajuste global con costo/motivo, permisos e idempotencia; rechaza cantidades negativas/versiones obsoletas y saldos distribuidos no conciliados. SQL adicional `docs/database/BOD_INV_07_funcional.sql` del backend requerido/no ejecutado. INV-06 aplicado según usuario.
- JS y fixture de código/navegación/manifiesto correctos; pruebas backend dirigidas con dobles. Sin navegador, imagen Cloudinary real, lectura física, DDL o Railway verificados. El 500 original no tiene traza disponible; no se afirma causa exacta.
- Pendiente aplicar SQL y desplegar backend/frontend manualmente; confirmar estética/funcionalidad en Railway. Sin cambios a Seguridad/Caja/Créditos, motor activo, commits/push/despliegue.

## BOD-INV-06 — puesta en funcionamiento · 04/12/2026

- Conservadas seis vistas/UI-08; backend elimina corte obligatorio para alta sin stock, edición, precio y estado. Inicial/ajustes/almacén conciliado/disponible siguen condicionados al motor.
- Productos muestra precio final separado de precio comercial legado; costos autorizados se solicitan por defecto y señalan origen (último costo V2 o p_compra legacy). Indicadores/contadores/páginas de 20 siguen viniendo del servidor, no de filas locales.
- CON_STOCK/SIN_STOCK y orden físico operativos sobre stock global legacy. Metadatos históricos editables sin exigir unidad base regularizada; en Unidades se conserva paso desconocido sin inventarlo. Para altas crear/seleccionar unidad activa con paso explícito.
- Archivo funcional frontend: `inventario/inventario.js`; sin rediseño ni cambios en Seguridad u otros módulos. Sintaxis JS correcta. Backend comprobado con clases dirigidas, sin DB/API/navegador real; checklist funcional a cargo del usuario.
- SQL exacto en backend `docs/database/BOD_INV_06_catalogo_operativo.sql`: copiar entero al editor Railway y aplicar antes del backend actualizado; no ejecutado por el agente. Desplegar backend/frontend por separado, reiniciar estáticos, logout/login y probar altas/edición/baja sin saldo/filtros/catálogos/precios/costos.
- Sin commits, push, despliegue o motor activado. Precio V2 no cambia cálculo comercial legacy; FEFO/lotes operativos e inicial siguen pendientes.

## BOD-SEG-04 — implementación vigente · 04/12/2026

- **Continuación 18:52 -05:00:** revisados únicamente cambios Git, conservando implementación anterior. `seguridad/permisos.js` impide mutaciones simultáneas de privilegio y bloquea también los botones de revocación, sin cambiar el diseño ni conceder permisos.
- Backend endurecido: revalida actor/versión después del lock, serializa promoción con edición de cuentas, rechaza login inactivo y no expone `*` ordinario. Evidencia nueva: compilación y 17 pruebas dirigidas correctas con dobles; las 20 de la entrega anterior se conservan por separado. Sintaxis JS desde diff correcta. SQL/migración/despliegue/navegador/HTTP real siguen sin ejecutar.

- **IMPLEMENTADO / EN VALIDACIÓN local, no desplegado.** Git inicial limpio, HEAD `cff756a`; backend `7a4949b`.
- Resultado manual confirmado por usuario en Railway SEG-03 00/01/02: respaldo `bodega_pre_seg03_20261204_164707.dump`, 28 originales + 85 nuevos = 113 permisos, 0 requeridas faltantes, 12 Inventario activos y 85 concesiones nuevas a ADMINISTRADOR. Roles 1 ADMINISTRADOR, 2 CAJERO, 3 ALMACENERO. SEG-03-03/04 pendientes; no se presume validación funcional de Inventario.
- `seguridad/permisos.js` y `.html`: corregido selector Guardar/importación de sesión; CSRF existente, bloqueo de acciones, solo diferencias reales, recarga tras éxito y conservación de cambios tras error. Nuevas claves activas llegan automáticamente desde `/api/permisos/matriz`.
- Reconoce privilegio únicamente por respuesta backend `superadministrador=true` y `*`; conserva ocultamiento para no autorizados. Sección de gestión solo privilegiados: usuarios activos, concesión/revocación con contraseña del actor, sin persistirla ni mostrar controles a roles ordinarios. Backend impide autoelevación y reevalúa revocación en cada solicitud.
- Backend centraliza 109 claves y sincroniza faltantes al inicio, sin tocar asignaciones ni los otros cuatro permisos históricos. Migración `V20261204_06__seg_autorizacion_privilegiada_REVISION.sql` y bootstrap `docs/database/BOD_SEG_04_01_designar_primer_superadministrador.sql` preparados, **no ejecutados**. `ddl-auto=validate` intacto.
- Verificación anterior: sintaxis ES modules de `permisos.js` y `rutas-protegidas.js`; backend compilación y última ejecución de 20 pruebas dirigidas correctas (18 fue resultado intermedio), sin PostgreSQL/navegador/HTTP real. Validación visual/funcional y concurrencia/DDL desplegada pendientes.
- Activación posterior: revisar/aplicar migración 06, desplegar backend/frontend autorizados, designar primer privilegiado con logeo/acta explícitos, login nuevo y pruebas de concesión/revocación. No hay activación de Inventario, ampliación a CAJERO/ALMACENERO, commits, push ni despliegue.

## Coordinación vigente BOD-SEG-03 — 04/12/2026

- **Preparación SQL/documental, no aplicada.** Responsable confirma producción con permisos ID 1–28, sin prefijo `inv:`; explica ocultamiento por permisos literales, sin habilitar bypass para administrador.
- Inventarios cotejados: 36 claves frontend, 95 backend, unión 109. Catálogo completo/cruce exacto y concesiones en backend `docs/database/BOD_SEG_03_00_revision.sql` → `01_catalogo` → `02_administrador` → `03_roles` → `04_verificacion` (prefijo `BOD_SEG_03_`, misma carpeta/conexión). Backend Seguridad documenta IDs/actas/dependencias/orden.
- Admin completo actual y asignaciones explícitas RN-07 Almacenero/Cajero preparados; resto de políticas no documentadas permanece pendiente. No se conceden claves inventadas para capacidades futuras.
- Menú sigue ocultando módulos no autorizados. Superadministrador real requiere cambio posterior de capacidad privilegiada/verificación backend y revocación efectiva, no nombre de rol ni inserción de `*`. Tras aplicar concesiones autorizadas se necesita login nuevo.
- Actualizados inventario/entrada de Seguridad y este estado. Cotejo estático, sin Java/JS/HTML, SQL ejecutado, builds, servicios, commits, push o despliegue. Riesgo de guardias de usuarios/roles y fallo Guardar de Permisos no corregidos por catálogo.
- Pendiente: revisión humana del mapeo y política, validación SQL aislada autorizada y posterior eventual aplicación con respaldo; versión desplegada y concesiones efectivas no verificadas. Inventario conserva bloqueos SQL/motor independientes.

Actualización: **2026-12-04 · BOD-INV-04-F implementado en código, EN VALIDACIÓN integrada/manual**. Contrato V2 cotejado directamente con backend; operación real condicionada a SQL/permisos/corte. Sin activación ni despliegue.

## Punto de recuperación vigente — BOD-INV-04-F

- Implementada integración HTTP V2 en las seis vistas existentes, sin rediseño: productos (alta/edición/consulta/clasificación/precios/estado), categorías/subcategorías/familias, marcas, unidades y versiones/estado de presentaciones.
- Búsqueda/filtros/orden en servidor, páginas reales de 20, contadores del conjunto filtrado completo y CSV completo desde backend. Existencias/lotes en lectura V2, null y origen preservados; ajuste con motivo separado, solo almacén operativo configurado, sin edición de saldo.
- Fuente contractual: backend HEAD observado `0c68048`, `docs/modules/inventario/CONTRATO_API.md` secciones 19/20, cotejado con DTO/proyecciones/servicio pertinentes. El bloqueo por falta de acceso documental está resuelto; **no están resueltos los bloqueos operativos**.
- Permiso de lectura literal `inv:producto:ver`, acciones por permisos efectivos, costos opt-in con `inv:costo:ver`, exportación `inv:exportar`. Sin alias ni concesiones. Accesos Inventario en rutas/sidebar alineados; autenticación intacta.
- Modificados: `inventario/inventario.js`, `login/login.js` (Blob/headers/no-store), `assets/rutas-protegidas.js`, `assets/sidebar.html`; documentación existente de integración/plan/índice/estado. Sin Java, HTML/CSS, dependencias o manifiesto nuevos.
- Comprobaciones dirigidas Node/VM con DOM/API simulados: paginación/contadores/vacío/409, permisos, respuestas tardías, alta/PATCH/versiones, presentaciones, UUID/reintento, exportación y transporte CSRF/credenciales/Blob/no-store. Sintaxis/imports de los tres JS comprobados; sin rutas legacy ni sumideros HTML en Inventario. `git diff --check` sin observaciones. No equivalen a navegador, HTTP real o PostgreSQL.
- Backend INV-03-B/04-B sigue EN VALIDACIÓN, motor desactivado. Requiere expansiones revisadas 01/02/03 y corte 05 para escrituras de productos/ajustes; permisos/versión desplegada sin confirmar. No se ejecutaron migraciones, activaciones ni operaciones productivas.
- Pendientes conservados: PostgreSQL/HTTP/rollback/concurrencia, adquisición/fracciones/lotes/FEFO/tributación, multimedia/etiquetas/Kardex. Precios V2 no cambian cálculo legacy; presentaciones no completan conversiones comerciales. UI-08 sin rediseño ni nueva aceptación.
- Git previo a implementación: cambios documentales de BOD-WORKSPACE-01 y modificación preexistente de `AGENTS.md` frontend, preservados. Sin commits, push, despliegue, builds ni suite general.
- Siguiente paso: usuario valida checklist BOD-INV-04-F del [plan](modules/inventario/PLAN_IMPLEMENTACION.md); autorizar por separado entorno PostgreSQL aislado y revisión/ejecución de migraciones para validar capacidades operativas. No declarar Inventario cerrado por existir su interfaz conectada.

Los apartados siguientes conservan evidencia anterior; sus referencias a integración bloqueada/no iniciada, lecturas legacy o próxima tarea no prevalecen sobre este punto.

## Punto de recuperación vigente — cierre de sesión

### Coordinación BOD-WORKSPACE-01 — 04/12/2026

- Contexto recuperado únicamente desde `AGENTS.md` y este estado de ambas aplicaciones; creado `AGENTS.md` general del workspace para coordinación, sin unificar repositorios ni ejecución.
- Git comprobado: frontend en `master`, HEAD `ccfca55` (`docs: cierre de sesion frontend`), con modificación preexistente en `AGENTS.md`, conservada intacta. Backend en `master`, HEAD `0c68048`, árbol limpio antes de actualizar su estado. Remoto y despliegue no consultados.
- Actualización del bloqueo documental de INV-04-F: el estado backend identifica `docs/modules/inventario/CONTRATO_API.md`, secciones 19/20, dentro de `Bodega Tia matha Backend/bodeguita-backend-main/`. Ya no es necesario pedir al usuario trasladar el contrato; su lectura/cotejo y la implementación siguen pendientes.
- INV-03-F sigue implementado en presentación/lecturas legacy; INV-04-F no iniciado. Backend INV-03-B/04-B implementados, EN VALIDACIÓN, motor desactivado. SQL, permisos, validación PostgreSQL/HTTP y disponibilidad desplegada siguen pendientes o sin confirmar. UI-08 conserva implementación y aceptación humana pendiente.
- Siguiente paso propuesto, sujeto a aprobación: cotejar contrato efectivo y documentación de integración; delimitar conexión V2 sobre las seis vistas existentes, sin rediseño ni fallback de escritura legacy. Requerir entorno de prueba aislado autorizado antes de comprobar operaciones reales.
- Solo coordinación documental; sin código fuente, pruebas, builds, SQL, activación, commits, push ni despliegue. Este apartado actualiza las referencias históricas inferiores a contrato no localizado; no acredita disponibilidad operativa ni levanta los demás bloqueos.

Este apartado prevalece sobre los puntos de recuperación históricos inferiores. No repetir auditorías ni rediseños ni reconstruir las pestañas antiguas de Inventario.

### Estado de las intervenciones

| Intervención | Estado al cierre | Límite |
|---|---|---|
| BOD-UI-08 — Design System | **IMPLEMENTADO**, aceptación humana pendiente; no CERRADO | Contrato visual permanente en `docs/frontend/ESTANDARES_UI.md`; componentes y temas compartidos, carmín #B91C32, Inter, isotipo SVG y sidebar neutro. Comprobaciones técnicas históricas mínimas, sin navegador/API real para esta versión |
| BOD-INV-03-F — interfaces de Inventario | **IMPLEMENTADO** en presentación y lecturas heredadas; integración nueva **BLOQUEADA** | Seis vistas conservadas: Productos, Categorías, Marcas, Unidades y presentaciones, Existencias, Lotes y vencimientos. Usa UI-08, no paleta local ni persistencia simulada |
| BOD-INV-04-F — integración funcional | **BLOQUEADO**, sin implementación iniciada | Usuario solicita consumir BOD-INV-04-B, pero no entregó ruta/archivo del contrato. La búsqueda documental focalizada no encontró referencia a BOD-INV-04-B; `docs/modules/inventario/INTEGRACION_API.md` sigue documentando legado y contrato definitivo pendiente. No se inspeccionó backend ni se infiere que sus endpoints no existan |

### Funcionalidad conectada y límites reales

**Conectado en código no equivale a operación validada con backend real.** No se certificaron CRUD, transacciones ni despliegue.

- Inventario consulta únicamente `GET /api/productos`, `GET /api/categorias` y `GET /api/lotes`, esperando arrays, mediante cliente central y sesión existente. Productos/Existencias/Lotes requieren `INV_STOCK`; Categorías, `MAN_CATEGORIA`. Precio de venta visible con `MAN_PRODUCTO` o `*`; costos no expuestos sin matriz/DTO confirmados.
- Disponible: navegación por seis secciones, lectura al activar pestaña autorizada, búsqueda/filtros **locales de la lista recibida**, consulta de detalle de fila, actualización explícita fresca y estados de carga/error/vacío. Productos y Existencias comparten la fuente; 401/403 conservan tratamiento existente. No hay operaciones de escritura propias de Inventario.
- Productos: alta/edición son vistas previas con campos/Guardar deshabilitados. Activación/desactivación no conectadas; variantes, imágenes, códigos, relaciones completas y permisos definitivos pendientes.
- Categorías: listado legado y detalle; sin CRUD, jerarquía/subcategorías ni cambios de estado operativos. Marcas, unidades y presentaciones son interfaces preparadas, sin solicitudes ni guardado. Mantenimiento se conserva porque no hay reemplazos de gestión funcionales/validados; no duplicar escrituras ni retirarlo prematuramente.
- Existencias: solo stock reportado legado; `stock`/`stockActual` discrepantes se muestran desconocidos. No acredita stock físico ni disponible. Máximo, almacén, historial por producto y ajustes con motivo pendientes de contrato/motor. No hay edición directa del saldo.
- Lotes: consulta real heredada de producto, código, cantidad actual y vencimiento, con detalle de fila y filtros locales. Alertas de calendario a 7/30 días y vencidos se calculan sobre la lista recibida; no son indicadores globales de lotes activos ni de productos distintos. Ingreso, cantidad inicial, costos, actividad y corrección/baja pendientes. No usar desactivación legacy como baja de mercancía ni simular movimientos.
- Kardex fuera de navegación de Inventario; código conservado en `inventario/kardex.js`, sin carga automática. Integración en Reportes pendiente, no eliminar ni duplicar su implementación.

### Paginación, contadores y rendimiento

- Productos/Existencias/Lotes **no tienen paginación remota operativa de 20**. Las lecturas heredadas pueden descargar listas completas; no se simula paginación local. Filtros/ordenamiento de servidor, respuesta paginada, total real de resultados y exportación completa siguen sin contrato.
- Contador actual = coincidencias/registros recibidos, no total global certificado. Indicadores globales de Productos y actividad de Lotes pendientes; no inferirlos desde una página ni sumar unidades incompatibles.
- Ya implementado: carga por pestaña, deduplicación de fuente productos/existencias, caché central y conservación de filas previamente consultadas durante actualizaciones. Pendiente: sustituir descargas completas por páginas reales, invalidar/refrescar datos afectados después de las futuras escrituras y validar concurrencia/cambios de filtros en entorno autorizado. No atribuir estas mejoras al backend hasta integrarlas.

### Pendientes visuales y bloqueos separados

- UI-08 carece de aceptación visual humana integral: revisar Roles piloto, ambos temas, móvil/táctil, zoom 200 %, teclado/foco, modales, iconos, tablas largas, estados y navegación padre/iframe. Verificar también menú móvil entrando directamente a Inventario. No se declara regresión visual nueva comprobada ni consistencia responsive certificada.
- Contraste aritmético dirigido realizado históricamente; secundario oficial #78716C sobre crema/superficie necesitó tinta accesible #706963 en ayudas pequeñas. Revisar cascada/renderizado real, no repetir masivamente las pruebas históricas UI-07.
- Dashboard conserva cálculos/fuentes heredados sin certificación: indicador Caja no integrado y señalado; ranking corresponde a stock reportado, no ventas. Comparación Ventas/Compras de Reportes usa totales ya consultados, no una nueva fuente analítica.
- Siguen abiertos: Guardar/helper de sesión de Permisos; sincronización de permisos de Créditos; exportaciones heredadas de Reportes basadas en `MOCK_DATA` (no evidencia real) y navegación de subpestañas/Kardex INV-F-09. El Design System no resuelve esos problemas funcionales.

### Próxima acción exacta en el workspace general

1. Localizar con el responsable **el repositorio/revisión y contrato BOD-INV-04-B** sin asumir que están en esta raíz. Confirmar métodos/rutas, permisos, DTO de request/response, filtros/orden, paginación de 20/totales/indicadores/exportación, relaciones de catálogos y semántica de existencias/lotes; registrar origen y sincronización en `docs/modules/inventario/INTEGRACION_API.md`.
2. Confirmar migraciones/activaciones y endpoints realmente habilitados: ajustes, correcciones y bajas solo si están operativos/autorizados. No probar escrituras sensibles en datos reales ni recurrir al CRUD legacy para suplir el motor nuevo.
3. Reanudar BOD-INV-04-F directamente sobre las seis vistas existentes, sin auditoría/rediseño; conectar primero operaciones confirmadas y mantener claramente pendientes las demás. Si cambiar acceso/permisos u otro módulo resulta necesario, delimitarlo y solicitar autorización: la solicitud actual no autoriza alterar autenticación, arquitectura ni otros repositorios.
4. Validación manual: checklist funcional en `docs/modules/inventario/PLAN_IMPLEMENTACION.md` y visual único en `docs/frontend/PRUEBAS_VISUALES.md`; registrar resultados y aceptación por separado del despliegue.

### Git y alcance de este cierre

- `git status --short --branch` al iniciar el cierre: **árbol limpio**, rama `master...origin/master`, sin divergencia indicada respecto a referencias locales. No se consultó la red; no certifica remoto ni despliegue actual. No atribuir commits existentes al agente.
- Este cierre modifica únicamente `docs/ESTADO_PROYECTO.md`; conserva código, documentación histórica y cualquier cambio existente. `AGENTS.md` se mantiene: sus instrucciones de raíz, contratos, alcance, conservación y entrega ya cubren la continuación.
- **Sin nuevas funcionalidades, rediseño, pruebas, builds, reversiones, commits, push ni despliegues.** El estado histórico de pruebas de UI/Inventario se conserva, no se repitió en este cierre.

---

## Última intervención vigente — BOD-UI-08

- Identidad permanente Bodega Tía Martha y nuevo isotipo SVG local: login, sidebar, encabezado/menú móvil, favicon y cargas. Recurso escalable reutilizable para documentos/futura PWA; no se implementó PWA.
- Paleta oficial carmín única, neutros crema/blanco y oscuro, semánticos por tema; sidebar predominantemente neutral con selección suave. Inter y medidas 24/18/14/13/12, KPI28–32, botón40/compacto34/campo42/fila44/táctil44. Tokens centralizados sin nueva estructura/framework.
- Roles piloto visual; extensión mediante CSS compartido y favicon en vistas existentes. Caja solo compatibilidad, sin reconstrucción ni cambios a su JS. Inventario conserva seis secciones BOD-INV-03-F, ahora sin paleta local paralela.
- Skeletons estructurales de indicadores/tablas/gráfico/formulario/detalle; actualizaciones de tablas conservan filas previamente consultadas. Shell persistente, API, sesión, permisos y reglas intactos; sin retrasos artificiales.
- Inicio conserva fuentes/cálculos heredados: carga/error explícitos, ranking rotulado por stock y Caja marcada no integrada en vez de saldo ficticio. Reportes añade comparación visual de Ventas/Compras desde totales reales existentes, sin endpoints/datos nuevos.
- Archivos: tokens, fuentes, CSS/helpers/identidad compartidos, marca SVG y manifiesto; login/Roles, favicons de HTML, presentación Inicio/Reportes y CSS de Inventario. Contrato en `docs/frontend/ESTANDARES_UI.md`; decisiones/componentes y checklist existente actualizados.
- Bloqueos funcionales conservados: Permisos Guardar/helper; matrices Créditos; contrato backend Inventario; CSV heredados de Reportes basados en `MOCK_DATA` y navegación de Kardex. No se corrigen funcionalmente ni se certifican totales/operaciones en esta intervención visual.
- Validaciones mínimas: sintaxis/imports, recursos/IDs/manifiesto y diferencias; contraste aritmético dirigido (ajuste de tinta pequeña para crema). **Sin navegador, API real, auditoría general, suite masiva, build, commit, push ni despliegue.**
- **Siguiente acción:** checklist humano BOD-UI-08 en `docs/frontend/PRUEBAS_VISUALES.md`, empezando por Roles y ambos temas; registrar aprobación/observaciones. No repetir UI-07 ni reconstruir Inventario.

Los apartados siguientes conservan antecedentes; sus referencias a última intervención, métricas UI-07 o estado Git no representan esta entrega.

## Última intervención vigente — BOD-INV-03-F

**IMPLEMENTADO en interfaz y consultas heredadas; integración nueva BLOQUEADA por contrato. No CERRADO.**

- Seis secciones: Productos, Categorías, Marcas, Unidades y presentaciones, Existencias, Lotes y vencimientos. Rojo local claro/oscuro; no cambia paleta global.
- GET heredados productos/categorías/lotes por pestaña y permiso; búsqueda/filtros locales declarados, consulta de detalle, actualización fresca conservando datos y skeleton de tabla/indicadores. Productos/Existencias comparten lectura. Sin requests de Kardex al abrir Inventario.
- No hay API nueva ni escrituras: alta/edición, nuevos catálogos, ajustes, variantes/multimedia/códigos e historial preparados/no operativos. Costos no expuestos; precios requieren permiso heredado `MAN_PRODUCTO`. Stock legado no equivale a físico/disponible.
- Paginación remota de 20, exportación completa, indicadores globales y nuevos campos/permisos **pendientes de contrato**, con controles pendientes/deshabilitados; no persistencia ni registros simulados.
- Kardex retirado de navegación de Inventario; implementación preservada en `inventario/kardex.js` para Reportes. Mantenimiento conservado hasta reemplazos CRUD funcionales/validados. INV-F-07/09 de Reportes continúan abiertos.
- Archivos: `inventario/inventario.html`, `inventario.js`, nuevo `inventario.css` y `kardex.js`; sidebar, registro de paneles y manifiesto público; skeleton inicial compartido adaptado solo a Inventario; documentación existente actualizada. Se conserva la modificación documental preexistente de este archivo.
- Comprobaciones mínimas: sintaxis ES modules/imports y recursos locales/manifiesto. Sin navegador ni backend real, suite general, build, commit, push o despliegue.
- **Siguiente acción:** checklist manual BOD-INV-03-F en `docs/modules/inventario/PLAN_IMPLEMENTACION.md`, recibir contrato backend definitivo y conectar únicamente capacidades confirmadas. BOD-UI-07 sigue pendiente de aceptación humana; permisos/Créditos y demás bloqueos históricos no resueltos.

El punto de recuperación y apartados siguientes son **antecedentes anteriores a BOD-INV-03-F**; sus referencias a última intervención/árbol limpio/archivos pendientes no describen esta entrega.

## Punto de recuperación para /clean

- **Preparación actual exclusivamente documental:** sin nueva auditoría, modificación funcional, build o prueba general.
- **Git comprobado al iniciar esta preparación:** árbol limpio, sin diferencias; rama `master`. HEAD **`72a62a8cf004362b3baa5ccfda42489b2ebceec5`**, mensaje `versión 0.1`. Su diff incluye BOD-UI-07 y trabajo documental/Inventario previo: ya están versionados, no reconstruirlos ni volver a implementarlos.
- El commit se encontró existente; **no fue creado por el agente en esta preparación**. `git status --branch` muestra `master...origin/master` sin divergencia respecto a referencias locales; no se consultó la red y esto no certifica el estado actual del remoto.
- **Push y despliegue actuales: no verificados.** El agente no ejecutó commit, push ni despliegue. Las confirmaciones históricas de Railway no certifican esta revisión.
- Esta actualización deja únicamente `docs/ESTADO_PROYECTO.md` pendiente de commit documental. No hay nuevas instrucciones para AGENTS, entradas de índice ni decisiones aprobadas sin registrar; se conservan los documentos existentes.
- **Próxima intervención recomendada:** validación humana de BOD-UI-07 con el checklist único, registrar aceptación/observaciones y corregir solo regresiones visuales autorizadas. Los problemas funcionales de Permisos/Reportes requieren alcance y autorización propios.

## Última intervención

**BOD-UI-07 — Sistema visual integral: IMPLEMENTADO, no CERRADO.** Trabajo incluido en el commit observado arriba; push/despliegue no comprobados. La aceptación humana continúa pendiente.

- **Completadas en código las ocho etapas:** fundamentos → login → shell → componentes → piloto Roles → módulos operativos → Inicio/Reportes → responsive. Parcial únicamente la validación integral, no una etapa de rediseño por implementar.
- Compacta predeterminada (sidebar224/header52/control34/fila38/cuerpo14/padding16/gap12/título22/KPI26), táctil >=44, temas claro/oscuro y aliases `dark`/`oscuro`; sin selector, preferencias nuevas ni zoom global.
- Login 55/45 desde992, formulario400, controles48 y **SVG local original terminado**; `login.js`/`loginForm.js` intactos. Recursos nuevos incluidos en manifiesto.
- Seguridad (seis páginas), Mantenimiento, Compras, Ventas, Créditos, Inicio y Reportes adaptados. Caja solo compatibilidad; Inventario solo estilos/cabeceras, **sin arquitectura/contratos/traslados nuevos**.
- Archivos principales: `assets/themes.css`, `global.css`, `componentes-ui.css`, `style-modular.css`, `theme.js`, `sidebar.html`; cambios visuales mínimos en `inject-sidebar.js`, `marco-navegacion.js`, `proteccion-inicial.css`; HTML de vistas; `inicio.js` solo presentación del gráfico; login HTML/CSS/SVG y manifiesto.
- Verificado: **158 observaciones dirigidas en Chrome** con fixtures locales, 14 páginas administrativas/5 anchos/2 temas; galería/Roles, modal/foco, matriz visual, menú768 y login de baja altura. 20 pares computados >=4.5:1. Sin API real ni escrituras. Sintaxis de JS modificado comprobada.
- Integridad: 62 archivos públicos, 18 HTML, 211 recursos locales y 422 IDs conservados. Hash de 15 archivos de lógica idéntico al inicio UI-07, incluidas correcciones INV-F-01/02 y lógica financiera/seguridad. Cuatro HTML normalizados solo CRLF→LF para evitar diff de formato.
- Reanudación completada: checklist único, decisiones, índice y estado actualizados; 74 referencias documentales locales válidas y `git diff --check` sin observaciones. No se repitieron pruebas de navegador ni implementaciones ya terminadas.
- No se ejecutaron builds, suites generales, dependencias, backend, migraciones o producción. Ninguna certificación financiera/funcional se deduce de la validación visual.

### Recuperar después de /clean — siguiente acción exacta

1. Leer [PRUEBAS_VISUALES.md](frontend/PRUEBAS_VISUALES.md): resultados ya realizados y **único checklist manual pendiente**. No reauditar ni repetir la implementación/158 observaciones salvo que se modifique código o aparezca una regresión.
2. Responsable revisa visualmente datos/formularios reales en entorno autorizado, ambos temas, teclado, zoom real200 y táctil físico. Falta medir comparativamente meta≈80 % y aceptar arte/presentación. No quedan funcionalidades futuras de Inventario autorizadas aquí.
3. Si hay observaciones, corregir solo regresiones visuales delimitadas; no resolver bloqueos funcionales preexistentes sin autorización específica.
4. **Implementación ya versionada en `72a62a8`** junto con trabajo BOD-DOC/INV y el traslado documental. La advertencia anterior sobre archivos sin seguimiento describía la entrega previa, no el estado comprobado ahora. Solo queda esta actualización documental para revisión de commit; no autorizado a ejecutarlo.
5. Commit y despliegue requieren autorización posterior explícita; aceptación visual no equivale a despliegue.

Detalle de ejecución en [PLAN_MEJORA_VISUAL.md](frontend/PLAN_MEJORA_VISUAL.md#ejecución-bod-ui-07), valores definitivos en [ESTANDARES_UI.md](frontend/ESTANDARES_UI.md). Evidencia temporal y limitaciones guardadas en el checklist para no depender de esta sesión.

### Bloqueos reales separados de BOD-UI-07

- **Permisos independiente:** selector de Guardar incompatible y helper de sesión no importado en `seguridad/permisos.js`; no se cambió esa lógica ni se validó escritura de asignaciones.
- **Reportes:** CSV ficticio INV-F-07 y subpestañas/Kardex INV-F-09 siguen abiertos; no usar CSV como evidencia real.
- **Backend Inventario/permisos de Créditos:** siguen su intervención/contrato. No afirmar que el sistema visual resuelve esos bloqueos.
- No se detectaron regresiones visuales nuevas en las comprobaciones dirigidas; ausencia de regresiones en todas las operaciones aún no certificada.

## Antecedente de planificación visual

**BOD-UI-06 — Plan maestro de mejora visual: DIAGNOSTICADO.** Propuestas técnicas pendientes de aprobación humana; despliegue no realizado.

- [Plan maestro](frontend/PLAN_MEJORA_VISUAL.md): diagnóstico visual focalizado, matriz de componentes/módulos, UX y seis fases independientes.
- [Estándares](frontend/ESTANDARES_UI.md): medidas concretas normal/compacta, tokens/contraste, tipografía, responsive y meta espacial ≈80 %, sin zoom. [Componentes](frontend/COMPONENTES_UI.md): APIs conservadas y adopción propuesta.
- Reservas confirmadas en código: paletas/tokens duplicados, `dark` frente `oscuro`, ocultación móvil de columnas 8+, medidas de shell duplicadas y guía anterior incompleta respecto al marco persistente con iframe. Efecto renderizado/flujo real pendiente de navegador.
- BOD-UI-05 permanece como propuesta de login 55/45, sin implementación. Caja conserva sus avances aprobados. Inventario no se interviene ni redefine; depende del contrato backend y de sus reglas vigentes.
- Solo cambios en cinco documentos; sin HTML/CSS/JS/configuración, dependencias, autenticación, contratos o reglas; sin builds, suites generales, producción, commits, push ni despliegues. Cambios preexistentes conservados.
- Contraste de pares planos calculado aritméticamente; no certificación de accesibilidad ni revisión visual real. Verificación documental: 57 referencias locales sin destinos inexistentes y `git diff --check` sin observaciones. Aceptación humana pendiente.

## Antecedente de seguridad inmediato

**BOD-INV-02-F — Seguridad inmediata y preparación: IMPLEMENTADO en el alcance INV-F-01/02; validación manual pendiente.** No se declara CERRADO.

- `inventario/inventario.js`: datos y errores mediante nodos/texto seguro; conserva consultas, skeleton y comportamiento actual.
- `mantenimiento/mantenimiento.js`: categorías con desactivación deshabilitada, controles/error seguros y exclusión del dispatcher de escrituras. Despacho por recurso/permiso explícitos sin fallback a productos.
- [Reglas aprobadas](modules/inventario/REGLAS_NEGOCIO.md), [interfaz destino](modules/inventario/INTERFAZ.md), [integración pendiente](modules/inventario/INTEGRACION_API.md) y [plan/checklist](modules/inventario/PLAN_IMPLEMENTACION.md). Nueva interfaz solo documentada, no implementada.
- Gestión exclusiva futura de productos/categorías en Inventario y Kardex en Reportes: no retirar accesos hasta sustitución operativa validada. Páginas de 20 y exportación de todos los filtrados requieren contrato. Cloudinary firmado aprobado como destino, sin integración aún; no mayorista, fotos ni lector remoto/QR.
- Pendiente contrato definitivo backend: DTO/permisos, variantes/catálogos, filtros/páginas/totales, stock físico/disponible/ajustes/historial, exportación completa y autorización multimedia. No se inventaron contratos.
- Sin cambios a HTML/CSS, cliente central, configuración, exportación compartida, Caja, Compras, Ventas o Reportes. Sin dependencias nuevas, builds, suites generales, producción, commits, push o despliegues. Cambios documentales preexistentes conservados.
- Verificaciones: sintaxis de ambos ES modules, cuatro imports relativos, renderizado/despacho con DOM/API simulados, 48 referencias locales y revisión de diferencias. Detalle y límites en el plan; sin navegador ni backend real.
- **Despliegue:** no realizado. Validación humana/backend real no realizada.

## Antecedente diagnóstico

**BOD-INV-01-F — Auditoría funcional y técnica de Inventario: DIAGNOSTICADO.**

- [Auditoría y hallazgos INV-F-01 a 22](modules/inventario/AUDITORIA.md), [inventario funcional/componentes](modules/inventario/INVENTARIO_COMPONENTES.md) e [integración observada](modules/inventario/INTEGRACION_API.md).
- Inventario tiene lecturas de Stock/Lotes/Kardex, skeleton y protección compartidos; acciones de ingreso/edición/detalle/filtro sin implementación conectada. No hay paginación ni escritura directa de existencias/lotes/saldos/precios desde Inventario.
- Riesgos prioritarios: concatenación de datos API en HTML; desactivar categoría en Mantenimiento construye DELETE de productos; exportación Inventario de Reportes usa datos ficticios. Efectos backend/explotación no comprobados; no ejecutar acciones sensibles en datos reales.
- Orientaciones recibidas: 20 registros por página, Kardex en Reportes conservando datos/lógica, categorías en Inventario, precios visibles y reutilización compacta. **No aplicadas**; políticas de stock/reservas/costos/lotes/presentaciones/códigos pendientes.
- Auditoría backend y contraste PostgreSQL en curso según responsable; contratos no cotejados aquí. Ninguna corrección autorizada o implementada.
- Inspección estática, sin navegador, solicitudes HTTP, builds, pruebas automatizadas, instalaciones, commits, push o despliegues. Solo se crean tres documentos del módulo y se actualizan estado/índice; se preservan cambios previos.
- **Despliegue:** no realizado; intervención diagnóstica exclusivamente.

## Antecedente documental inmediato

**BOD-DOC-01-F — Consolidación documental: IMPLEMENTADO.** Pendiente aceptación documental humana; no se declara CERRADO.

- Instrucciones permanentes, índice, contexto, arquitectura, planificación y decisiones consolidados.
- Guías compartidas creadas reutilizando informes; inventario de permisos trasladado a `docs/modules/seguridad/`.
- Caja y documentación histórica conservadas. No se generaron contratos ni expedientes completos de módulos no revisados.
- Verificación documental: 63 referencias Markdown locales sin destinos inexistentes; `git diff --check` sin observaciones; estado Git limitado a `AGENTS.md` y `docs/`. El árbol estaba limpio al comenzar. Sin cambios funcionales/configuraciones, instalaciones, builds, pruebas automatizadas, acceso a producción, commits, push ni despliegues. No se probó en navegador por ser una intervención exclusivamente documental.
- **Despliegue de esta intervención:** no realizado; no autorizado.

## Intervenciones recuperadas

Estados normalizados a partir de evidencia disponible, no cierres retroactivos.

| ID / alcance | Estado recuperado | Evidencia / límite |
|---|---|---|
| BOD-UI-001 — componentes compartidos | IMPLEMENTADO | Guía UI; 27 comprobaciones históricas con entorno simulado, sin aceptación humana integral registrada |
| BOD-SEG-001 — barrera de sesión y navegación | IMPLEMENTADO | Informe compartido; 20 grupos históricos, integración real pendiente |
| BOD-CAJA-02 — flujo Caja e integración comercial | IMPLEMENTADO | Informe Caja; 20 grupos históricos con API simulada, no certificación de transacciones reales |
| BOD-CAJA-01 / BOD-CAJA-03 — antecedentes backend | IMPLEMENTADO (según usuario) | Migraciones reportadas como aplicadas; no inspeccionadas en esta intervención |
| BOD-UI-03 — ciclo de carga de Caja y GET compartidos | IMPLEMENTADO (según estado anterior) | Carga por pestaña, protección de respuestas antiguas, separación global/local y deduplicación; sin informe independiente disponible |
| BOD-CAJA-04 — exportación y cajas físicas | IMPLEMENTADO | Informe específico; revisión manual detallada de ampliación no acreditada |
| BOD-PER-02 — inventario frontend de permisos | DIAGNOSTICADO | Discrepancia Créditos; fuentes backend citadas no disponibles aquí |
| BOD-INV-01-F — auditoría frontend Inventario | DIAGNOSTICADO | 22 hallazgos estáticos; sin implementación ni validación real |
| BOD-INV-02-F — seguridad y preparación | IMPLEMENTADO (solo INV-F-01/02) | Contrato/nueva interfaz pendientes; aceptación manual pendiente |
| BOD-UI-05 — propuesta visual del login | DIAGNOSTICADO (antecedente) | Propuesta después aprobada e implementada mediante BOD-UI-07 |
| BOD-UI-06 — plan maestro visual | DIAGNOSTICADO (antecedente) | Decisiones principales después aprobadas e implementadas mediante BOD-UI-07 |
| BOD-UI-07 — sistema visual integral | IMPLEMENTADO | Ocho etapas de código completadas; checklist humano pendiente, no CERRADO |

**Caja fue aprobada funcional y visualmente por el responsable en una intervención anterior**, según la instrucción actual. No equivale a certificación exhaustiva. No se conoce qué versión/operaciones de BOD-CAJA-04 cubrió esa aprobación; por ello no se eliminan sus pendientes específicos.

## Confirmaciones históricas del usuario sobre Railway

Del estado de 2026-11-28: migraciones BOD-CAJA-01/BOD-CAJA-03 aplicadas, ocho permisos asignados al administrador, 403 de GET `/api/cajas` resuelto, cierre de un turno conseguido y nueva función de saldo PostgreSQL verificada.

Son confirmaciones del usuario, no comprobaciones actuales del agente. **Versión y despliegue actual del frontend: no confirmados.**

## Bloqueos y pendientes

- **Permisos/Créditos:** frontend usa `CRE_REGISTRAR`/`CRE_COBRAR`; el inventario atribuye al backend `cuenta-cobrar:generar`, `cuenta-cobrar:ver`, `pago-cuenta:registrar`, `pago-cuenta:ver`. Falta contrastar matrices vigentes y sesión real en entorno autorizado. No se aprueba equivalencia ni migración unilateral.
- **Contrato disponible parcialmente:** fuentes de Caja consultadas históricamente, pero sin revisión/commit backend fijado; matrices de permisos externas ausentes. [Origen y sincronización](frontend/INTEGRACION_API.md#fuentes-contractuales).
- **Caja:** pendientes de permisos, modales, CSV/Excel, filtros/paginación, conflictos y refresco de administración se conservan en [su expediente](modules/caja/README.md). La indisponibilidad local del backend fue un antecedente de BOD-CAJA-02, no un diagnóstico actual.
- **Seguridad:** confirmar asociaciones de Reportes y `SEG_USUARIO`/`MAN_EMPLEADO`; integración real de cookies, logout, revocación, pestañas y navegadores según [informe](frontend/SEGURIDAD_Y_NAVEGACION.md#dependencias-y-pendientes).
- **Inventario:** validar manualmente INV-F-01/02 corregidas; recibir contrato y aprobar siguiente intervención. INV-F-03 a 22 permanecen pendientes, incluido CSV ficticio INV-F-07 (no usar como evidencia real). Reglas de interfaz BOD-INV-02-F aprobadas; políticas detalladas backend aún pendientes.
- Resto de módulos: existen interfaces, pero no se conoce una certificación integral. Las lecturas vecinas de BOD-INV-01-F no son auditorías completas.

## Siguiente tarea

Para el frente visual: ejecutar el checklist humano BOD-UI-07 y registrar aceptación/observaciones. Diseño aprobado e implementación realizada; no repetir UI06-F1 ni cambiar navegación/autenticación.

Para Inventario: validar las dos correcciones críticas según checklist, recibir contrato definitivo backend/PostgreSQL y delimitar siguiente fase del plan. No implementar la nueva interfaz, Cloudinary, escáneres, exportación completa ni migraciones de pantallas automáticamente.

Se conserva la prioridad general de **sincronización de permisos frontend/backend** (BOD-PER-02), antes de Créditos, y la aceptación documental pendiente de BOD-DOC-01-F. Este diagnóstico no modifica el [ROADMAP.md](ROADMAP.md) ni autoriza producción o cambios de autenticación.
