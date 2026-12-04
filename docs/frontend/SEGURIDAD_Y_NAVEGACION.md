# BOD-SEG-001 — Seguridad, sesiones y navegación protegida

> Informe de implementación y pruebas históricas conservado. BOD-DOC-01-F no repitió su auditoría ni sus pruebas. Guías de consulta actual: [NAVEGACION.md](NAVEGACION.md), [INTEGRACION_API.md](INTEGRACION_API.md) e [inventario de permisos](../modules/seguridad/INVENTARIO_PERMISOS_FRONTEND.md). Las asociaciones de permisos descritas no se consideran sincronizadas con backend por esta consolidación.

## Resultado y alcance

Implementada una barrera previa al contenido y a los scripts de las **14 páginas administrativas**. Se conservan cookies de sesión, API relativa, `credentials: "include"`, permisos existentes y renovación CSRF con un solo reintento. No se añaden credenciales, tokens persistidos, JWT, dependencias ni contratos API.

**Limitación deliberada:** los módulos administrativos navegan mediante documentos completos, conservando las preferencias/scroll del menú existentes. No se conserva su DOM entre módulos. La navegación SPA anterior no reinicializaba los ES modules al retornar y varios módulos dependen de `DOMContentLoaded`; mantenerla sin migrar todos sus ciclos de entrada/salida dejaría pantallas sin inicializar o eventos duplicados. La demostración pública de componentes conserva su navegación persistente. Una SPA administrativa completamente persistente queda pendiente de una migración explícita de inicialización/desmontaje.

Caja solo recibe la barrera de página y se elimina su verificación inline redundante del menú móvil. **No se modifican `caja/caja.js`, formularios ni reglas de negocio.**

## Archivos y motivos

| Archivos | Cambio |
| --- | --- |
| `assets/proteccion-inicial.css` | Oculta el contenido desde el `<head>` hasta autorizar; mantiene visibles skeleton, estados y toasts. |
| `assets/verificar-sesion.js` | Coordina verificación en red, permisos, scripts diferidos, estados, redirección y restauración del historial. |
| `assets/rutas-protegidas.js` | Registro único de rutas/permisos, pestañas y filtrado de enlaces móviles/escritorio. |
| `assets/sesion-compartida.js` | Caché de sesión de 30 s, validación forzada deduplicada y generaciones para descartar respuestas posteriores a invalidación. |
| `login/login.js` | `/api/auth/me` sin caché GET; peticiones `no-store`; limpieza de CSRF/cachés; evento central de 401; protección ante respuestas tardías; renovación CSRF por la sesión compartida. |
| `assets/sesion.js` | Confirmación global de logout, control de inactividad idempotente, sincronización de cierre entre pestañas y tratamiento explícito de fallo del servidor. |
| `assets/inject-sidebar.js` | Menú oculto hasta filtrar permisos; utiliza el registro compartido. |
| `assets/navegacion-persistente.js` | Navegación completa segura en administración; evita clics diferidos de anclas y navegación redundante en cambios de fragmento. |
| `login/loginForm.js` | Toast de expiración al llegar al login y navegación con `replace` tras autenticar. |
| `inicio/inicio.html`, `ventas/ventas.html`, `compras/compras.html`, `creditos/creditos.html`, `inventario/inventario.html`, `mantenimiento/mantenimiento.html`, `reportes/reportes.html`, `caja/caja.html` | Inclusión de protección temprana y scripts administrativos inertes hasta autorizar. |
| `seguridad/seguridad.html`, `seguridad/usuarios.html`, `seguridad/roles.html`, `seguridad/permisos.html`, `seguridad/empleados.html`, `seguridad/auditoria.html` | Misma barrera para acceso directo y navegación. |
| `scripts/serve-public.js` | Publica deliberadamente los dos recursos nuevos de protección. |
| `scripts/comprobar-seguridad.cjs` | Pruebas Chrome/CDP con servidor temporal de lista cerrada y API simulada. |
| `docs/frontend/SEGURIDAD_Y_NAVEGACION.md` | Instrucciones, resultados y pendientes. |

## Funcionamiento

