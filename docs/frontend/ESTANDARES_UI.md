# Estándares UI

Reglas permanentes y sistema visual implementado en **BOD-UI-07 · 2026-12-04**. Aceptación humana y validación integral pendientes; no CERRADO.

La aprobación BOD-UI-07 sustituye los valores provisionales BOD-UI-06. Compacta predeterminada sin selector ni nueva preferencia. Tokens: `themes.css`; geometría/base: `global.css`; helpers/shell: `componentes-ui.css`; aliases y clases legacy: `style-modular.css`. Las vistas usan `html.ui-visual`. [Ejecución y límites](PLAN_MEJORA_VISUAL.md#ejecución-bod-ui-07).

## Presentación y estilos compartidos

- Interfaces operativas compactas, consistentes y centradas en la tarea. Reservar análisis detallados para Inicio/Dashboard y Reportes.
- Reutilizar Bootstrap 5 y los estilos de `assets/`: `themes.css` (variables/temas), `global.css` (reglas globales e importación de `componentes-ui.css`), `style-modular.css` y `fonts.css` según la página existente.
- No duplicar hojas, helpers ni estructuras de navegación para resolver un caso local. No introducir framework o dependencias sin autorización.
- Conservar formato monetario `S/ 0.00`; el IGV visual existente en Ventas es 18%, no una autorización para trasladar reglas fiscales al cliente.
- Mantener desplazamiento de tablas dentro de su contenedor y revisar móvil/ambos temas; no confundir ocultar overflow con una comprobación visual satisfactoria.

## Patrones reutilizables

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

## Sistema visual implementado — BOD-UI-07

### Densidad y métricas

Interpretar “80 % de la interfaz actual” como **huella espacial aproximada del bloque operativo**, no escala de texto ni promesa de 20 % menos en cada dimensión. Comparar la misma tarea, datos, viewport, tema y zoom 100 %. Meta orientativa: altura ocupada por encabezado/herramientas/filas cercana al 80 % del registro de referencia, con tolerancia de 5 puntos porcentuales; si accesibilidad lo impide, prevalece accesibilidad.

Sin `zoom`, `transform: scale()` ni reducción de raíz como atajo. Raíz 16 px y cuerpo 14 px; el usuario conserva zoom propio. Tokens con sufijos `normal`/`compact`, aliases efectivos y muestra normal estática en galería mediante `data-ui-density="normal"`:

| Magnitud / token efectivo | Normal | Compacta predeterminada | Táctil / excepción |
|---|---:|---:|---|
| `--ui-control-h` (input/select/botón) | 40 px | 34 px | mínimo 44 px; login 48 px |
| `--ui-row-h` (fila simple de referencia) | 48 px | 38 px | mínimo 44 px; crecer por contenido |
| `--ui-header-h` (encabezado común mínimo) | 64 px | 52 px | crecer si envuelve |
| `--ui-page-pad` (contenido escritorio) | 24 px | 16 px | 16 px |
| `--ui-card-pad` | 16 px | 16 px | 16 px |
| `--ui-group-gap` | 16 px | 12 px | 12–16 px |
| Separación de grid por `--ui-group-gap` | 16 px | 12 px | 12 px |
| `--ui-sidebar-w` | 240 px | 224 px | offcanvas 280 px, máximo `100vw - 32px` |
| Pestaña / acción mínima (`--ui-control-h`) | 40 px | 34 px | mínimo 44 px |
| Título de módulo (`--ui-title-size`) | 24 px | 22 px | crecimiento natural |
| Indicador/total (`--ui-kpi-size`) | 28 px | 26 px | crecimiento natural |

Perfil compacto aprobado como predeterminado. Normal solo como muestra explícita, sin selector. `pointer: coarse` y anchos menores de 576 px elevan controles/acciones a 44 px; fila crece con botones o texto multilínea, no se recorta para alcanzar 38 px.

### Tipografía y espaciado

Conservar **Poppins** y fallback actual, sin otra descarga. Cuerpo/tablas/labels/botones de escritorio 14 px; ayuda/badge/metadatos 13 px; controles móviles 16 px; sección/modal 16 px/600; módulo 22 px/600 compacto (24 normal); total monetario/KPI 26 px/600 (28 normal). Peso 400 cuerpo, 500 label/acción, 600 encabezado.

Interlineado de cuerpo 1.5 y título 1.25; números con cifras tabulares y alineación derecha. No usar mayúsculas sostenidas, color rojo ni gran tamaño como única jerarquía. La escala no obliga a hacer diminutas etiquetas o abreviar datos financieros.

Espaciado **4 / 8 / 12 / 16 / 20 / 24 / 32 px** mediante `--ui-space-*`; labels 4 px, separación compacta/grid 12 px, paneles 16 px. No cambiar rem para simular densidad.

Excepciones justificadas: [login BOD-UI-05](PROPUESTA_LOGIN.md) conserva propuesta de controles 48 px, formulario 400 px y composición 55/45; mensaje de marca puede llegar a 32–40 px. No trasladar esa escala promocional a módulos operativos.

### Paleta y semántica implementadas

Identidad aprobada: **rojo comercial #B71C1C** y **azul operativo #0D6EFD**. Referencias semánticas: éxito #198754, advertencia #B45309, error #B91C1C, información #0369A1. Variantes de tinta más oscuras sobre fondos suaves, y más claras en oscuro, para contraste; no se cambian significados de negocio. Un origen en `themes.css`, un mapeo Bootstrap y aliases legacy, sin colisiones de raíz en `style-modular.css`.

| Rol | Claro: texto/acento y fondo | Oscuro: texto/acento y fondo |
|---|---|---|
| Primario / hover | `#0d6efd` / `#0a58ca` | `#6ea8fe` / `#9ec5fe` |
| Texto sobre botón primario | `#ffffff` | `#0f1216` (no blanco sobre azul claro) |
| Marca/nav (`--color-brand`) | fondo `#B71C1C`, texto `#ffffff` | mismo rojo comercial; activo azul #0a58ca y blanco |
| Secundario neutro | texto `#495057`, superficie `#f1f3f5` | texto `#c2c9d1`, superficie `#242b35` |
| Fondo/panel | `#ffffff` / `#ffffff` | `#0f1216` / `#1a1f27` |
| Texto principal / ayuda | `#212529` / `#59636e` | `#e9ecef` / `#abb5c1` |
| Divisor / borde de control | `#d8dee5` / `#78828d` | `#394350` / `#7c8795` |
| Éxito: texto/fondo suave | `#146c43` / `#d1e7dd` | `#75b798` / `#102d21` |
| Advertencia: texto/fondo suave | `#92400e` / `#fff3cd` | `#ffda6a` / `#332701` |
| Error: texto/fondo suave | `#991b1b` / `#fce8e8` | `#f3a6ad` / `#321419` |
| Información: texto/fondo suave | `#075985` / `#e0f2fe` | `#7dd3fc` / `#082c34` |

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
- Breakpoints Bootstrap **576 / 768 / 992 / 1200 / 1400 px**. <576 controles táctiles; 768–991 grid si cabe y menú móvil; >=992 sidebar fija. Marco, skeleton y menú usan el nuevo umbral de 992, sin cambiar rutas ni permisos.
- Tabla con scroll horizontal propio y cabeceras accesibles; no ocultar automáticamente toda columna 8+. Priorizar campos por módulo y permitir consultar el dato completo; importes/acciones no desaparecen por índice.
- Un propietario claro del scroll por región: marco, vista y modal no deben sumar tres scrolls verticales ni recortar el pie. `min-height: 0`, flujo flexible y alturas mínimas, no zoom ni `overflow:hidden` como reparación universal.
- Paginación visual reutilizable con rango, anterior/siguiente y estado ocupado; totales solo si existen. **20 registros es regla de Inventario**, no cambio automático del contrato/tamaño de Caja ni de todos los módulos.

## Aceptación pendiente

Principios/medidas aprobados e implementados. Revisión dirigida de Chrome con datos locales simulados; no certifica transacciones, usuarios reales o todos los formularios. Checklist único: [PRUEBAS_VISUALES.md](PRUEBAS_VISUALES.md). Medición comparativa real de la meta 80 %, zoom 200 % y aceptación humana integral pendientes.

El cumplimiento del 80 % no justifica reducir áreas táctiles, descartar información, ocultar errores ni eliminar confirmaciones financieras. Medición de contraste en colores planos no sustituye revisión de la cascada real. Plan y prioridades en [PLAN_MEJORA_VISUAL.md](PLAN_MEJORA_VISUAL.md).
