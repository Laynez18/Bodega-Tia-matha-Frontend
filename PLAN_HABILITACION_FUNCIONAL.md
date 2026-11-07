# PLAN DE HABILITACIÓN FUNCIONAL - BODEGA TÍA MARTHA
## Análisis Frontend (Vercel) ↔ Backend (Render/Spring Boot) ↔ PostgreSQL/Supabase

---

## RESUMEN EJECUTIVO

| Métrica | Estado |
|---------|--------|
| **Módulos Frontend** | 10 módulos principales |
| **Endpoints Backend implementados** | ~45 endpoints REST |
| **Endpoints Frontend esperados** | ~60 llamadas API distintas |
| **Gaps críticos** | 8 endpoints faltantes, 4 incompatibilidades fecha, 1 auth Factiliza |
| **Tiempo estimado** | 3-5 días de desarrollo enfocado |

---

## MAPEO MÓDULO POR MÓDULO

### 🟢 MÓDULO 1: LOGIN / AUTENTICACIÓN
**Frontend:** `login/login.js`, `login/login.html`  
**Backend:** `AuthController` ✅ COMPLETO

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Login | `POST /api/auth/login` | ✅ `AuthController.login()` | **OK** | Verificar CSRF token en respuesta |
| Logout | `POST /api/auth/logout` | ✅ `AuthController.logout()` | **OK** | - |
| Sesión actual | `GET /api/auth/me` | ✅ `AuthController.me()` | **OK** | Devuelve `csrfToken`, `csrfHeader`, `permisos[]` |
| Renovación CSRF | `GET /api/auth/me` (retry) | ✅ | **OK** | Auto-retry en `login.js:158` |

**Pendientes:**
- [ ] Verificar que `app.api.key` (X-API-Key) esté configurado en Render
- [ ] Verificar CORS en `application-prod.properties:43` (`app.cors.origins=${CORS_ORIGINS}`)
- [ ] Session cookie `SameSite=None; Secure` para cross-site (Vercel → Render)

---

### 🟡 MÓDULO 2: INICIO / DASHBOARD
**Frontend:** `inicio/inicio.js`, `inicio/inicio.html`  
**Backend:** `ReporteController`, `VentaRepository`, `ProductoRepository`  

| Función | Endpoint Frontend | Backend | Estado | Acción Requerida |
|---------|-------------------|---------|--------|------------------|
| KPI Ventas hoy | `GET /api/reportes/ventas/resumen?fechaInicio=X&fechaFin=X` | ⚠️ `ReporteController.resumenVentas()` | **FIXED** | ✅ Cambiado a `LocalDate` + rango completo día |
| KPI Productos stock | `GET /api/productos` | ✅ `ProductoController.listar()` | **OK** | - |
| KPI Ventas (lista) | `GET /api/ventas` | ✅ `VentaController.listar()` | **OK** | - |
| Gráfico ventas/día | `GET /api/reportes/ventas/por-dia?fechaInicio=X&fechaFin=X` | ⚠️ `ReporteController.ventasPorDia()` | **FIXED** | ✅ Mismo fix que resumen |
| Productos top stock | `GET /api/productos` | ✅ | **OK** | - |

**✅ YA CORREGIDO (commit anterior):**
- `ReporteController`: parámetros `LocalDate` en lugar de `LocalDateTime`
- `ReporteService`: conversión a rango `00:00:00` - `23:59:59.999999999`
- DTOs `ResumenVentasDto`, `ResumenComprasDto`: campos `LocalDate`

**Pendientes:**
- [ ] Probar en producción con fechas reales
- [ ] Verificar que frontend envía formato `yyyy-MM-dd` (ya lo hace: `toISOString().split("T")[0]`)

---