1. El CSS de protección carga antes del contenido. El atributo `data-sesion-lista` no existe inicialmente.
2. El guard espera al DOM real y presenta el skeleton de BOD-UI-001.
3. Consulta `/api/auth/me` en red; llamadas simultáneas comparten promesa. El resto de consumidores puede reutilizar la sesión durante 30 s.
4. Comprueba ruta y fragmento. Sin fragmento selecciona con `replaceState` la primera pestaña autorizada; un fragmento desconocido o sin permiso se deniega.
5. Filtra enlaces de ambos menús, pestañas y paneles antes de revelar la página.
6. Materializa el contenido auxiliar y carga en orden los scripts de `template#scripts-protegidos`. Los ES modules se mantienen como módulos.
7. Emite **una sola inicialización compatible `DOMContentLoaded`** para los listeners heredados registrados después del evento nativo. Solo entonces revela la página. No vuelve a cargar scripts ni emitir esta inicialización al revalidar.
8. Una carga parcial de scripts fallida mantiene la barrera y requiere recargar mediante el reintento; no expone una vista incompleta.

La confirmación, skeleton, toast y estados de permisos/conexión/servidor reutilizan `assets/componentes-ui.js`.

### Errores, expiración y cierre

- **401:** cualquier petición de la API central (excepto login fallido) limpia memoria, bloquea la página y reemplaza la URL por login. Se transporta únicamente un indicador no sensible en `sessionStorage` para mostrar el toast de expiración.
- **403 de acceso:** estado global de acceso denegado; no se interpreta como logout.
- **403 de operación:** continúa llegando al módulo para su tratamiento existente. Un rechazo CSRF renueva mediante `/api/auth/me` y reintenta exactamente una vez; conexión/403/5xx de esa renovación no se inventan como 401.
- **Conexión/5xx durante verificación:** contenido oculto y estado global con reintento por recarga, sin redirigir indebidamente al login.
- **Logout manual:** confirmación, bloqueo, POST existente con cookie/CSRF y limpieza de datos/cachés. Solo después de confirmación del servidor se anuncia el cierre a otras pestañas mediante una marca temporal no sensible y se reemplaza la URL.
- **Logout fallido:** toast explícito; no se afirma que se invalidó la cookie HttpOnly. Se vuelve a comprobar la sesión antes de mostrar contenido.
- **Inactividad:** mantiene los 15 minutos existentes; listeners registrados una sola vez por documento.
- **Historial/BFCache:** `pagehide` oculta la vista antes de conservarla; `pageshow.persisted` revalida en red antes de revelarla. Los cambios de fragmento y el retorno a una pestaña visible también revalidan. Atrás/Adelante entre documentos usa el historial nativo.
- Una invalidación impide que respuestas en curso vuelvan a llenar caché GET, CSRF o caché de usuario.

### Permisos

El registro reutiliza los códigos del menú: `SEG_*`, `MAN_*`, `COM_REGISTRAR`, `INV_*`, `VEN_REGISTRAR`, `CRE_*`, `CAJ_*`, `REP_*` y `*`.

- Inicio requiere sesión, no un permiso adicional.
- Seguridad agrupa usuario/rol/auditoría; cada subpágina exige su permiso correspondiente.
- Las páginas con pestañas exigen el permiso de la pestaña solicitada; no basta tener permiso para otra pestaña.
- En Reportes, las entradas antes sin permiso explícito se restringen conservadoramente: resumen a alguno de `REP_VENTAS`, `REP_CAJA`, `REP_INVENTARIO`; créditos a `CRE_REGISTRAR`; empleados a `MAN_EMPLEADO`. Compras conserva `REP_VENTAS`, como el menú existente. **Confirmar estas asociaciones con el backend antes de producción**; no se inventaron permisos nuevos.

La barrera y el filtrado no sustituyen la autorización del servidor: los scripts heredados pueden solicitar datos de distintas pestañas al iniciar. El backend debe autorizar cada endpoint y operación, incluso ante peticiones manuales y cambios de permisos durante una sesión.

## Instrucciones de mantenimiento

Ejecutar `npm start` y reiniciar después de editar archivos estáticos, porque el servidor copia un manifiesto al arrancar.

Para una nueva página administrativa:

1. Registrar su ruta/permisos en `assets/rutas-protegidas.js` (denegación por defecto).
2. Incluir en `<head>` `proteccion-inicial.css` y `verificar-sesion.js` como módulo.
3. Mantener todos los scripts de inicialización y los modales auxiliares en `template#scripts-protegidos`, siguiendo las páginas existentes. Los scripts de tema temprano sin acceso a datos pueden permanecer en el head.
4. Usar archivos externos para ES modules; no módulos inline. No importar estáticamente el guard desde un script diferido: el guard está esperando su carga. Para acciones posteriores usar importación dinámica, como `assets/sesion.js`.
5. No registrar inicializadores administrativos en el head ni añadir otra emisión de `DOMContentLoaded`.
6. Mantener la API central, cookies, CSRF y validación del backend.

## Pruebas realizadas

Ejecutadas en Windows con Chrome headless real, sin dependencias adicionales:

```sh
node scripts/comprobar-seguridad.cjs
node scripts/comprobar-ui.cjs
# Ambos aceptan una ruta alternativa a Chrome como primer argumento.
```

La suite de seguridad pasó **20 grupos de comprobaciones**, incluyendo:

- Validación demorada: skeleton visible, contenido administrativo oculto y ninguna consulta de negocio antes de autorizar.
- Acceso válido con una única consulta compartida a `/api/auth/me`; filtrado de menú móvil.
- Acceso directo sin permisos, sin ejecución del módulo.
- 503, 403 y error real de conexión simulado con bloqueo de red CDP.
- 401 directo con redirección y toast.
- Limpieza de CSRF, usuario y caché GET; deduplicación de consultas forzadas simultáneas.
- Renovación CSRF con un solo reintento; 403 de operación sin perder sesión.
- Entrada/salida y Atrás/Adelante entre Roles y Permisos.
- Cancelación de logout sin petición; fallo de logout sin falso éxito; cierre confirmado conservando cookie HttpOnly simulada y cabecera CSRF.
- Atrás después de logout sin exposición de contenido.
- Expiración durante una petición y al restaurar un documento.
- Permisos por pestaña: fragmento directo denegado, selección inicial autorizada y cambio a fragmento no autorizado.
- Las 14 rutas rechazan acceso directo sin sesión y las 14 completan su carga de scripts con permiso `*`.

La suite BOD-UI-001 pasó sus **27 comprobaciones**, incluida ida/vuelta de la demostración persistente sin listeners duplicados y ancho móvil de 375 px en ambos temas.

También se verificaron sintaxis JS/ES modules, imports/rutas locales de los archivos modificados, recursos públicos nuevos y `git diff --check`.

Estas pruebas utilizan respuestas simuladas, no prueban reglas de negocio ni todas las acciones de cada formulario. La restauración de expiración se fuerza además mediante `pageshow.persisted`; no garantiza las mismas políticas de BFCache en todos los navegadores. No se realizó revisión visual humana ni prueba con usuarios/backend de producción.

## Dependencias y pendientes

1. **Backend:** `/api/auth/me` debe devolver 401 para sesión ausente/expirada y permisos vigentes en cada consulta, sin caché compartida. Usar `Cache-Control: no-store` para respuestas autenticadas.
2. **Backend:** verificar autorización en todos los endpoints; confirmar las asociaciones conservadoras de Reportes y las diferencias existentes `SEG_USUARIO`/`MAN_EMPLEADO`.
3. **Backend/despliegue:** invalidar sesión y cookie en logout; configurar cookies HttpOnly, Secure y SameSite según HTTPS/topología. El frontend no puede borrar ni invalidar una cookie HttpOnly ante fallo de red.
4. **Integración:** repetir con sesiones y permisos reales, revocación desde otro usuario, dos pestañas, expiración del servidor, timeout real de 15 minutos y Firefox/Safari/móviles. La sincronización de pestañas por `storage` está implementada, pero no automatizada en esta suite.
5. **Navegación:** migrar cada módulo a funciones explícitas de iniciar/desmontar y cancelación de peticiones antes de recuperar una SPA administrativa de DOM persistente. La solución actual prioriza no duplicar eventos y no tocar formularios de Caja; una navegación completa puede perder campos sin guardar.
6. **Disponibilidad:** Bootstrap y otros recursos CDN siguen siendo necesarios como en la arquitectura original. Si el propio módulo guard o su CSS no pueden descargarse, no hay garantía de una pantalla de error funcional; no se añadió soporte offline ni service worker.
