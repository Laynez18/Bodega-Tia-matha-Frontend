# BOD-CAJA-04 — Exportación y administración de cajas físicas

## Alcance

Ampliación del frontend de Caja sin rediseñar Estado/Apertura/Cierre ni modificar
otros módulos de negocio. No se ejecutaron compilaciones, suites, migraciones,
commits, push ni despliegues. La verificación en Railway queda a cargo del usuario.

`docs/ESTADO_PROYECTO.md` no existía al iniciar esta intervención; se crea con
confirmaciones del usuario y límites explícitos de la validación local.

## Contrato consultado

Lectura del backend hermano, sin modificaciones:
`docs/modules/caja/ADMINISTRACION_CAJAS.md`, `CONTRATO_API.md`,
`caja/controller/CajaController.java` y `caja/dto/CajaRequest.java`.

| Operación | Ruta | Permiso literal |
|---|---|---|
| Listar, incluidas deshabilitadas | GET `/api/cajas` | `caja:ver` |
| Consultar datos para editar | GET `/api/cajas/{id}` | `caja:ver` |
| Crear caja física, sin turno | POST `/api/cajas` | `caja:crear` |
| Editar datos administrativos | PUT `/api/cajas/{id}` | `caja:editar` |
| Habilitar/deshabilitar | PATCH `/api/cajas/{id}/estado` | `caja:estado` |
| Consultar historial por caja | GET `/api/aperturas-caja?idCaja=...` | `caja:ver` o `CAJ_APERTURAR` |

El formulario envía únicamente `nombre` (obligatorio, hasta 50), `descripcion`
(hasta 100), `ubicacion` (hasta 100), `serieTerminal` (hasta 30), `moneda`
(tres letras mayúsculas) y `montoBase` (opcional, no negativo, 10 enteros/2 decimales).
Moneda/base vacíos se omiten: al crear el servidor usa PEN/0; al editar conserva
los anteriores. Descripción/ubicación/terminal vacíos envían null.

PATCH envía solo `{ "estado": "0" }` o `{ "estado": "1" }`.
`estado` es administrativo; `aperturada` es operativo. Ambos campos de `CajaDto`
son cadenas: se compara explícitamente con `"1"`/`"0"`, no por veracidad.
No se permite deshabilitar en la UI una caja que figura con turno abierto; el
backend sigue siendo la autoridad ante carreras y 409. No se utiliza DELETE.

## UI y actualización

- `caja/cajas-fisicas.js`: controlador inicializado una vez desde Caja. Carga al
  acceder a la pestaña; reutiliza modal Bootstrap y componentes compartidos.
- Nueva caja está oculta salvo `caja:crear` (o el comodín existente `*`).
  Editar/estado tienen permisos propios; crear una caja nunca abre un turno.
- La edición obtiene el DTO actual por GET individual. Los IDs no se editan.
- Tras confirmar escrituras se invalida/refresca mediante el ciclo existente de
  `caja-actualizada`. No se recalculan saldos financieros en el navegador.
- Ante 409 se conserva el mensaje real y se consulta de nuevo el listado.
- POST administrativo no dispone de UUID en el contrato. Ante red/5xx o respuesta
  incompleta se bloquea repetir el alta hasta actualizar y revisar el listado.
  No se implementa reintento automático ni persistencia ficticia.
- Historial abre la pestaña existente con `idCaja`, incluso para deshabilitadas.
  `caja:ver` no concede acceso a saldo individual/resumen, que conservan
  `CAJ_APERTURAR`. Sin lectura no se fabrica un listado ni un saldo.

## Componente reutilizable de exportación

Archivo: `assets/exportar-tabla.js`, incluido explícitamente en el manifiesto público.

```js
import { vincularExportacion, exportarTablaCSV } from "../assets/exportar-tabla.js";

// Una tabla ya renderizada, en el orden que presenta el DOM:
exportarTablaCSV(tabla, "historial_caja");

// Integración con botón, filtros y estado de carga:
const exportacion = vincularExportacion({
  boton, contenedor, filtros, nombre: "movimientos_caja",
  validar: () => datosCorrespondenALosFiltrosActuales,
});
// Si la vista se desmonta: exportacion.destruir().
```

El enlace automático busca `table[data-exportable]`; las cabeceras
`data-no-exportar` se excluyen con sus celdas. Las tablas de Caja marcan así las
columnas Acciones/Detalle. Se omiten controles y filas/columnas ocultas. No se
añade un ordenamiento nuevo: se respeta exactamente el orden renderizado.

Se descargan solo los registros ya mostrados de la página actual, después de
búsqueda y filtros locales. No se recorren otras páginas ni se hace ningún fetch.
Durante una consulta, ante error o al cambiar filtros de servidor sin aplicarlos,
el botón queda deshabilitado. Sin filas también se deshabilita.

CSV UTF-8 con BOM, CRLF, separador `;` indicado mediante `sep=;` para Excel,
comillas escapadas y neutralización de prefijos de fórmula. El Blob temporal se libera.

Existía `exportarCSV` como función privada dentro de `reportes/reportes.js`, ligada
a su módulo/datos; no es un componente importable sin ejecutar Reportes. Se
reutiliza su convención de BOM/CSV escapado en un adaptador de tablas renderizadas.
No se importa ni se modifica Reportes; su migración al componente queda para su etapa.

## Validación manual pendiente

1. Exportar movimientos tras búsqueda/medio y en la página 2; comparar filas,
   columnas y orden con la pantalla. Verificar cero solicitudes al exportar.
2. Exportar historial filtrado por caja, fechas y estado; comprobar Excel, acentos,
   comillas y ausencia de botones/Detalle. Sin resultados no debe descargar.
3. Verificar usuarios con/sin crear, editar, estado y ver. Nueva caja no debe
   confundirse con Abrir turno. Comprobar acceso por hash.
4. Crear/editar caja, comprobar ID estable y estados separados. Habilitar sin abrir
   turno; deshabilitar sin borrar historial; revisar 409 por turno abierto/nombre.
5. Simular error de alta: no repetir POST automáticamente; revisar listado antes
   de otra alta. Verificar modales, desplazamiento y temas claro/oscuro.
