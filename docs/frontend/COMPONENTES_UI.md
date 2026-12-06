# Componentes UI compartidos — BOD-UI-001

**BOD-FINAL-01 · 05/12/2026:** acabado y paleta actualizados en [estándares](ESTANDARES_UI.md#actualización-vigente--bod-final-01--05122026), conservando APIs y geometría. `analitica-ui.js` presenta valores existentes con iconos, barras y SVG temporal/dona, sin dependencias ni cambios financieros; estilos compartidos en `global.css`. Sidebar oscuro también en móvil/skeleton. Los antecedentes de sidebar neutral y paleta carmín anterior siguientes no prevalecen sobre esta actualización. Aceptación visual pendiente.

## Contrato vigente BOD-UI-08

- Construido sobre UI-07; tokens/temas y medidas permanentes en [ESTANDARES_UI.md](ESTANDARES_UI.md). Inter, primario carmín, secundario/edición neutros, destructivo semántico; hover/active/focus/disabled/loading conservados. Bootstrap Icons sin dependencia nueva.
- Botón estándar 40, compacto 34, campos 42, filas 44, táctil >=44; ambos temas consumen el mismo componente. Sidebar neutral, selección suave y marca compartida `assets/marca/isotipo.svg`.
- `skeleton("informacion")` representa pares etiqueta/valor; indicador representa etiqueta/valor numérico; `comparacion` dibuja dos barras horizontales; tabla usa columnas de la cabecera y seis filas predeterminadas. Contenido inicial: Roles 5 columnas, Inicio indicadores/gráfico/lista, Resumen Reportes comparación/indicadores/tablas, Inventario conserva su estructura nueva. En otros paneles del documento actual se deriva el número de columnas del encabezado existente.
- `mostrarSkeletonTabla` conserva filas **ya consultadas** durante actualización mediante `aria-busy`; la primera carga reemplaza ejemplos HTML. No introduce temporizadores ni cambia requests. `cubrirConSkeleton` se utiliza en gráfico inicial, no sobre un gráfico válido al actualizar.
- Inicio/Reportes muestran skeletons en sus indicadores consultados, sin cero ficticio durante carga/error; Caja del Dashboard se identifica como indicador no integrado. Comparación Reportes representa totales reales ya obtenidos, sin nuevas rutas.
- Favicon declarativo en documentos y recurso único reutilizado en login/shell/menú/cargas. No integra PWA ni cambia autenticación/navegación.
- Verificación de sintaxis/imports/recursos y contraste aritmético dirigido; **sin navegador ni backend real**. Checklist vigente en [PRUEBAS_VISUALES.md](PRUEBAS_VISUALES.md); resultados siguientes son históricos.

> Alcance actualizado en BOD-DOC-01-F: el ciclo de navegación persistente descrito aquí aplica a la demostración pública y a sus componentes. La administración usa documentos completos desde BOD-SEG-001; véase [NAVEGACION.md](NAVEGACION.md). Las pruebas de este informe son históricas y no se repitieron en la consolidación. Caja documenta una adopción posterior en [su implementación](../modules/caja/IMPLEMENTACION_FRONTEND.md).

> **Reserva BOD-UI-06:** el código actual añade un shell persistente (`assets/marco-navegacion.js`, invocado por el guard) con cada módulo en su propio documento iframe. La descripción anterior y NAVEGACION reflejan el antecedente, no toda la estructura actual. Persistencia del shell no conserva formularios al cambiar documento. No se modifica navegación aquí; conciliación requerida antes de intervenir el marco. [Plan maestro](PLAN_MEJORA_VISUAL.md).

> **BOD-UI-07 implementado:** [NAVEGACION.md](NAVEGACION.md) ya describe el marco vigente. Compacta por defecto, tokens definitivos y contraste en [ESTANDARES_UI.md](ESTANDARES_UI.md). APIs JS siguientes conservadas; nuevas medidas, tintas y skeletons viven en CSS. Galería muestra normal/compacta sin selector. Validación dirigida local y aceptación pendiente en [PRUEBAS_VISUALES.md](PRUEBAS_VISUALES.md).

## Demostración y ejecución

### BOD-INV-08 — reutilización y precedente de Inventario

```js
import { botonLimpiarFiltros } from "../assets/componentes-ui.js";
toolbar.append(botonLimpiarFiltros(async () => {
  restaurarCriteriosIniciales(); // también orden, página y debounce/autocomplete
  await cargar();               // API central; no esperar Enter ni debounce
}, { onError: mostrarError }));
```

`botonLimpiarFiltros(limpiar, {onError}?)` devuelve un botón `type=button`, rojo `btn-danger btn-sm`, texto «Limpiar filtros». Reutiliza `conBotonCargando`: bloquea doble clic y restaura nodos/estado tras resolver o fallar; propaga errores al callback o muestra toast seguro. No conoce filtros, HTTP, permisos ni datos: el consumidor restablece sus defaults, invalida consultas anteriores y recarga.

Inventario lo usa en Productos, Presentaciones, Categorías, Subcategorías y Marcas. Cancela debounce/búsquedas pendientes, reconstruye controles con sus valores iniciales (ACTIVO, nombre ascendente, costos autorizados donde corresponda), página 0 y consulta fresca; IDs y nombres del autocomplete se vacían juntos. Las respuestas anteriores no sustituyen el resultado nuevo.

Referencia para módulos futuros: formularios agrupados, `form-control/form-select`, autocomplete por nombres, tablas con scroll, toolbar flexible, modal existente, pie anterior/siguiente y contadores del servidor. Los builders `formulario`, `agregarBuscador`, `configurar` y `renderizar` siguen locales en `inventario/inventario.js`; no copiarlos como biblioteca global ni refactorizar masivamente. Revisar primero `skeleton`, `estadoDesdeError`, `toast`, helpers de carga/validación/confirmación y tokens compartidos. Reglas de búsqueda, mensajes, colores, badges y estados: [ESTANDARES_UI.md](ESTANDARES_UI.md#precedente-aprobado-de-inventario--bod-inv-08). Conservar formularios/imágenes ya aprobados; precio de presentación sin imagen propia ni fórmula proporcional.

1. Ejecutar `npm start` desde la raíz del frontend.
2. Abrir `http://127.0.0.1:3000/ui/componentes.html`.
3. Probar los cuatro toasts, skeletons, cinco estados, reintentos, carga exitosa/fallida, confirmación/cancelación y validación local/backend simulada.
4. Usar **Cambiar tema** y una pantalla de 375 px. La demostración no consulta API ni modifica datos; no necesita sesión.

El servidor copia un manifiesto explícito al arrancar: **reiniciarlo después de editar archivos estáticos**. Los recursos nuevos están incluidos en `scripts/serve-public.js`; la documentación y las pruebas no se publican.

## Inclusión

### Modal con desplazamiento — BOD-COM-02

Patrón reutilizable opt-in en `assets/componentes-ui.css`, basado en el scroll de Bootstrap usado por Inventario:

```html
<div class="modal-dialog modal-dialog-scrollable">
  <form class="modal-content ui-modal-desplazable">
    <header class="modal-header">Título y cierre type="button"</header>
    <div class="modal-body">Campos, contenido y mensajes de validación</div>
    <footer class="modal-footer">Cancelar y guardar type="submit"</footer>
  </form>
</div>
```

No anidar otro form entre `.modal-content` y sus tres regiones. Sin formulario, usar un div `.modal-content.ui-modal-desplazable` con la misma estructura. Altura adaptable al viewport, cabecera/pie sin encogerse, cuerpo con `min-height:0` y scroll vertical nativo utilizable, sin scrollbar oculta; Bootstrap conserva bloqueo de fondo, backdrop, foco y teclado. En móviles no reducir áreas táctiles; tablas anchas conservan su `.table-responsive`. No colocar acciones de guardado dentro del área desplazable.

`compras.js:abrir()` aplica el patrón a registro/edición/recepción/detalles/documentos/asociaciones, sin cambiar Inventario ni migrar otros módulos. Verificar manualmente viewport pequeño, teclado, zoom y ambos temas; el CSS no acredita por sí solo aceptación visual.

Se mantienen Bootstrap 5.3 y las variables de `themes.css`. `global.css` importa `componentes-ui.css`, por lo que no hace falta añadir otra hoja a cada módulo.

```js
import {
  toast, skeleton, estadoInterfaz, estadoDesdeError,
  confirmar, conBotonCargando, setBtnLoading,
  mostrarErroresFormulario, limpiarValidacion,
} from "../assets/componentes-ui.js";
```

No hay frameworks, dependencias ni paso de compilación nuevos. Para confirmaciones, la página debe cargar `bootstrap.bundle.min.js`, como los módulos existentes.

## 1. Toast

```js
toast("Cambios guardados.", { tipo: "exito" });
toast("No se pudo guardar.", { tipo: "error", duracion: 0 });
toast("Revise los datos.", { tipo: "advertencia" });
const aviso = toast("Actualizando información.", { tipo: "informacion", duracion: 8000 });
aviso.cerrar();
```

- Duración predeterminada: 5000 ms; `0` desactiva el cierre automático.
- Todos tienen cierre manual; pueden coexistir en una región fija fuera de `<main>`.
- El temporizador se pausa al pasar el puntero o enfocar y reinicia su duración al salir.
- Los errores utilizan `role="alert"`; los demás, `role="status"`. El texto no se interpreta como HTML.
- La pila permanece al navegar; cada notificación conserva su propio temporizador y cierre.

## 2. Skeleton

```js
contenedor.replaceChildren(skeleton("tabla", { filas: 5, columnas: 6 }));
contenedor.replaceChildren(skeleton("indicador"));
contenedor.replaceChildren(skeleton("formulario", { filas: 6 }));
contenedor.replaceChildren(skeleton("informacion", { filas: 3 }));
// Al completar la petición:
contenedor.replaceChildren(contenidoReal);
```

Devuelve un nodo con `role="status"` y `aria-busy="true"`, texto accesible de carga y decoración oculta a lectores. Filas/columnas se limitan a 1–20. Las tablas tienen desplazamiento horizontal propio; las animaciones respetan movimiento reducido.

**Dentro de un `<tbody>`**, envolver el nodo en `<tr><td colspan="N">…</td></tr>`; no insertar un `<div>` directamente. Véase Roles.

## 3. Estados de interfaz

```js
contenedor.replaceChildren(estadoInterfaz("cargando"));
contenedor.replaceChildren(estadoInterfaz("vacio", {
  mensaje: "No hay productos para estos filtros.",
}));
contenedor.replaceChildren(estadoInterfaz("conexion", { reintentar: cargar }));
contenedor.replaceChildren(estadoInterfaz("servidor", { reintentar: cargar }));
contenedor.replaceChildren(estadoInterfaz("permisos"));
// También acepta titulo y mensaje personalizados:
contenedor.replaceChildren(estadoDesdeError(error, { reintentar: cargar }));
```

`estadoDesdeError` clasifica `status: 0` o `TypeError` como conexión, `403` como permisos y los demás como error del servidor. **El módulo debe seguir tratando `401` con su redirección habitual antes de usar este helper**; el componente no cambia autenticación.

El reintento solo aparece para conexión/servidor si se proporciona una función. Durante la promesa se bloquea el botón; los errores rechazados muestran un toast y siempre restauran el botón. El consumidor decide cómo reemplazar el contenido tras una respuesta. Si usa GET, tenga en cuenta la caché existente de 30 segundos; no se modifica aquí.

## 4. Botones de carga

Preferir el envoltorio con `finally` automático:

```js
async function guardar(event) {
  event.preventDefault();
  if (boton.disabled) return; // antes de validaciones u otros efectos
  try {
    await conBotonCargando(boton, async () => {
      await api("POST", "/api/recurso", payload); // API central existente
      toast("Guardado.", { tipo: "exito" });
    }, "Guardando…");
  } catch (error) {
    // Mantener aquí el tratamiento de 401, permisos y errores del negocio.
    toast(error.mensaje || "No se pudo guardar.", { tipo: "error" });
  }
}
```

El helper no ejecuta operaciones si el botón ya está deshabilitado/cargando. Conserva los **nodos originales** (incluidos iconos y listeners), `disabled`, `aria-busy` y la clase previa `btn-cargando`; restaura todo tanto al resolver como al rechazar. Un segundo inicio no sobrescribe la instantánea.

La interfaz existente sigue disponible:

```js
if (!setBtnLoading(boton, true, "Procesando…")) return;
try {
  await operacion();
} finally {
  setBtnLoading(boton, false);
}
```

La prevención es visual y local al botón: no reemplaza la idempotencia del backend. Todos los caminos de envío del mismo formulario deben pasar por el mismo bloqueo.

## 5. Confirmación reutilizable

```js
const aceptado = await confirmar({
  titulo: "Desactivar registro",
  mensaje: `¿Desea desactivar "${nombre}"?`,
  textoConfirmar: "Desactivar",
  textoCancelar: "Volver",
  sensible: true,
});
if (!aceptado) return;
// Ejecutar la operación existente sin modificar sus reglas.
```

- Devuelve `Promise<boolean>`: confirmar es `true`; cancelar, Escape, fondo o navegación son `false`.
- Bootstrap administra foco y teclado; el foco inicial está en **Cancelar** y se restaura al elemento anterior si sigue conectado.
- Una sola confirmación activa: solicitudes concurrentes reciben `false`, sin colas de operaciones sensibles obsoletas.
- No abrir encima de otro modal Bootstrap activo. El helper no usa `window.confirm` como fallback: si falta Bootstrap, rechaza y el llamador debe manejarlo.
- Textos personalizados se asignan con `textContent`, nunca HTML.

## 6. Validación de formularios

```js
mostrarErroresFormulario(form, {
  nombre: "El nombre es obligatorio.",
  correo: ["El formato no es válido.", "Revise el dominio."],
});
// También admite el formato habitual de errores por campo:
mostrarErroresFormulario(form, [
  { field: "correo", defaultMessage: "El correo ya existe." },
]);
limpiarValidacion(form);
```

Cada clave se resuelve por `name` o `id`. Los mensajes aparecen debajo del control, se añade `is-invalid`, `aria-invalid` y una referencia en `aria-describedby`. El primer control se enfoca; pasar `{ enfocar: false }` para evitarlo. La limpieza conserva descripciones, atributos y clase inválida preexistentes.

Los campos desconocidos se presentan en un resumen visible dentro del formulario, nunca se descartan. En arreglos se admiten `field`/`campo` y `defaultMessage`/`mensaje`/`message`.

```js
if (error.errores) {
  mostrarErroresFormulario(form, error.errores, {
    campos: { nRol: "rol-nombre", descripcion: "rol-descripcion" },
  });
}
```

La API central conserva de forma aditiva `datos.errores` o `datos.errors` en `error.errores`. No cambia peticiones, rutas, sesión, CSRF ni respuestas HTTP. Este helper no inventa reglas de validación: las proporciona cada módulo. Se conserva el mensaje general existente como fallback cuando el servidor no devuelve detalles estructurados.

## Catálogo y evolución visual — BOD-UI-06

Se mantienen todas las APIs anteriores. Este apartado distingue capacidades **existentes** de propuestas; no declara una biblioteca nueva implementada.

| Recurso actual | Reutilización / adaptación posterior |
|---|---|
| `mostrarSkeletonTabla(tbody)` | Skeleton válido dentro de tabla con limpieza propia; ya usado por módulos. Densidad visual deberá coincidir con filas reales |
| `skeletonContenido(url)` / `cubrirConSkeleton(contenedor, tipo)` | Carga de vista y región existente; mantener huella/contenido localizado, sin usar shell completo para cada filtro |
| `skeleton`, estados, toast | Estética y semántica de color comunes; conservar roles, texto seguro y movimiento reducido |
| Confirmación y validación | Foco, cancelación y campos desconocidos existentes se preservan al compactar; no quitar guardas financieras |
| Botones de carga (`btn-loading.js`) | Conservar exclusión de doble envío y restauración; unificar solo medidas/estados visuales después de aprobación |
| Bootstrap modal/select/dropdown/tabs | Base existente, no reemplazar por framework. Paginador, toolbar y menú por dominio aún requieren patrón/adaptación, no son exports de `componentes-ui.js` |
| `assets/exportar-tabla.js` | Helper externo de página renderizada, no export de este módulo UI ni exportación completa. Caja conserva su alcance; Inventario futuro necesita adaptador/datos backend propios |

Medidas, tipografía, paleta, áreas táctiles y perfiles normal/compacto se centralizan en [ESTANDARES_UI.md](ESTANDARES_UI.md#sistema-visual-propuesto--bod-ui-06); problemas, cobertura por componente y secuencia en [PLAN_MEJORA_VISUAL.md](PLAN_MEJORA_VISUAL.md).

Adopción propuesta: galería y tokens opt-in → shell → piloto Roles → un módulo por intervención. Caja es referencia funcional, no objetivo de reconstrucción. La galería no dispone aún de selector ni muestras de ambas densidades; no se implementó ningún cambio visual en BOD-UI-06.

**Actualización de adopción BOD-UI-07:** secuencia realizada dentro de la misma intervención: galería/Roles inicial → login → shell/componentes → páginas operativas → Inicio/Reportes. `ui-visual` activa geometría común. `theme.js` complementa nombres accesibles de botones/switches y alineación de números de las filas dinámicas, sin modificar eventos de negocio ni consultar API. Los helpers de carga/validación/confirmación conservan firmas, limpieza y bloqueo. Caja/exportar-tabla y lógica financiera permanecen sin cambios; no se añade exportación completa ni paginación funcional.

## Navegación persistente y adopción

- Los ES modules se evalúan una vez por URL. Los listeners de los componentes quedan en sus nodos; solo la cancelación de confirmaciones tiene una suscripción global.
- `navegacion-persistente-antes` se emite tras obtener el HTML y antes de desmontar la vista: cancela confirmaciones y limpia la instancia/backdrop. Los modales con `data-ui-persistente` no se eliminan genéricamente.
- Inicializar cada vista al entrar y en `navegacion-persistente-cambio`, con una marca en su DOM actual. No registrar listeners globales dentro de esa inicialización. Roles y la demostración siguen este patrón, compatible con la caché de ES modules al volver.
- No se interceptan globalmente `alert()` ni `confirm()`: la migración es explícita y progresiva.
- Primera adopción: Login usa errores por campo y botón seguro; Roles usa skeleton/estados/reintento, errores por campo, toast y confirmación de cambio de estado.
- No se implementan formularios de Caja ni se rediseñan los demás módulos. Continúan disponibles sus componentes propios hasta migrarlos.

## Verificación

```sh
node scripts/comprobar-ui.cjs
# Si Chrome está en otra ubicación:
node scripts/comprobar-ui.cjs "/ruta/al/ejecutable/chrome"
```

Prueba de navegador real mediante Chrome headless/CDP y servidor temporal con lista cerrada; no instala paquetes ni publica el repositorio. Requiere acceso al CDN de Bootstrap, igual que la aplicación.

Cubre skeletons/estados, toasts y cierre, texto seguro, bloqueo/restauración de botones en éxito/error, validación y limpieza accesible, confirmación/cancelación, limpieza al navegar, ida/vuelta real entre vistas sin duplicar listeners y ausencia de desborde a 375 px en ambos temas. No valida operaciones contra un backend real ni sustituye la revisión visual humana.
