# BOD-PER-02 — Inventario de permisos del frontend

## BOD-SEG-01 · 05/12/2026

Cinco vistas consolidadas sin nuevas claves ni concesiones automáticas. Empleados y Usuarios usan `SEG_USUARIO`; asignación de roles/matriz `SEG_ROL`; Auditoría `SEG_AUDITORIA`. Agrupación funcional de matriz es solo presentación, con un rol seleccionado/CRUD disponible/especiales; no cambia módulos/códigos históricos. Backend protege jerarquía/delegación/identidad y exige login nuevo al cambiar credenciales/roles/estado/matriz. Catálogos frescos y `asignable` orientativo en roles de Usuarios, nunca autoridad frontend. Contrato/checklist vigentes en README BOD-SEG-01 y diagnóstico del backend; SQL/validación real pendientes. Antecedentes inferiores de Guardar roto o permisos ordinarios perpetuamente fotografiados ya no describen esta implementación.

## Actualización BOD-SEG-04 — 04/12/2026

- Catálogo central backend de 109 claves sincronizado al inicio, sin nuevos SQL manuales por clave; las 36 claves frontend del inventario permanecen. SEG-03 manual confirmado por usuario: 113 registrados (28+85), 0 requeridas faltantes, 12 Inventario activos, 85 nuevos asignados a ADMINISTRADOR; 03/04 pendientes.
- `/api/auth/login` y `/me` mantienen campos previos y añaden `superadministrador`; privilegio activo deriva `*` desde servidor. No se acepta una bandera JS como autoridad ni se registra `*` como permiso ordinario en matriz.
- `seguridad/permisos.js`: corregidos import `obtenerSesion` y selector `#btnGuardarPermisos`; solo cambios reales, bloqueo de doble envío y manejo de CSRF/errores. Matriz sigue leyendo todas las claves activas del backend, incluidas nuevas automáticamente.
- Sección Superadministradores en `permisos.html`, solo si la sesión backend devuelve booleano y comodín efectivos; concesión/revocación por endpoints separados con contraseña del actor, sin usar rol/nombre ni `UsuarioRequest`. Revocación backend comprobada por solicitud; menú oculto para no autorizados sin cambios.
- Migración/backend requeridos antes del despliegue: `V20261204_06__seg_autorizacion_privilegiada_REVISION.sql` y bootstrap manual documentado, **no ejecutados**. Sintaxis JS verificada; sin navegador/PostgreSQL/producción ni cambios de permisos CAJERO/ALMACENERO. Detalle en `DIAGNOSTICO_PERMISOS.md` backend.

## Actualización BOD-SEG-03 — 04/12/2026