### 🟡 MÓDULO 3: VENTAS
**Frontend:** `ventas/ventas.js`, `ventas/ventas.html`  
**Backend:** `VentaController`, `BoletaController`, `FacturaController`, `ClienteController`, `MetodoPagoController`, `ProductoController`

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Listar ventas día | `GET /api/ventas` | ✅ `VentaController.listar()` | **OK** | - |
| Listar clientes | `GET /api/clientes` | ✅ `ClienteController.listar()` | **OK** | - |
| Listar métodos pago | `GET /api/metodos-pago` | ✅ `MetodoPagoController.listar()` | **OK** | - |
| Listar productos | `GET /api/productos` | ✅ `ProductoController.listar()` | **OK** | - |
| Registrar venta | `POST /api/ventas` | ✅ `VentaController.crear()` | **OK** | Verificar payload DTO |
| Anular venta | `DELETE /api/ventas/{id}` | ✅ `VentaController.anular()` | **OK** | Requiere perm `VEN_ANULAR` |
| Emitir Boleta | `POST /api/boletas/venta/{idVenta}` | ✅ `BoletaController.crear()` | **OK** | Payload: `{idVenta, numero, serie}` |
| Emitir Factura | `POST /api/facturas/venta/{idVenta}` | ✅ `FacturaController.crear()` | **OK** | Payload: `{idVenta, numero, serie}` |
| Listar comprobantes | (pendiente en frontend) | ✅ `BoletaController.listar()`, `FacturaController.listar()` | **FALTA UI** | Implementar pestaña comprobantes |

**Payload Venta (frontend → backend):**
```json
{
  "idCliente": 1,
  "numeroDocumento": "B001-000123",
  "fVenta": "2026-11-07T10:30:00.000Z",  // ISO string
  "idMetodoPago": 1,
  "estado": "COMPLETADA",
  "observacion": "",
  "detalles": [
    { "idProducto": 1, "cantidad": 2, "precioUnitario": 15.50 }
  ]
}
```

**Pendientes:**
- [ ] Verificar `VentaRequest` DTO coincide con payload frontend
- [ ] Implementar listado comprobantes en UI (pestaña "Comprobantes")
- [ ] Validar stock antes de guardar venta (backend)

---

### 🟡 MÓDULO 4: COMPRAS
**Frontend:** `compras/compras.js`, `compras/compras.html`  
**Backend:** `CompraController`, `ProveedorController`, `MetodoPagoController`, `ProductoController`, `AlmacenController`, `UsuarioController`

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Listar compras día | `GET /api/compras` | ✅ `CompraController.listar()` | **OK** | - |
| Listar proveedores | `GET /api/proveedores` | ✅ `ProveedorController.listar()` | **OK** | - |
| Listar métodos pago | `GET /api/metodos-pago` | ✅ | **OK** | - |
| Listar productos | `GET /api/productos` | ✅ | **OK** | - |
| Registrar compra | `POST /api/compras` | ✅ `CompraController.crear()` | **OK** | Payload similar a venta |
| Anular compra | `DELETE /api/compras/{id}` | ✅ `CompraController.anular()` | **OK** | Requiere perm `COM_ANULAR` |
| CRUD Proveedores | `GET/POST/PUT/DELETE /api/proveedores` | ✅ | **OK** | Modal nuevo proveedor funcional |

**Payload Compra:**
```json
{
  "idProveedor": 1,
  "numeroDocumento": "F001-000012",
  "fCompra": "2026-11-07T10:30:00.000Z",
  "estado": "COMPLETADA",
  "observacion": "",
  "detalles": [
    { "idProducto": 1, "cantidad": 50, "precioUnitario": 12.00 }
  ]
}
```

**Pendientes:**
- [ ] Verificar `CompraRequest` DTO
- [ ] Endpoint `/api/personas` para crear proveedor desde persona (frontend línea 402: "funcionalidad pendiente")

---

### 🟡 MÓDULO 5: INVENTARIO
**Frontend:** `inventario/inventario.js`, `inventario/inventario.html`  
**Backend:** `ProductoController`, `LoteController`, `MovimientoInventarioController`, `InventarioController`, `TipoMovimientoInvController`

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Stock productos | `GET /api/productos` | ✅ `ProductoController.listar()` | **OK** | - |
| Lotes | `GET /api/lotes` | ✅ `LoteController.listar()` | **OK** | - |
| Kardex/Movimientos | `GET /api/movimientos-inventario` | ✅ `MovimientoInventarioController.listar()` | **OK** | - |
| Editar producto | `PUT /api/productos/{id}` | ✅ `ProductoController.actualizar()` | **OK** | Botón editar en UI |

