# Checklist único de validación visual — BOD-UI-08

## BOD-UI-08 · 2026-12-04

**IMPLEMENTADO; EN VALIDACIÓN humana. No CERRADO.** Sin commit, push ni despliegue. No se repitió auditoría/suite de UI-07.

Comprobaciones mínimas: sintaxis JS/imports, recursos e IDs de HTML afectados, manifiesto público y revisión de diferencias; contraste aritmético dirigido de primario/hover/activo/selección y semánticos de ambos temas. El secundario oficial sobre crema/superficie queda por debajo de 4.5:1; se aplica tinta accesible #706963 a ayudas pequeñas/pestañas/cabeceras. No hay pruebas de navegador, API real ni certificación integral.

### Checklist manual vigente

- [ ] Reiniciar servidor estático. Ver isotipo/favicons en login, shell, menú móvil y carga; aceptar arte y nombre Bodega Tía Martha. Comprobar Inter y fallback sin conexión a Google Fonts.
- [ ] Roles piloto: ambos temas, tabla, alta/edición, modal, foco, validación y estado de acciones, sin escrituras reales no autorizadas. Edición neutral, acción principal carmín, eliminación semántica.
- [ ] Recorrer los módulos existentes (Caja solo compatibilidad e Inventario con sus seis vistas preservadas). Revisar tabla, filtros, paginación, mensajes y datos largos en 375/768/1440, zoom 200 % y táctil físico; sin acciones ocultas ni overflow general.
- [ ] Revisar hover/active/focus/disabled/loading y contraste real sobre cada superficie; targets táctiles >=44. Revisar especialmente ayudas, formularios y botones dentro de filas.
- [ ] Navegar entre módulos y hashes/Atrás/Adelante: shell permanece visible, tema sincroniza padre/iframe y selección lateral es suave. Confirmar sesión/permisos sin cambiar el flujo existente.
- [ ] Inicio: carga inicial con indicadores/gráfico/lista, errores sin ceros ficticios, Caja marcada no integrada y ranking rotulado según stock. Ver rango y cambio de tema sin nueva consulta por cambio cromático.
- [ ] Reportes: comparación Ventas/Compras coincide con totales de consulta real, con etiquetas/importes legibles en ambos temas. Vacío/error no genera series ficticias; al actualizar tablas se conservan filas consultadas hasta recibir respuesta.
- [ ] No usar exportaciones heredadas basadas en `MOCK_DATA` como evidencia real. Bloqueos de CSV y navegación Kardex, Permisos y contrato de Inventario continúan fuera del alcance visual.
- [ ] Responsable registra aceptación/observaciones; commit y despliegue requieren autorización separada.

## Evidencia histórica BOD-UI-07 (no repetida ni aplicable como aprobación de UI-08)

Fecha: 2026-12-04 · **IMPLEMENTADO; aceptación humana pendiente. No CERRADO.**
Despliegue: no realizado. Este documento distingue comprobación dirigida local de validación integral con datos/usuarios reales.

## Comprobaciones realizadas

- [x] Galería y piloto Roles en Chrome headless antes de extender estilos: control compacto 34 px, muestra normal 40 px, tabla de Roles cargada con fixture.
- [x] Última ejecución dirigida: **158 observaciones** correctas, servidor local de lista cerrada, API simulada y escrituras bloqueadas. Sin backend real, producción o suite general.
- [x] Las 14 páginas administrativas cargaron el marco y documento hijo en **320, 375, 768, 1024 y 1440 px**, temas claro y oscuro: sin desbordamiento horizontal general detectado ni columnas 8+ ocultas; sidebar sin desbordamiento horizontal en los casos revisados.
- [x] Login: cinco anchos/ambos temas, controles 48 px, formulario <=400 px, recurso SVG cargado; validación local vacía conserva los dos errores por campo.
- [x] Login a baja altura **375×360**: botón alcanzable con scroll natural, sin recorte que impida acceder.
- [x] Menú móvil abierto/cerrado a **768 px**; Roles: modal móvil y foco en nombre; matriz de Permisos renderizada con dos switches y nombres accesibles. No se guardaron roles/asignaciones.
- [x] **20 pares de contraste computados** de botones/badges en ambos temas >=4.5:1; mínimo observado **4.5007827874:1**. No equivale a certificar toda combinación, hover, disabled, gráfico o estado del sistema.
- [x] Capturas locales inspeccionadas: login 1440/375 y Roles oscuro con modal. Son capturas de fixtures, no evidencia de datos reales.
- [x] Sintaxis de JS modificado (`theme.js`, `inject-sidebar.js`, `marco-navegacion.js`, `inicio.js`, `scripts/serve-public.js`).
- [x] Integridad estática: **62 archivos públicos**, **18 HTML**, **211 referencias locales a recursos**, **422 IDs conservados**, sin IDs duplicados en páginas comprobadas. DOM contractual de login conservado.
- [x] SVG local original: 800×600, **3435 bytes**, sin scripts ni referencias remotas. CSS/SVG nuevos presentes en manifiesto.
- [x] SHA-256 de **15 archivos de lógica** coincide con inicio de BOD-UI-07, incluidos Inventario/Mantenimiento corregidos, login/controlador, guard/rutas/sesión/navegación, Caja y JS comerciales/Reportes.
- [x] Se normalizaron exclusivamente CRLF→LF en cuatro HTML de Créditos, Inicio, Inventario y Mantenimiento para eliminar ruido de diff; contenido conservado.
- [x] Cierre técnico de la reanudación: `git diff --check` sin observaciones y **74 referencias documentales locales** sin destinos inexistentes. Sin repetir las comprobaciones de navegador ya finalizadas.