- Cotejo dirigido con backend e inventarios previos: **36 claves frontend**, unión con backend **109** (95 backend). Se excluyen `*`, códigos de estado/error y selectores CSS; no se generan permisos ficticios por variantes genéricas.
- Inventario de seis vistas usa ahora lectura común `inv:producto:ver` y acciones `inv:producto:crear`, `inv:producto:editar`, `inv:producto:estado`, `inv:precio:modificar`, `inv:inicial:registrar`, `inv:ajuste:registrar`, `inv:clasificacion:gestionar`, `inv:unidad:gestionar`, `inv:presentacion:gestionar`, `inv:costo:ver`, `inv:exportar`. Las referencias inferiores a solo INV_STOCK son históricas.
- Claves frontend sin equivalente literal en el conjunto backend: `COM_REGISTRAR`, `CRE_COBRAR`, `CRE_REGISTRAR`, `INV_KARDEX`, `INV_STOCK`, `MAN_CATEGORIA`, `MAN_CLIENTE`, `MAN_EMPLEADO`, `MAN_PRODUCTO`, `MAN_PROVEEDOR`, `REP_CAJA`, `REP_INVENTARIO`, `REP_VENTAS`, `VEN_REGISTRAR`. Conservar mientras haya consumidores; no son alias de permisos con dos puntos.
- Responsable confirma producción con IDs 1–28, sin ninguna `inv:`: filtro de menú oculta Inventario incluso a un administrador sin clave literal/`*`. No se cambia ese comportamiento ni se añade bypass por nombre.
- Preparación SQL en backend `Bodega Tia matha Backend/bodeguita-backend-main/docs/database/`: `BOD_SEG_03_00_revision.sql` → `BOD_SEG_03_01_catalogo.sql` → `BOD_SEG_03_02_administrador.sql` → `BOD_SEG_03_03_roles.sql` → `BOD_SEG_03_04_verificacion.sql`, misma conexión. **NO EJECUTADOS**. Políticas/IDs/aprobaciones detallados en `docs/modules/seguridad/DIAGNOSTICO_PERMISOS.md` del backend.
- Admin completo actual preparado; RN-07 Almacenero/Cajero únicamente donde existe aprobación explícita. Otros módulos/roles pendientes; no se infieren equivalencias CRE_* ni privilegios administrativos.
- `/api/auth/me` refleja fotografía de login: tras concesiones se requiere logout/login; refrescar caché frontend no recalcula permisos backend. Superadministrador futuro exige capacidad confiable servidor y protección de elevación/revocación, no almacenar `*` desde matriz.
- Sin código frontend, autenticación, menú o visibilidad modificados en BOD-SEG-03; sin SQL, producción o despliegue. Guardar/helper de sesión de la matriz siguen pendientes; este seed no los corrige.

Fecha: **28/11/2026**. Inspección estática del código frontend, sin modificar código funcional, compilar, ejecutar pruebas ni desplegar.

> **Nota BOD-DOC-01-F (2026-12-04):** informe previo conservado y trasladado desde `docs/seguridad/`. No se repitió la inspección. Es un inventario diagnóstico, no exhaustivo ni contrato backend certificado: incluye inferencias y variantes genéricas. Las matrices backend citadas no están disponibles en este repositorio; revisión y sincronización actual pendientes. Las afirmaciones sobre backend y sesión en los apartados siguientes pertenecen al diagnóstico original, no a una comprobación real actual. El mapeo de claves sugerido no está aprobado.

## Alcance

Este inventario identifica todas las claves de permisos utilizadas por el frontend (HTML/ES-module JS/CSS, Bootstrap 5 vía CDN) para controlar:

- Acceso a módulos (rutas protegidas y filtrado de menú).
- Rutas protegidas (guardia `puedeAcceder` en `assets/rutas-protegidas.js`).
- Visibilidad de botones y paneles (guardia `tienePermiso` y `puede` en módulos individuales).
- Formularios (validaciones de permiso antes de mostrar u operar).
- Operaciones CRUD (mostrar/ocultar botones de crear/editar/eliminar).
- Acciones administrativas.
- Mensajes de acceso denegado.

La fuente principal es `assets/rutas-protegidas.js`, que define el registro de rutas, permisos por panel y funciones de filtrado. Los módulos individuales (ej. `creditos/creditos.js`) también consumen permisos desde la sesión `/api/auth/me`.

---

## 1. Registro de rutas y permisos (archivo: `assets/rutas-protegidas.js`)

El objeto `rutas` mapea rutas (y fragmentos de hash) a requisitos de permiso. Cada entrada puede tener:

- `permisos`: array de claves requeridas (acceso a la ruta entera).
- `paneles`: objeto que mapea IDs de panel a claves de permiso (control de pestañas dentro de un módulo).