**Pendientes:**
- [ ] Filtros por fecha en kardex (backend ya soporta, frontend no envía)
- [ ] Alertas stock mínimo en tiempo real
- [ ] Movimientos entrada/salida manual (UI pendiente)

---

### 🟡 MÓDULO 6: CAJA
**Frontend:** `caja/caja.js`, `caja/caja.html`  
**Backend:** `CajaController`, `AperturaCajaController`, `MovimientoCajaController`, `ConceptoCajaController`

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Listar cajas | `GET /api/cajas` | ✅ `CajaController.listar()` | **OK** | - |
| Listar aperturas | `GET /api/aperturas-caja` | ✅ `AperturaCajaController.listar()` | **OK** | - |
| Aperturar caja | `POST /api/aperturas-caja` | ✅ `AperturaCajaController.aperturar()` | **OK** | Payload: `idCaja, idUsuario, numeroTurno, montoInicial` |
| Cerrar caja | `PUT /api/aperturas-caja/{id}` | ✅ `AperturaCajaController.cerrar()` | **OK** | Payload: `montoDeclarado, observacion` |
| Movimientos caja | `GET /api/movimientos-caja` | ✅ `MovimientoCajaController.listar()` | **OK** | No usado en frontend aún |

**Pendientes:**
- [ ] Verificar lógica `puedeCerrar()` (solo dueño o admin)
- [ ] Reporte arqueo de caja (diferencia monto inicial vs declarado)
- [ ] Movimientos de caja (ingresos/egresos) - UI pendiente

---

### 🔴 MÓDULO 7: CRÉDITOS
**Frontend:** `creditos/creditos.js`, `creditos/creditos.html`  
**Backend:** `CuentaCobrarController`, `PagoCuentaController`

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Cuentas por cobrar | `GET /api/ventas` (filtra `saldo>0`) | ✅ `VentaController.listar()` | **WORKAROUND** | Frontend filtra en cliente |
| Registrar cobro | `POST /api/cuentas-cobrar/venta/{idVenta}` | ✅ `CuentaCobrarController.crear()` | **OK** | **FALTA UI COMPLETA** |
| Listar cobros | `GET /api/pagos-cuenta` | ✅ `PagoCuentaController.listar()` | **OK** | **FALTA UI** |

**CRÍTICO - UI INCOMPLETA:**
- `creditos.js:68-74` solo muestra `alert()` - **NO REGISTRA PAGOS**
- Falta modal para registrar abonos (monto, método, fecha, observación)
- Falta listado histórico de cobros por venta

**Pendientes URGENTES:**
- [ ] Crear modal "Registrar Cobro" en `creditos.html`
- [ ] Implementar `cargarCobros()` real (línea 61-66 vacía)
- [ ] Conectar `PagoCuentaController` con frontend

---

### 🟡 MÓDULO 8: MANTENIMIENTO (Catálogos)
**Frontend:** `mantenimiento/mantenimiento.js`, `mantenimiento/mantenimiento.html`  
**Backend:** Múltiples controllers

| Entidad | Endpoints | Backend Controller | Estado |
|---------|-----------|-------------------|--------|
| Productos | `GET/POST/PUT/DELETE /api/productos` | `ProductoController` | ✅ OK |
| Clientes | `GET/POST/PUT/DELETE /api/clientes` | `ClienteController` | ✅ OK |
| Proveedores | `GET/POST/PUT/DELETE /api/proveedores` | `ProveedorController` | ✅ OK |
| Categorías | `GET/POST/PUT/DELETE /api/categorias` | `CategoriaController` | ✅ OK |
| Marcas | `GET/POST/PUT/DELETE /api/marcas` | `MarcaController` | ✅ OK |
| Unidades Medida | `GET/POST/PUT/DELETE /api/unidades-medida` | `UnidadMedidaController` | ✅ OK |
| Presentaciones | `GET/POST/PUT/DELETE /api/presentaciones` | `PresentacionProductoController` | ✅ OK |
| Almacenes | `GET/POST/PUT/DELETE /api/almacenes` | `AlmacenController` | ✅ OK |
| Métodos Pago | `GET/POST/PUT/DELETE /api/metodos-pago` | `MetodoPagoController` | ✅ OK |
| Tipos Movimiento Inv | `GET/POST/PUT/DELETE /api/tipos-movimiento-inv` | `TipoMovimientoInvController` | ✅ OK |
| Tipos Movimiento Caja | `GET/POST/PUT/DELETE /api/tipos-movimiento-caja` | `TipoMovimientoCajaController` | ✅ OK |
| Conceptos Caja | `GET/POST/PUT/DELETE /api/conceptos-caja` | `ConceptoCajaController` | ✅ OK |
| Cargos | `GET/POST/PUT/DELETE /api/cargos` | `CargoController` | ✅ OK |
| Contratos | `GET/POST/PUT/DELETE /api/contratos` | `ContratoController` | ✅ OK |
| Tipos Identidad | `GET/POST/PUT/DELETE /api/tipos-identidad` | `TipoIdentidadController` | ✅ OK |
| Departamentos | `GET/POST/PUT/DELETE /api/departamentos` | `DepartamentoController` | ✅ OK |
| Provincias | `GET/POST/PUT/DELETE /api/provincias` | `ProvinciaController` | ✅ OK |
| Distritos | `GET/POST/PUT/DELETE /api/distritos` | `DistritoController` | ✅ OK |
| Empresas | `GET/POST/PUT/DELETE /api/empresas` | `EmpresaController` | ✅ OK |

