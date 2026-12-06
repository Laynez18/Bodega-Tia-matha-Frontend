# Integración con API

## BOD-DASH-REP-01 · 05/12/2026

`/api/reportes/analitica/{tipo}` centraliza nueve reportes con indicadores/gráficos/páginas coherentes; opciones/detalles/exportación y Dashboard independiente en la misma base. Contrato backend hermano `docs/modules/reportes/INTEGRACION_API.md`, cotejado en código en esta intervención, no verificado contra servidor real. [Integración y límites](../modules/reportes/INTEGRACION_API.md). HTTP central con GET fresco/no-store y respuesta Blob para Excel XML/PDF; sin claves públicas ni persistencia ficticia. Inventario mantiene stock global y permiso de costos/exportación, sin activar V2. No migración nueva ni dependencia analítica de Seguridad pendiente.

## BOD-SEG-01 — Seguridad · 05/12/2026

Contrato coordinado con backend hermano `docs/modules/seguridad/DIAGNOSTICO_PERMISOS.md`, sección BOD-SEG-01, y matriz actualizada en la misma fecha; no verificado en servidor real. Empleados y Auditoría consumen `Page.content`, catálogos reales/frescos y búsquedas/filtros remotos. Usuarios añade estado, activación/reset; Roles de catálogo añade `asignable` orientativo; detalles en [Seguridad](../modules/seguridad/README.md#bod-seg-01--consolidación--05122026). Matriz conserva contrato y limita cada escritura a un rol.

Backend ahora verifica huella de credenciales/roles/concesiones/estado por solicitud: un cambio produce 401/login nuevo en la siguiente petición. Refrescar caché no mantiene ni otorga privilegios. SEG-04, HTTP central, API key de proxy y CSRF conservados. SQL aditivo pendiente antes del backend nuevo; implementación no equivale a validación PostgreSQL/HTTP.

## BOD-INV-09 — cantidades en Inventario, Compras y Ventas

Unidad física fija, sin selector en productos; alta asignada en servidor y cambios ordinarios prohibidos. Cantidades enteras exactas y precios decimales. Compras conserva recepción y asociaciones; Ventas valida entero positivo sin truncar (`Number.isSafeInteger`), usando el mismo cliente HTTP/sesión/CSRF. No se cambian endpoints ni diseño.

Ventas sigue enviando `{idProducto,cantidad,precioUnitario}` por línea (cantidad base). Las presentaciones conservan factor entero positivo/precio independiente en Inventario, pero este contrato no permite seleccionar una versión de pack: su consumo/conversión en Ventas sigue pendiente, sin simulación ni ampliación en INV-09. Detalle funcional vigente en backend `docs/modules/inventario/REGLAS_NEGOCIO.md`, sección INV-09. SQL y validación manual pendientes.

Consolidación BOD-DOC-01-F. Fuentes: informes UI, Seguridad y Caja; consulta puntual de `login/login.js`, `assets/config.js`, proxy y Dockerfile para resolver contradicciones. No define un contrato backend nuevo.

## Cliente HTTP existente

- API central: `login/login.js` exporta `api(metodo, ruta, cuerpo, opciones)`, `login`, `yo`, `logout`, `puede` y helpers de CSRF/sesión. Reutilizarla; no crear clientes paralelos por módulo.
- `assets/config.js` resuelve rutas relativas `/api/**`; constantes antiguas o nombres de rutas en ese archivo no prueban que un endpoint siga vigente (por ejemplo, cierres diarios retirados del flujo de Caja).
- Se envía JSON cuando hay cuerpo; las solicitudes incluyen `credentials: "include"` y `cache: "no-store"`. La configuración de API/clave es del proxy, nunca pública; véase [ARQUITECTURA.md](../ARQUITECTURA.md).
- Los errores conservan `status`, `codigo`, `mensaje` y detalles `errores`/`errors` como `error.errores`; fallo de red se representa con `status: 0`. No inventar campos ausentes.

## Sesión, permisos y CSRF

Sesión por cookie, no JWT. `login` envía los campos existentes `logeo` y `clave`; `yo` consulta `/api/auth/me` y toma los datos CSRF. El encabezado por defecto es `X-CSRF-TOKEN`, ajustable mediante `csrfHeader` de la respuesta existente.

Un 403 identificado como fallo CSRF en una escritura provoca renovación mediante sesión forzada y **un solo reintento**. Un 403 de operación no equivale a expiración. No retirar estas validaciones.

`assets/sesion-compartida.js` centraliza `obtenerSesion()` y `limpiarSesionCache()`: sesión reutilizable durante 30 s, promesa compartida y validación forzada cuando corresponde. `/api/auth/me` no entra en la caché GET general.

`limpiarSesion()` limpia CSRF/caché y emite `sesion-limpiada`; los consumidores limpian su estado. Un 401 central, salvo credenciales inválidas del login, emite `sesion-expirada`: la barrera bloquea y redirige. No almacenar tokens, claves o información financiera en almacenamiento del navegador.

`assets/sesion.js` coordina confirmación de logout, inactividad de 15 minutos y cierre entre pestañas. Solo confirma invalidación remota tras respuesta del servidor; un fallo no demuestra que la cookie HttpOnly haya sido invalidada.

Los permisos de rutas y controles son filtros de interfaz, no autorización de negocio. Se comparan claves literales (incluido el comodín existente `*`); no presumir equivalencias `CRE_*`/claves con dos puntos. [Inventario y reservas](../modules/seguridad/INVENTARIO_PERMISOS_FRONTEND.md).

## Caché e invalidación

| Mecanismo | Comportamiento existente |
|---|---|
| GET general | Memoria por ruta, TTL 30 s; posible dato obsoleto |
| GET en curso | Deduplicación de solicitudes compartibles por URL normalizada y generaciones; cada consumidor recibe copia de datos |
| Opciones particulares | Señales, headers u otras opciones no comparten solicitud; escrituras nunca se deduplican como GET |
| `fresco: true` | Opción interna para omitir respuesta cacheada, no parámetro del contrato HTTP; puede compartir GET en curso |
| Mutación exitosa | `invalidarCache()` limpia entradas/pendientes e incrementa generación |
| Lectura anterior a mutación | No repuebla con datos antiguos; el cliente vuelve a leer en la generación actual |
| Invalidación de sesión | Respuestas de sesión anterior no deben restaurar CSRF/cachés |

Las lecturas financieras relevantes de Caja y sus integraciones usan lecturas frescas; esto no reemplaza validación ni transacciones del backend. No reintentar automáticamente escrituras ambiguas con otro UUID/cuerpo; el flujo existente está documentado en [Caja](../modules/caja/IMPLEMENTACION_FRONTEND.md#idempotencia-sincronización-y-seguridad).

## Manejo de errores en UI

Tratar 401 por el mecanismo de sesión antes del helper visual; 403 como acceso/operación según el contexto, no como logout genérico. `estadoDesdeError`, toast, reintentos y validación por campos se documentan en [COMPONENTES_UI.md](COMPONENTES_UI.md). Mostrar errores reales sin fabricar éxito ni descontar saldos por adelantado.

## Fuentes contractuales

| Área | Origen disponible | Estado de sincronización |
|---|---|---|
| Auth y cliente compartido | Código frontend e informe BOD-SEG-001; plan backend histórico solo como antecedente | Implementación cliente conocida; contrato backend actual no cotejado en esta intervención |
| Caja e integraciones comerciales | Informes locales [implementación](../modules/caja/IMPLEMENTACION_FRONTEND.md) y [administración](../modules/caja/EXPORTACION_Y_ADMINISTRACION.md), que registran consulta al backend hermano: `docs/modules/caja/CONTRATO_API.md`, `REGLAS_NEGOCIO.md`, `IMPLEMENTACION.md`, `PRUEBAS.md`, `ADMINISTRACION_CAJAS.md`, controladores/DTO | Consulta histórica BOD-CAJA-02/04; sin revisión/commit backend fijado y sin nueva verificación externa |
| Permisos/Créditos | BOD-PER-02 cita `MATRIZ_ENDPOINTS_PERMISOS.md` e `INVENTARIO_PERMISOS_BACKEND.md` | Archivos externos no disponibles en este repositorio; discrepancias registradas, vigencia pendiente de confirmar |
| Otros módulos | Código existente; no contrato modular consolidado en este inventario | No revisado; no inferir contratos desde patrones o nombres |

Para actualizar un contrato frontend: registrar repositorio/documento de origen, revisión o fecha verificable, operaciones cubiertas y pendientes de sincronización. Acordar modificaciones con backend; no copiar propuestas archivadas como contratos actuales.