Evidencia temporal de esta sesión: `C:/Users/Laynez/AppData/Local/Temp/opencode/ui07-capturas/` (`resultados.json` y capturas). Los scripts dirigidos `bod-ui-07-visual.cjs` y `bod-ui-07-integridad.cjs` están en ese directorio temporal superior, **fuera del repositorio**. Si desaparecen, los resultados y límites permanecen registrados aquí; no son dependencia de ejecución ni nueva suite del proyecto.

## Aceptación manual pendiente

Realizar en entorno autorizado. Reiniciar el servidor después de editar estáticos, debido al manifiesto copiado al arranque. No utilizar una base productiva como fixture destructivo.

### Revisión transversal

- [ ] Revisar ambos temas en 320/375/768/1024/1440 px y dispositivo táctil físico; controles/acciones >=44 px cuando corresponda.
- [ ] Revisar **zoom real del navegador 200 %**, baja altura y teclado móvil; el muestreo de anchos no certifica zoom.
- [ ] Recorrer mediante Tab/Shift+Tab, activar con teclado, cancelar modales con Escape y comprobar restauración de foco; confirmar foco visible en shell, formulario y matriz.
- [ ] Probar etiquetas/nombres extensos, importes grandes, errores largos y filas multilínea; ningún valor/acción debe desaparecer para compactar.
- [ ] Contrastar hover, focus, selección, deshabilitado, mensajes y gráficos reales; verificar semántica además de color.
- [ ] Navegar con menú/hashes/Atrás/Adelante, cambiar tema y comprobar sincronización padre/iframe sin encabezado duplicado; comprobar logout/expiración con el flujo existente.
- [ ] Ver cargas iniciales y parciales, vacíos, 403/conexión/servidor y reintentos de lectura; mantener barrera global y protección contra envíos repetidos.
- [ ] Comparar misma tarea/datos/viewport con referencia previa para evaluar meta aproximada 80 %; no sacrificar legibilidad o confirmaciones para alcanzar un porcentaje.

### Revisión por pantalla

| Módulo | Pendiente humano específico |
|---|---|
| Login | Aceptar ilustración/copy, comprobar gestor de contraseñas y recordar usuario; éxito/error de credenciales reales y expiración |
| Seguridad / Roles | Crear/editar/cambiar estado solo en entorno autorizado; controles/modales/validación y permisos reales |
| Seguridad / matriz | Revisar scroll y nombres de switches; **no dar por funcional Guardar** hasta resolver bloqueo separado indicado abajo |
| Seguridad / otras páginas | Usuarios, empleados, auditoría y panel principal con listas reales, estados y acciones accesibles |
| Mantenimiento | Listados/formularios; productos/categorías siguen disponibles; desactivación de categorías sigue bloqueada sin request accidental |
| Compras | Modal, grid, detalle, totales y pago condicional; validar que no cambió el flujo comercial |
| Ventas | Cliente/producto/cantidad/Agregar, métodos, totales y vuelto; preservar validación/confirmación e intención financiera |
| Créditos | Cliente/deuda/saldo/vencimiento y acceso a acciones móvil; permisos reales no se corrigen con CSS |
| Caja | Compatibilidad visual de apertura/cierre/movimientos/historial/cajas y CSV; no reconstrucción ni nueva certificación financiera |
| Inventario | Solo adaptación compartida/cabeceras; texto seguro y bloqueo de categorías conservados; ningún traslado de Kardex ni nuevo CRUD |
| Inicio | Indicadores/rango/gráfico y tema con datos reales; no considerar fuentes/cálculos preexistentes auditados aquí |
| Reportes | Filtros, detalle e indicadores existentes; contrastar datos reales sin usar CSV ficticio como evidencia |

### Bloqueos y exclusiones

- **Preexistente en Permisos:** selector de Guardar no coincide con página independiente y `obtenerSesionRemota` no está importado en `guardarMatriz`. No se modificó JS de permisos ni se probaron asignaciones; requiere intervención funcional autorizada.
- **Preexistentes en Reportes:** CSV ficticio INV-F-07 y navegación de subpestañas/Kardex INV-F-09 siguen pendientes. No se declaran resueltos ni se amplía exportación.
- **Backend Inventario:** contratos, nueva arquitectura/paginación/exportación completa/multimedia/escáneres excluidos; no son tareas incompletas de implementación visual.
- No se observaron regresiones visuales nuevas en las comprobaciones dirigidas aprobadas; esto **no certifica ausencia de regresiones** en toda operación.

## Decisión de entrega

- [ ] Responsable acepta presentación integral y registra observaciones/correcciones acotadas.
- [ ] Revisar el diff completo antes de commit: incluye trabajo preexistente de BOD-DOC/INV, archivos sin seguimiento y traslado documental. No descartarlo ni atribuir todo el árbol a UI-07.
- [ ] Autorizar por separado commit y, posteriormente, despliegue.

**Preparación:** código y documentación preparados para revisión de commit tras comprobaciones técnicas; sin aceptación visual integral ni autorización de commit/despliegue. Ninguno se ejecutó. Estado y siguiente acción: [ESTADO_PROYECTO.md](../ESTADO_PROYECTO.md).