**Pendientes:**
- [ ] Verificar que todos los DTOs `*Request` coinciden con payloads frontend
- [ ] Distritos: frontend espera `/api/distritos` para select en empleado
- [ ] Empleados usa catálogos: `/api/cargos`, `/api/contratos`, `/api/tipos-identidad`

---

### 🔴 MÓDULO 9: SEGURIDAD - ROLES Y PERMISOS
**Frontend:** `seguridad/roles.js`, `seguridad/permisos.js`, `seguridad/roles.html`, `seguridad/permisos.html`  
**Backend:** `RolController`, `PermisoController`

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Listar roles | `GET /api/roles` | ✅ `RolController.listar()` | **OK** | - |
| Crear rol | `POST /api/roles` | ✅ `RolController.crear()` | **OK** | Payload: `{nRol, descripcion, nivel}` |
| Editar rol | `PUT /api/roles/{id}` | ✅ `RolController.actualizar()` | **OK** | - |
| Cambiar estado | `PATCH /api/roles/{id}/estado` | ✅ `RolController.estado()` | **OK** | Payload: `{estado: "1"/"0"}` |
| Matriz permisos | `GET /api/permisos/matriz` | ✅ `PermisoController.matriz()` | **OK** | Devuelve `{roles[], modulos[{permisos[]}]}` |
| Guardar matriz | `PUT /api/permisos/matriz` | ✅ `PermisoController.guardar()` | **OK** | Payload: `{cambios:[{idRol,idPermiso,concedido}]}` |

**Pendientes:**
- [ ] Verificar permisos requeridos: `@RequierePermiso("SEG_ROL")` en ambos controllers
- [ ] Frontend filtra tabs por permisos `MAN_PRODUCTO`, `MAN_CLIENTE`, etc.

---

### 🔴 MÓDULO 10: SEGURIDAD - USUARIOS
**Frontend:** `seguridad/usuarios.js`, `seguridad/usuarios.html`  
**Backend:** `UsuarioController`, `TipoUsuarioController`, `RolController` (para listar roles), `EmpleadoController` (para select empleado)

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Listar usuarios | `GET /api/usuarios` | ✅ `UsuarioController.listar()` | **OK** | - |
| Crear usuario | `POST /api/usuarios` | ✅ `UsuarioController.crear()` | **OK** | Payload complejo |
| Editar usuario | `PUT /api/usuarios/{id}` | ✅ `UsuarioController.actualizar()` | **OK** | - |
| Desactivar usuario | `DELETE /api/usuarios/{id}` | ✅ `UsuarioController.desactivar()` | **OK** | - |
| Tipos usuario | `GET /api/usuarios/tipos` | ✅ `UsuarioController.listarTipos()` | **OK** | - |
| Roles para asignar | `GET /api/usuarios/roles` | ✅ `UsuarioController.listarRoles()` | **OK** | - |
| Empleados sin usuario | `GET /api/empleados` | ✅ `EmpleadoController.listar()` | **OK** | Frontend filtra ocupados |