| Ruta | Tipo | Permisos / Paneles | Comentario |
|---|---|---|---|
| `/inicio/inicio.html` | Sesión | `{}` | Requiere sesión, sin permiso adicional; aclarado según BOD-SEG-001 |
| `/seguridad/seguridad.html` | Admin | `["SEG_USUARIO", "SEG_ROL", "SEG_AUDITORIA"]` | |
| `/seguridad/usuarios.html` | Admin | `["SEG_USUARIO"]` | |
| `/seguridad/empleados.html` | Admin | `["SEG_USUARIO"]` | |
| `/seguridad/roles.html` | Admin | `["SEG_ROL"]` | |
| `/seguridad/permisos.html` | Admin | `["SEG_ROL"]` | |
| `/seguridad/auditoria.html` | Admin | `["SEG_AUDITORIA"]` | |
| `/mantenimiento/mantenimiento.html` | Admin | Paneles: `MAN_PRODUCTO`, `MAN_EMPLEADO`, `MAN_CLIENTE`, `MAN_PROVEEDOR`, `MAN_CATEGORIA` | |
| `/compras/compras.html` | User | Paneles: `COM_REGISTRAR` (órdenes compra), `MAN_PROVEEDOR` (proveedores) | |
| `/inventario/inventario.html` | User | Paneles: `INV_STOCK` (stock/lotes/kardex) | |
| `/ventas/ventas.html` | User | Paneles: `VEN_REGISTRAR` (venta/día/comprobantes) | |
| `/creditos/creditos.html` | User | Paneles: `CRE_REGISTRAR` (ctas por cobrar), `CRE_COBRAR` (cobros) | **Ver inconsistencias** |
| `/caja/caja.html` | User | Paneles: `CAJ_APERTURAR` / `CAJ_CERRAR` (apertura), `CAJ_MOVIMIENTO` (movimientos), `caja:ver` (historial), `caja:ver` / `caja:crear` / `caja:editar` / `caja:estado` (cajas) | |
| `/reportes/reportes.html` | User | Paneles: `REP_VENTAS`, `REP_CAJA`, `REP_INVENTARIO`, `CRE_REGISTRAR`, `MAN_EMPLEADO`, `SEG_AUDITORIA` | |

### Funciones de filtrado (`assets/rutas-protegidas.js`)

- `tienePermiso(datos, requeridos)`: Devuelve `true` si el usuario tiene `*` o si algún permiso `requerido` está en `datos.permisos`.
- `puedeAcceder(url, datos)`: Verifica si la ruta completa está autorizada según el registro `rutas`.
- `filtrarAccesos(contenedor, datos)`: Oculta enlaces `<a href>` y controles `hidden` según los permisos del usuario.

---

## 2. Permisos por módulo (archivos JS individuales)

### Módulo: `creditos/creditos.js`

La función `puede(permiso)` verifica `permisosSesion.includes(permiso) || permisosSesion.includes("*")`.

| Uso en código | Clave verificada | Línea |
|---|---|---|
| Mostrar botón "Cobrar" en lista de cuentas | `puede("CRE_COBRAR")` | 26, 62, 222, 265 |
| Mostrar botón "Cobrar" en modal | `!puede("CRE_COBRAR")` → alert denegado | 222 |
| Evitar envío de formulario cobro | `!puede("CRE_COBRAR")` → return | 265 |
| Envío de cobro POST | `!puede("CRE_COBRAR")` → return | 265 |

**Notable**: El módulo solo verifica `CRE_COBRAR` y `CRE_REGISTRAR` (a través de `puede`). No verifica `cuenta-cobrar:ver` ni `pago-cuenta:ver`, que son las claves literales que exige el backend (según `MATRIZ_ENDPOINTS_PERMISOS.md` y `INVENTARIO_PERMISOS_BACKEND.md`).

### Módulo: `ventas/ventas.js` (patrón típico)

Uso típico de `puede(permiso)` para botones CRUD, aunque el archivo completo no fue leído en esta inspección, el patrón `data-permiso` en enlaces y la documentación [SEGURIDAD_Y_NAVEGACION.md](../../frontend/SEGURIDAD_Y_NAVEGACION.md) confirma que los permisos `VEN_*` y `MAN_*` se usan de manera análoga.

---