**Payload Usuario (crear):**
```json
{
  "idTipoUsuario": 1,
  "idEmpleado": 5,
  "logeo": "nuevo_user",
  "clave": "password123",
  "idsRol": [2, 3]
}
```

**Pendientes:**
- [ ] Verificar `UsuarioRequest` DTO campos obligatorios
- [ ] Validar que empleado no tenga usuario ya asignado (backend)
- [ ] Hash de contraseña en servicio (BCrypt)

---

### 🔴 MÓDULO 11: SEGURIDAD - EMPLEADOS
**Frontend:** `seguridad/empleados.js`, `seguridad/empleados.html`  
**Backend:** `EmpleadoController`, `TipoIdentidadController`, `CargoController`, `ContratoController`, `DistritoController`, `PersonaController` (DNI)

| Función | Endpoint Frontend | Backend | Estado | Acción |
|---------|-------------------|---------|--------|--------|
| Listar empleados (paginado) | `GET /api/empleados?page=0&size=20` | ✅ `EmpleadoController.listar()` | **OK** | Devuelve `Page<EmpleadoDto>` |
| Obtener empleado | `GET /api/empleados/{id}` | ✅ `EmpleadoController.obtener()` | **OK** | - |
| Crear empleado | `POST /api/empleados` | ✅ `EmpleadoController.crear()` | **OK** | Payload anidado `persona{...}` |
| Editar empleado | `PUT /api/empleados/{id}` | ✅ `EmpleadoController.actualizar()` | **OK** | - |
| Desactivar | `DELETE /api/empleados/{id}` | ✅ `EmpleadoController.desactivar()` | **OK** | - |
| Catálogo tipos doc | `GET /api/tipos-identidad` | ✅ `TipoIdentidadController.listar()` | **OK** | Fallback hardcoded en frontend |
| Catálogo cargos | `GET /api/cargos` | ✅ `CargoController.listar()` | **OK** | Fallback hardcoded |
| Catálogo contratos | `GET /api/contratos` | ✅ `ContratoController.listar()` | **OK** | Fallback hardcoded |
| **Consultar DNI (SUNAT)** | `GET /api/personas/consultar-dni/{dni}` | ✅ `PersonaController.consultarDni()` | ⚠️ **REQUIERE FACTILIZA_TOKEN** | Configurar en Render |

**CRÍTICO - FACTILIZA:**
- `application-prod.properties:53-56` requiere `FACTILIZA_API_URL` y `FACTILIZA_API_TOKEN`
- Sin token → 401 Unauthorized (error actual: DNI 71813429)
- Endpoint excluido de API Key (`WebConfig:27`) pero **SÍ requiere token Factiliza**

**Pendientes:**
- [ ] Configurar `FACTILIZA_API_TOKEN` en Render Environment Variables
- [ ] Verificar `PersonaController.consultarDni()` maneja errores Factiliza
- [ ] Catálogo distritos: `/api/distritos` (para select dirección)

---

### 🔴 MÓDULO 12: SEGURIDAD - AUDITORÍA
**Frontend:** `seguridad/auditoria.js`, `seguridad/auditoria.html` (parte de reportes)  
**Backend:** `AuditoriaController`

| Función | Endpoint Frontend | Backend | Estado |
|---------|-------------------|---------|--------|
| Listar auditoría | `GET /api/auditoria` | ✅ `AuditoriaController.listar()` | **OK** |
| Filtros fecha | Params `fechaInicio`, `fechaFin` | ❌ **NO IMPLEMENTADO** | **FALTA BACKEND** |

**Pendientes:**
- [ ] Agregar parámetros fecha a `AuditoriaController.listar()`
- [ ] Agregar paginación (frontend espera lista completa)
- [ ] Filtrar por módulo, acción, usuario

---

### 🟡 MÓDULO 13: REPORTES
**Frontend:** `reportes/reportes.js`, `reportes/reportes.html`  
**Backend:** `ReporteController` (parcial), Mock data habilitado (`MOCK_ENABLED=true`)

| Reporte | Endpoint Frontend | Backend Real | Mock | Estado |
|---------|-------------------|--------------|------|--------|
| Resumen General | `GET /api/ventas`, `/api/compras`, `/api/aperturas-caja` | ✅ | Sí | **OK** |
| Ventas | `GET /api/ventas` | ✅ | Sí | **OK** |
| Compras | `GET /api/compras` | ✅ | Sí | **OK** |
| Caja | `GET /api/aperturas-caja` | ✅ | Sí | **OK** |
| Créditos | `GET /api/ventas` (filtra saldo>0) | ✅ | Sí | **OK** |
| Inventario Stock | `GET /api/productos` | ✅ | Sí | **OK** |
| Kardex | `GET /api/movimientos-inventario` | ✅ | Sí | **OK** |
| Empleados | `GET /api/empleados` | ✅ | Sí | **OK** |
| Auditoría | `GET /api/auditoria` | ✅ | Sí (usuarios) | **OK** |
| Exportar CSV | Solo frontend | - | - | **OK** (client-side) |

**IMPORTANTE:** Frontend tiene `MOCK_ENABLED=true` (línea 14) - **usa datos simulados si backend falla (404/500)**. Para producción: **cambiar a `false`**.

**Pendientes:**
- [ ] Cambiar `MOCK_ENABLED = false` en producción
- [ ] Endpoints específicos de reportes: `/api/reportes/ventas/resumen`, `/api/reportes/ventas/por-dia` (ya corregidos)
- [ ] Reporte compras/resumen (existe en backend, no usado en frontend)
- [ ] Filtros de fecha en auditoría (backend faltante)

---

## ENDPOINTS FALTANTES / INCOMPLETOS (BACKEND)

| # | Endpoint | Módulo | Prioridad | Descripción |
|---|----------|--------|-----------|-------------|
| 1 | `GET /api/auditoria?fechaInicio=&fechaFin=` | Auditoría | **ALTA** | Filtros fecha + paginación |
| 2 | `POST /api/pagos-cuenta` | Créditos | **ALTA** | Registrar abonos (existe controller, falta UI) |
| 3 | `GET /api/pagos-cuenta?ventaId=` | Créditos | **ALTA** | Historial cobros por venta |
| 4 | `GET /api/personas` | Proveedores/Empleados | **MEDIA** | Para crear persona desde DNI/RUC |
| 5 | `GET /api/distritos` | Empleados | **MEDIA** | Select distrito en modal empleado |
| 6 | `GET /api/movimientos-caja` | Caja | **MEDIA** | Movimientos ingreso/egreso caja |
| 7 | `POST /api/movimientos-caja` | Caja | **MEDIA** | Registrar movimiento caja |
| 8 | `GET /api/boletas`, `GET /api/facturas` | Ventas | **BAJA** | Listar comprobantes emitidos |

---

## CONFIGURACIÓN PRODUCCIÓN (RENDER) - CHECKLIST

### Variables de Entorno Obligatorias
```bash
# Base de datos (Supabase/PostgreSQL)
DB_URL=jdbc:postgresql://host:5432/db?sslmode=require
DB_USERNAME=postgres
DB_PASSWORD=xxx

# API Key (header X-API-Key)
CODIGO_API=tu_api_key_segura_aqui

# CORS (dominio Vercel exacto)
CORS_ORIGINS=https://bodega-tia-martha-frontend.vercel.app

# Factiliza (DNI/RUC)
FACTILIZA_API_URL=https://api.factiliza.com/v1
FACTILIZA_API_TOKEN=eyJhbGciOiJIUzI1NiIs...  # TU TOKEN REAL
FACTILIZA_API_PATH_DNI=/dni/info/
FACTILIZA_API_PATH_RUC=/ruc/info/
```

### Verificaciones Pre-Deploy
- [ ] `spring.profiles.active=prod` en Render
- [ ] `server.forward-headers-strategy=framework` (proxy Render)
- [ ] `spring.jpa.hibernate.ddl-auto=validate` (no crea tablas)
- [ ] Migraciones BD aplicadas (`Basededatos.sql` en Supabase)
- [ ] Frontend `config.js`: `URL_PRODUCCION` apunta a Render URL correcta

---

## PLAN DE ACCIÓN SEMANAL (3-5 DÍAS)