## 3. Distribución de permisos en el frontend

| Área / Módulo | Claves de permiso utilizadas | Nota |
|---|---|---|
| Seguridad (`SEG_*`) | `SEG_USUARIO`, `SEG_ROL`, `SEG_AUDITORIA` | Protege páginas admin y subpáginas |
| Mantenimiento (`MAN_*`) | `MAN_PRODUCTO`, `MAN_EMPLEADO`, `MAN_CLIENTE`, `MAN_PROVEEDOR`, `MAN_CATEGORIA`, y variantes `*crear`/`*editar`/`*eliminar` | Controla paneles dentro de mantenimiento |
| Compras (`COM_*`) | `COM_REGISTRAR`, y permisos de proveedor | |
| Inventario (`INV_*`) | `INV_STOCK`, y variantes de creación/edición/eliminación | Paneles de stock, lotes, kardex |
| Ventas (`VEN_*`) | `VEN_REGISTRAR`, `boleta:ver`, `factura:ver` | Paneles y botones de venta |
| Créditos (`CRE_*`) | **`CRE_REGISTRAR`, `CRE_COBRAR`** | **Solo estas dos claves; falta `cuenta-cobrar:ver` y `pago-cuenta:ver`** |
| Caja (`CAJ_*`) | `CAJ_APERTURAR`, `CAJ_CERRAR`, `CAJ_MOVIMIENTO`, `caja:ver`, `caja:crear`, `caja:editar`, `caja:estado` | Panel de cajas y historial |
| Reportes (`REP_*`) | `REP_VENTAS`, `REP_CAJA`, `REP_INVENTARIO`, `CRE_REGISTRAR`, `MAN_EMPLEADO`, `SEG_AUDITORIA` | |

**Total de claves distintas en frontend**: Al menos 25 claves identificadas en el registro de rutas + variantes por módulo.

---

## 4. Inconsistencias detectadas entre permisos antiguos y nuevos

### 4.1 Claves legacy CRE_* vs claves literales de backend

| Contexto | Clave del frontend | Clave que exige el backend | Evaluación |
|---|---|---|---|
| Créditos - listar cuentas | `CRE_REGISTRAR` | `cuenta-cobrar:ver` | **Inconsistencia**: El frontend muestra botones y carga datos basándose solo en `CRE_REGISTRAR`, pero el backend requiere `cuenta-cobrar:ver` para autorizar el endpoint `GET /api/cuentas-cobrar`. Tener `CRE_REGISTRAR` no garantiza acceso literal. |
| Créditos - consultar cuenta/pago | `CRE_REGISTRAR` / `CRE_COBRAR` | `cuenta-cobrar:ver`, `pago-cuenta:ver` | **Inconsistencia crítica**: Cuatro rutas de Créditos (ver en matriz) exigen claves con dos puntos (`cuenta-cobrar:ver`, `pago-cuenta:ver`), mientras que el frontend solo concede `CRE_REGISTRAR` y `CRE_COBRAR`. |
| Créditos - registrar cobro | `CRE_COBRAR` | `pago-cuenta:registrar` | **Inconsistencia**: El backend exige `pago-cuenta:registrar` para POST `/api/cuentas-cobrar/{idCuenta}/pagos`. `CRE_COBRAR` no es equivalente literal. |
| Visibilidad de botón cobrar | `CRE_COBRAR` | `pago-cuenta:registrar` | **Inconsistencia**: El frontend oculta el botón "Cobrar" si no tiene `CRE_COBRAR`, pero el backend rechazará la petición con 403 si no tiene `pago-cuenta:registrar`. |

### 4.2 Módulo de Créditos: acceso denegado real

El **clave exacta que impide acceder a Créditos** es la combinación de:

1. **`cuenta-cobrar:ver`** - Requerida para `GET /api/cuentas-cobrar`, `GET /api/cuentas-cobrar/pendientes`, `GET /api/cuentas-cobrar/{id}` (3 rutas en la matriz).
2. **`pago-cuenta:ver`** - Requerida para `GET /api/cuentas-cobrar/{idCuenta}/pagos`, `GET /api/cuentas-cobrar/{idCuenta}/pagos/{id}` (2 rutas en la matriz).

Sin embargo, el frontend solo comparte `CRE_REGISTRAR` y `CRE_COBRAR` en la sesión, y estas claves **no son interpretadas** por el código `SesionActual.puede` ni por `tienePermiso` como equivalentes. El mensaje de acceso denegado que el usuario vería al intentar acceder a listas de créditos sin las claves correctas sería un error 403 del servidor, no un bloqueo frontend predictivo basado en `CRE_*`.

### 4.3 Resumen de brechas

| Brecha | Frontend | Backend | Riesgo |
|---|---|---|---|
| Listado de cuentas por cobrar | Depende de `CRE_REGISTRAR` | Requiere `cuenta-cobrar:ver` | Usuario cree tener acceso pero recibe 403 |
| Consultas de pagos | Depende de `CRE_COBRAR` | Requiere `pago-cuenta:ver` | Mismo problema en sub-rutas |
| Registro de cobros | Depende de `CRE_COBRAR` | Requiere `pago-cuenta:registrar` | Operación frontend permitida pero backend rechaza |
| Paneles de módulo Créditos | Solo `CRE_REGISTRAR` y `CRE_COBRAR` visibles | 4 claves literales necesarias | Brecha de autorización entre capas |

---

## 5. Recomendaciones (documentación, no cambio de código)

1. **Actualizar el registro de rutas** (`assets/rutas-protegidas.js`) para que los paneles de Créditos reflejen las claves literales reales, o agregar un mapeo de equivalencia `CRE_REGISTRAR` ↔ `cuenta-cobrar:ver` y `CRE_COBRAR` ↔ `pago-cuenta:ver` si se desea mantener compatibilidad con el modelo legado.

2. **Verificar en Railway** la sesión real de un usuario y los permisos que `/api/auth/me` devuelve, para confirmar si `CRE_REGISTRAR`/`CRE_COBRAR` siguen presentes o si el backend ya cambió a exigir las claves literales.

3. **No asumir equivalencia automática**: El código `SesionActual.puede` y `tienePermiso` hacen comparaciones literales `Set.contains`. Agregar `CRE_REGISTRAR` no concede `cuenta-cobrar:ver` ni `pago-cuenta:ver` a menos que se implemente traducción explícita.

4. **Actualizar `docs/ESTADO_PROYECTO.md`** con este hallazgo (ver sección 6).

---

## 6. Actualización del estado del proyecto

Se adiciona la siguiente entrada a `docs/ESTADO_PROYECTO.md` bajo la sección correspondiente:

```
- [BOD-PER-02] Inventario de permisos del frontend: Identificado que el módulo Créditos usa claves legacy `CRE_REGISTRAR`/`CRE_COBRAR` en el frontend, mientras el backend exige cuatro claves literales exactas: `cuenta-cobrar:generar`, `cuenta-cobrar:ver`, `pago-cuenta:registrar`, `pago-cuenta:ver`. Brecha de autorización no resuelta sin migración de catálogo. Pendiente de alinear frontend con claves reales del backend.
```

---

## Entrega

- **Entrega original BOD-PER-02:** inventario en `docs/seguridad/INVENTARIO_PERMISOS_FRONTEND.md` y actualización de `docs/ESTADO_PROYECTO.md`.
- **Ubicación vigente tras BOD-DOC-01-F:** [INVENTARIO_PERMISOS_FRONTEND.md](INVENTARIO_PERMISOS_FRONTEND.md).
- **Estado vigente:** [ESTADO_PROYECTO.md](../../ESTADO_PROYECTO.md); el bloque de la sección 6 es registro histórico de la actualización original, no instrucción para duplicarlo.