### DÍA 1: CRÉDITOS + FACTILIZA (Crítico)
- [ ] **Mañana**: Configurar `FACTILIZA_API_TOKEN` en Render + redeploy
- [ ] **Tarde**: Implementar UI "Registrar Cobro" en `creditos.html/js`
  - Modal con: monto, método pago, fecha, observación
  - Conectar `POST /api/cuentas-cobrar/venta/{idVenta}`
  - Implementar `cargarCobros()` real

### DÍA 2: AUDITORÍA + REPORTES
- [ ] Backend: Agregar filtros fecha/paginación a `AuditoriaController`
- [ ] Frontend: Cambiar `MOCK_ENABLED = false` en `reportes.js`
- [ ] Probar endpoints `/api/reportes/ventas/resumen` y `/por-dia` en prod

### DÍA 3: CAJA + INVENTARIO + VENTAS/COMPROBANTES
- [ ] Caja: UI movimientos ingreso/egreso (conceptos caja)
- [ ] Inventario: Filtros fecha kardex + alertas stock
- [ ] Ventas: Pestaña "Comprobantes" listar boletas/facturas emitidas

### DÍA 4: MANTENIMIENTO + VALIDACIONES
- [ ] Verificar todos los DTOs `*Request` coinciden con payloads frontend
- [ ] Validaciones backend: stock antes de venta, empleado único, etc.
- [ ] Catálogos distritos/provincias para empleado

### DÍA 5: TESTING E2E + DOCUMENTACIÓN
- [ ] Pruebas completas: Login → Dashboard → Ventas → Compras → Caja → Créditos → Reportes
- [ ] Verificar permisos por rol (admin, cajero, almacenero)
- [ ] Documentar endpoints en `SWAGGER` o `POSTMAN` collection

---

## ARCHIVOS CLAVE A MODIFICAR

### Backend (Spring Boot)
```
src/main/java/com/bodeguita/bodeguita_backend/
├── seguridad/controller/AuditoriaController.java      # +filtros fecha
├── creditos/controller/CuentaCobrarController.java    # verificar
├── creditos/controller/PagoCuentaController.java      # verificar
├── mantenimiento/controller/PersonaController.java    # Factiliza errors
├── mantenimiento/service/EmpleadoService.java         # validaciones
└── config/WebConfig.java                              # verificar CORS exclusiones
```

### Frontend (Vanilla JS)
```
bodeguita-main/
├── creditos/creditos.js          # +modal cobro, +cargarCobros()
├── creditos/creditos.html        # +modal HTML
├── reportes/reportes.js          # MOCK_ENABLED = false
├── ventas/ventas.js              # +pestaña comprobantes
├── caja/caja.js                  # +movimientos caja
├── inventario/inventario.js      # +filtros fecha kardex
├── seguridad/empleados.js        # verificar catálogos
└── assets/config.js              # verificar URL_PRODUCCION
```

---

## COMANDOS ÚTILES

```bash
# Backend - Compilar y test
cd bodeguita-backend-main
./mvnw clean compile
./mvnw test

# Backend - Ejecutar local (perfil local = H2)
SPRING_PROFILES_ACTIVE=local ./mvnw spring-boot:run

# Backend - Ejecutar prod (requiere vars de entorno)
SPRING_PROFILES_ACTIVE=prod DB_URL=... DB_USERNAME=... DB_PASSWORD=... \
  CODIGO_API=... FACTILIZA_API_TOKEN=... ./mvnw spring-boot:run

# Ver logs Render
# En dashboard Render → Logs → Live tail

# Frontend - Deploy Vercel (auto en push a main)
git add . && git commit -m "fix: ..." && git push origin main
```

---

## MÉTRICAS DE ÉXITO

| KPI | Objetivo |
|-----|----------|
| Login exitoso | 100% |
| Dashboard carga KPIs + gráfico | < 3 seg |
| Registrar venta completa | < 2 seg |
| Registrar compra completa | < 2 seg |
| Aperturar/cerrar caja | < 1 seg |
| Registrar cobro crédito | < 2 seg |
| Consultar DNI (Factiliza) | < 5 seg |
| Exportar CSV reportes | < 1 seg |
| 0 errores 400/401/500 en producción | ✅ |

---

**Última actualización:** 2026-11-07  
**Versión:** 1.0 - Plan de habilitación funcional completo  
**Responsable:** Equipo Bodega Tía Martha