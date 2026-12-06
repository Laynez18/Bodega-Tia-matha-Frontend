# MANUAL DE USUARIO
## Sistema de gestión comercial Bodega Tía Martha

**Institución:** [COMPLETAR NOMBRE DE LA INSTITUCIÓN]  
**Facultad o escuela:** [COMPLETAR]  
**Carrera profesional:** [COMPLETAR]  
**Asignatura:** [COMPLETAR]  
**Docente:** [COMPLETAR]  
**Autores e integrantes:** [COMPLETAR NOMBRES Y CÓDIGOS]  
**Periodo académico y sección:** [COMPLETAR]  
**Ciudad y país:** [COMPLETAR]  
**Fecha de entrega:** [COMPLETAR]  
**Versión documental:** 1.0 — BOD-DOC-01  
**Fecha de corte de la información:** 5 de diciembre de 2026  
**Responsable de aprobación:** [COMPLETAR]

---

## Índice

1. [Introducción](#1-introducción)
2. [Objetivo del sistema](#2-objetivo-del-sistema)
3. [Requisitos de acceso](#3-requisitos-de-acceso)
4. [Inicio y cierre de sesión](#4-inicio-y-cierre-de-sesión)
5. [Navegación general](#5-navegación-general)
6. [Dashboard](#6-dashboard)
7. [Seguridad](#7-seguridad)
8. [Inventario](#8-inventario)
9. [Compras](#9-compras)
10. [Ventas](#10-ventas)
11. [Créditos](#11-créditos)
12. [Caja](#12-caja)
13. [Reportes](#13-reportes)
14. [Solución de problemas frecuentes](#14-solución-de-problemas-frecuentes)
15. [Glosario](#15-glosario)
16. [Capturas y preparación de la entrega](#16-capturas-y-preparación-de-la-entrega)
17. [Fuentes y datos por confirmar](#17-fuentes-y-datos-por-confirmar)

Al convertir el documento a Word, actualizar el índice automático y la numeración de páginas. Los números de las capturas son referencias editoriales, no imágenes ya producidas.

---

## 1. Introducción

El presente manual explica el uso del sistema Bodega Tía Martha para organizar la información comercial de una bodega: productos, proveedores, compras, ventas, clientes, créditos, caja y accesos del personal. Está dirigido al propietario, responsables de administración, cajeros y personal autorizado, sin exigir conocimientos de programación.

Las instrucciones corresponden a la documentación vigente y a comprobaciones estáticas puntuales del código. En esta intervención no se ingresó al sistema, no se efectuaron operaciones reales ni se verificó el entorno publicado. Por ello, una función descrita como implementada no se considera automáticamente disponible en la dirección de acceso del establecimiento.

### 1.1. Estado y alcance de la edición

| Área | Evidencia al corte | Consecuencia para el usuario |
|---|---|---|
| Inventario y presentaciones | Operatividad confirmada anteriormente por el responsable | Conservar el flujo existente; respetar permisos y restricciones de existencias |
| Compras y proveedores | Aprobación funcional comunicada por el responsable | No equivale a verificación de todos los errores o casos simultáneos |
| Ventas, clientes, escáner de celular y QR Yape | Funcionamiento comunicado por el responsable | Las correcciones posteriores pueden requerir publicación; versión exacta no confirmada |
| Créditos, deudas y abonos | Autorización e historiales comunicados como funcionales | «A cuenta» presenta una incidencia intermitente de causa desconocida |
| Caja | Operatividad comunicada por el responsable | Validaciones financieras exhaustivas y versión exacta no certificadas aquí |
| Seguridad consolidada | IMPLEMENTADO, EN VALIDACIÓN; sin despliegue confirmado | Procedimientos sujetos a instalación y aprobación del responsable técnico |
| Dashboard y nueve reportes nuevos | IMPLEMENTADO, EN VALIDACIÓN; no desplegado según estado vigente | Utilizar estos apartados cuando se publique y habilite la versión correspondiente |
| Control avanzado de vencimientos y motor nuevo de Inventario | Ampliación aplazada; motor desactivado | No se ofrece como administración avanzada terminada; las protecciones existentes se mantienen |

La aplicación no se presenta como pasarela bancaria, sistema de facturación electrónica SUNAT, PWA ni APK terminada. No se documenta Izipay como medio de cobro disponible.

### 1.2. Cómo utilizar los procedimientos

Cada procedimiento indica propósito, requisitos previos, pasos, resultado esperado y advertencias. Si una acción no aparece, no intente habilitarla mediante enlaces alternativos: solicite revisión de permisos y versión al administrador.

Los ejemplos de importes son ilustrativos, no resultados de pruebas. Los datos definitivos son los que confirma el servidor. Ante una operación financiera sin resultado claro, consulte el registro antes de repetirla.

## 2. Objetivo del sistema

Centralizar el registro y consulta de las actividades de la bodega, mejorar la trazabilidad de mercancías y dinero, reducir duplicidades y proporcionar información para decisiones operativas.

En particular, permite:

- Mantener productos y sus presentaciones comerciales.
- Registrar proveedores, órdenes y recepciones.
- Registrar ventas con efectivo, Yape confirmado manualmente o crédito autorizado.
- Consultar clientes, deudas y abonos.
- Administrar turnos y movimientos de caja.
- Restringir operaciones mediante usuarios, roles y permisos.
- Consultar indicadores y reportes cuando su versión esté habilitada.

El sistema no sustituye el conteo físico, la comprobación bancaria, la revisión de documentos externos ni las obligaciones tributarias del establecimiento.

## 3. Requisitos de acceso

Se necesita un equipo con navegador actualizado, conexión al sistema y cookies y JavaScript habilitados. La dirección oficial de acceso será **[CONFIRMAR URL DEL FRONTEND]**. No se utiliza una dirección de archivos del equipo ni se abre directamente un archivo HTML.

El administrador debe entregar una cuenta activa y los permisos apropiados. La cuenta no debe compartirse. Para vender, cobrar abonos o registrar movimientos se requiere además un turno propio vigente de caja.

### 3.1. Recursos opcionales

| Recurso | Utilidad y condición |
|---|---|
| Lector USB | Introduce el código como teclado; para el agregado automático en Ventas debe terminar con Enter |
| Celular con Barcode to PC | Envía lecturas al equipo como teclado, una vez configurado externamente |
| Cámara del navegador | Captura de código de fabricante en Inventario, solo con soporte y autorización de cámara |
| Impresora | Impresión de comprobantes internos y etiquetas desde las opciones disponibles |
| Aplicación o acceso del responsable a Yape | Comprobar realmente el ingreso antes de confirmar la venta |
| Excel o aplicación compatible con XML de hoja de cálculo | Abrir la exportación Excel XML 2003; no es un archivo XLSX |
| Lector PDF | Abrir comprobantes y reportes descargados |

No se garantiza compatibilidad de cámara con todos los navegadores. El uso web desde celular no significa que exista una aplicación APK o una modalidad sin conexión.

## 4. Inicio y cierre de sesión

### 4.1. Iniciar sesión

**Propósito:** ingresar con una identidad autorizada.

**Requisitos previos:** dirección correcta, usuario y contraseña entregados por el administrador; cuenta y empleado asociado habilitados cuando corresponda.

1. Abra la dirección oficial del sistema.
2. En **Iniciar sesión**, escriba **Usuario** y **Contraseña**.
3. En un equipo compartido, deje desmarcada la opción **Recordar usuario y contraseña (gestor de Edge)**.
4. Pulse **Ingresar**.
5. Espere la carga de la pantalla y compruebe que corresponda a su cuenta y accesos.

**Resultado esperado:** sesión iniciada y navegación disponible de acuerdo con los permisos.

**Advertencias:** la opción de recordar utiliza el gestor del navegador; no es una garantía de acceso permanente. No guarde contraseñas en equipos de uso público. Un mensaje de credenciales incorrectas requiere revisión, no creación de otra cuenta por iniciativa propia.

> **[CAPTURA 01 PENDIENTE]** Pantalla real «Iniciar sesión», con los campos vacíos, la opción de recordar y el botón «Ingresar». No mostrar credenciales.

### 4.2. Cerrar sesión

**Propósito:** terminar el acceso al finalizar la atención.

**Requisitos previos:** operaciones financieras confirmadas o revisadas; no dejar un envío con resultado incierto.

1. Compruebe que terminó o aclaró cualquier venta o abono en curso.
2. Abra el menú de la cuenta.
3. Seleccione **Cerrar sesión**.
4. Compruebe el retorno a la pantalla de ingreso.

**Resultado esperado:** acceso autenticado finalizado.

**Advertencias:** cerrar sesión no cierra el turno de caja. La interfaz contempla salida por inactividad de 15 minutos; el servidor productivo configura una caducidad de sesión de 30 minutos. No dependa de estos tiempos para proteger un equipo desatendido. Los cambios de contraseña, estado, roles o permisos pueden exigir ingresar nuevamente.

## 5. Navegación general

### 5.1. Acceder a un módulo y consultar listados

**Propósito:** localizar las tareas permitidas y revisar información.

**Requisitos previos:** sesión activa y permisos del módulo.

1. Abra el grupo correspondiente en el menú lateral; en pantallas pequeñas utilice **Menú**.
2. Seleccione el apartado: Inicio, Seguridad, Inventario, Compras, Ventas, Créditos, Caja o Reportes.
3. Espere la finalización de la carga. Una zona con error no representa ausencia de registros.
4. Use los filtros de la pantalla. Cuando exista **Aplicar filtros**, púlselo.
5. Recorra las páginas con **Anterior** y **Siguiente** cuando estén disponibles.
6. Utilice **Limpiar filtros** para regresar a los criterios iniciales de las vistas que lo incluyen.

**Resultado esperado:** registros correspondientes al módulo y a los criterios seleccionados.

**Advertencias:** no todos los listados tienen el mismo formato de paginación. Inventario, Compras, Ventas/Créditos y Reportes disponen de consultas paginadas; algunas búsquedas de Movimientos de Caja solo filtran la página cargada. Los contadores globales deben interpretarse según la indicación de cada pantalla, no contando filas visibles.

> **[CAPTURA 02 PENDIENTE]** Menú lateral compartido desplegado, con los módulos autorizados y el menú de cuenta; anonimizar el nombre si corresponde.

### 5.2. Reconocer estados y mensajes

«Cargando» o una estructura provisional indica que todavía se está consultando. «Sin resultados» indica que la consulta finalizó sin coincidencias para los filtros aplicados. «Sin permiso» exige revisión administrativa. Un valor desconocido no equivale a cero.

En formularios extensos, desplácese dentro del contenido para revisar todos los campos. No cierre una ventana financiera bloqueada por un envío pendiente. Si el sistema advierte que el resultado es incierto, siga el procedimiento de la sección 14.

## 6. Dashboard

### 6.1. Consultar la situación general

**Propósito:** revisar indicadores operativos sin modificar operaciones.

**Requisitos previos:** versión BOD-DASH-REP-01 publicada y permisos para las fuentes de cada bloque.

1. Abra **Inicio → Dashboard**.
2. Revise ventas, cantidad de ventas, ticket promedio y rentabilidad, observando su origen.
3. Consulte productos con stock bajo o cero, deuda y vencimientos crediticios.
4. Revise las series de siete días, compras pendientes, caja/cajero y actividad reciente que su cuenta pueda consultar.
5. Observe la hora de actualización de cada bloque.
6. Pulse **Actualizar** cuando necesite una consulta nueva.

**Resultado esperado:** bloques independientes con información del servidor, su hora y, si corresponde, avisos de falta de permiso, vacío o error.

**Advertencias:** el Dashboard no se actualiza continuamente de forma automática. Un bloque fallido no invalida necesariamente los demás. La actividad reciente procede de operaciones comerciales y no sustituye Auditoría. La ganancia puede ser estimada; no equivale a utilidad neta. Los avisos de vencimiento aquí descritos incluyen créditos, no una administración avanzada de caducidad de productos.

> **[CAPTURA 03 PENDIENTE]** Dashboard real de la versión nueva, con horas por bloque, indicadores y control «Actualizar»; evitar datos personales.

## 7. Seguridad

Esta sección corresponde a la consolidación implementada y EN VALIDACIÓN. Su disponibilidad requiere que el responsable técnico confirme instalación, permisos y publicación. Registrar un empleado, crear su usuario y asignar un rol son acciones distintas.

### 7.1. Registrar y mantener empleados

**Propósito:** conservar los datos de las personas que trabajan en la bodega.

**Requisitos previos:** permiso de administración de usuarios/empleados; datos identificatorios y catálogos laborales disponibles.

1. Abra **Seguridad → Empleados** y revise el listado.
2. Pulse **Nuevo Empleado**.
3. Complete tipo y número de documento. Para DNI, la consulta externa disponible permite recuperar datos; si falla, complete los datos manualmente.
4. Revise nombres y apellidos antes de continuar.
5. Complete la información laboral que corresponda: cargo, contrato, salario, turno y fecha de ingreso conocida.
6. Abra los datos adicionales solo si necesita consignarlos. Seleccione opciones reales de los catálogos.
7. Guarde y compruebe el registro en la lista.
8. Para corregir datos, use la acción de edición de la fila. Para retirar al empleado de la operación, use la baja disponible y confirme.

**Resultado esperado:** empleado registrado o actualizado; la baja es lógica y conserva antecedentes.

**Advertencias:** no invente fecha de ingreso para completar históricos. Un documento duplicado requiere revisión. No se permite desactivar la identidad laboral de una cuenta privilegiada protegida. La consulta DNI no crea el empleado por sí sola.

> **[CAPTURA 04 PENDIENTE]** Listado real de Empleados, incluyendo estado y acciones, con información anonimizada.  
> **[CAPTURA 05 PENDIENTE]** Formulario de Empleado de la versión consolidada, mostrando identificación, información laboral y fecha de ingreso sin datos personales reales.

### 7.2. Crear, editar y activar usuarios

**Propósito:** proporcionar acceso individual al sistema.

**Requisitos previos:** permiso administrativo; empleado disponible si se asociará; tipo y roles reales configurados.

1. Abra **Seguridad → Usuarios**.
2. Abra el formulario de nuevo usuario.
3. Busque el empleado por DNI o nombre; si no aparece inicialmente, utilice la búsqueda remota.
4. Complete el nombre de usuario y el tipo solicitado.
5. Introduzca y confirme la contraseña, con una longitud de 8 a 100 caracteres.
6. Seleccione únicamente los roles que el sistema permita asignar.
7. Guarde y compruebe el usuario.
8. Para actualizarlo, use **Editar**. Para cambiar su disponibilidad, utilice **Activar** o **Desactivar**, según el estado mostrado.

**Resultado esperado:** cuenta registrada o modificada con sus asociaciones y estado.

**Advertencias:** tipo de usuario y rol no son equivalentes. Un empleado no admite otra cuenta solo porque la anterior esté inactiva. Una opción de rol bloqueada no debe retirarse arbitrariamente de una cuenta histórica. No se autoriza administrar la propia jerarquía ni cuentas privilegiadas fuera de la política del servidor.

### 7.3. Restablecer una contraseña

**Propósito:** asignar una contraseña nueva sin conocer ni consultar la anterior.

**Requisitos previos:** permiso administrativo, identidad verificada y cuenta no protegida contra esa operación.

1. Localice la cuenta en **Usuarios**.
2. Seleccione **Restablecer contraseña**.
3. Complete y confirme la nueva contraseña.
4. Guarde y comuníquela por un canal privado autorizado.
5. Solicite al afectado que vuelva a iniciar sesión.

**Resultado esperado:** contraseña sustituida y sesiones anteriores invalidadas en su siguiente solicitud.

**Advertencias:** el sistema no muestra la contraseña actual. No incluya contraseñas en capturas, mensajes de soporte ni documentos académicos.

> **[CAPTURA 06 PENDIENTE]** Pantalla real de Usuarios con estados y acciones de editar, activar/desactivar y restablecer contraseña; no abrir campos con una contraseña escrita.

### 7.4. Administrar roles

**Propósito:** organizar conjuntos de responsabilidades.

**Requisitos previos:** permiso de roles y capacidad administrativa suficiente.

1. Abra **Seguridad → Roles**.
2. Abra el formulario de alta e indique nombre, descripción y nivel.
3. Seleccione un nivel válido: 1 superior, 2 operativo o 3 restringido.
4. Guarde.
5. Configure los permisos posteriormente en **Permisos**.
6. Para editar o cambiar el estado de un rol, use las acciones permitidas del listado.

**Resultado esperado:** rol disponible conforme a la jerarquía; los nuevos roles nacen sin permisos.

**Advertencias:** un administrador ordinario solo administra niveles inferiores y no delega capacidades que no posee. El rol crítico ADMINISTRADOR tiene protecciones específicas. No se desactiva un rol con usuarios vigentes ni se borra físicamente por este procedimiento.

> **[CAPTURA 07 PENDIENTE]** Listado y formulario real de Roles con nombre, descripción y nivel.

### 7.5. Asignar permisos

**Propósito:** habilitar solo las acciones necesarias para un rol.

**Requisitos previos:** permiso para administrar roles y autoridad para delegar cada capacidad.

1. Abra **Seguridad → Permisos**.
2. Seleccione un solo rol.
3. Revise los grupos funcionales y marque o desmarque las operaciones existentes.
4. Compruebe las operaciones especiales por separado; una selección parcial puede mostrarse con estado intermedio.
5. Guarde las diferencias.
6. Informe a los usuarios afectados que deben iniciar sesión nuevamente.

**Resultado esperado:** cambios del rol elegido guardados, sin alterar otros roles.

**Advertencias:** una casilla no crea una función nueva. No se obtiene privilegio de superadministrador mediante esta matriz. Ante un error se conservan los cambios pendientes; revise el mensaje antes de reenviar.

### 7.6. Gestión excepcional de superadministradores

**Propósito:** conceder o revocar la capacidad privilegiada independiente.

**Requisitos previos:** función instalada y usuario ya reconocido por el servidor como superadministrador; autorización organizativa.

1. Acceda a la sección privilegiada de **Permisos**, solo si aparece para su cuenta.
2. Seleccione otro usuario activo para la concesión, o la relación correspondiente para revocarla.
3. Introduzca su propia contraseña para confirmar la acción.
4. Confirme y revise el resultado.

**Resultado esperado:** concesión o revocación auditada.

**Advertencias:** no se permite autoelevación ni autorrevocación. El primer nombramiento es una tarea técnica separada y autorizada, no un botón de registro ordinario. El privilegio no evita restricciones de caja, stock o crédito.

> **[CAPTURA 08 PENDIENTE]** Matriz real de Permisos con un rol seleccionado y grupos funcionales; si se incluye gestión privilegiada, hacerlo sin contraseña ni información sensible.

### 7.7. Consultar auditoría

**Propósito:** revisar las acciones que efectivamente quedaron registradas.

**Requisitos previos:** permiso de Auditoría y fuentes de registro disponibles.

1. Abra **Seguridad → Auditoría**.
2. Indique búsqueda, módulo, acción y fechas cuando necesite acotar la consulta.
3. Revise usuario, empleado, módulo, acción, detalle y metadatos disponibles.
4. Recorra las páginas para consultar otros resultados.

**Resultado esperado:** eventos registrados que cumplen los filtros, incluidos actores actualmente inactivos cuando existan.

**Advertencias:** la cobertura comercial ampliada depende de una migración pendiente de confirmación. No se reconstruyen eventos anteriores ni actor, IP o equipo ausentes. Un espacio vacío no demuestra que no ocurrió una acción. Es una vista de lectura, no de modificación de eventos.

> **[CAPTURA 09 PENDIENTE]** Auditoría real con filtros y siete columnas, usando registros anonimizados.

## 8. Inventario

La navegación actual presenta **Productos, Presentaciones, Categorías, Subcategorías y Marcas**. Las existencias y ajustes se gestionan desde Productos. No se instruye al usuario a buscar un submenú avanzado de Lotes o de Unidades que fue retirado de la navegación.

### 8.1. Consultar productos

**Propósito:** localizar artículos, precios y existencias.

**Requisitos previos:** permiso de lectura de Inventario.

1. Abra **Inventario → Productos**.
2. Busque por nombre o códigos y combine los filtros disponibles.
3. Revise estado, clasificación, precio y stock.
4. Use las páginas para recorrer los resultados.
5. Abra la consulta de una fila para revisar su información.
6. Si cuenta con autorización, utilice **Exportar todos los filtrados** para descargar el CSV del conjunto completo.

**Resultado esperado:** listado filtrado del servidor y detalle del producto.

**Advertencias:** actualmente el stock operativo procede del saldo global. No lo interprete como disponibilidad conciliada de múltiples almacenes. Los costos requieren permiso adicional; un costo o precio desconocido no debe suponerse cero.

> **[CAPTURA 10 PENDIENTE]** Productos con búsqueda, filtros, contadores, paginación y acciones.

### 8.2. Registrar o editar un producto

**Propósito:** mantener el catálogo comercial.

**Requisitos previos:** permiso de crear o editar; categoría activa; permisos adicionales para precio, costo o inicial cuando se incluyan.

1. En **Productos**, pulse **Registrar**, o **Editar** en la fila correspondiente.
2. Complete **Nombre** y, si corresponde, **Descripción**.
3. Busque y seleccione la categoría; seleccione subcategoría compatible y marca cuando corresponda.
4. Registre el código del fabricante si lo conoce, conservando ceros y caracteres.
5. Indique el stock mínimo en unidades enteras.
6. Revise el indicador de **Unidad base: Unidad · factor 1 · cantidades enteras**.
7. Complete precio de venta con IGV incluido y costo solo si los campos están autorizados y conoce sus valores.
8. En un alta, consigne stock inicial únicamente si procede y tiene costo y autorización.
9. Seleccione una imagen si la necesita y guarde.
10. Compruebe el registro confirmado en el listado.

**Resultado esperado:** producto creado o actualizado; código interno generado automáticamente en el alta.

**Advertencias:** kg, g, L y ml pueden describir contenido, pero las existencias operativas son unidades enteras. Un producto sin precio aprobado no queda habilitado para venderse. No cambie el control de vencimiento para evitar un rechazo; con historia o stock puede requerir revisión. El stock inicial no sustituye la recepción de una compra y puede bloquearse por datos distribuidos o lotes no conciliados.

> **[CAPTURA 11 PENDIENTE]** Formulario real de producto con identificación, clasificación, precios, existencias y leyenda de Unidad fija.

### 8.3. Cambiar precio o estado

**Propósito:** actualizar condiciones comerciales sin borrar antecedentes.

**Requisitos previos:** permiso específico y producto revisado.

1. Localice el producto.
2. Para precio, pulse **Precio**, introduzca el importe final con IGV incluido y guarde.
3. Para estado, seleccione **Desactivar** o **Reactivar**, según corresponda.
4. Revise la confirmación y el dato actualizado.

**Resultado esperado:** precio o estado actualizado con trazabilidad.

**Advertencias:** no se desactiva un producto con existencias, reservas o lotes con cantidad. Si otro usuario modificó el registro, vuelva a consultar antes de intentar guardar. Cambiar un precio actual no modifica comprobantes pasados.

> **[CAPTURA 12 PENDIENTE]** Ventana real de cambio de precio de un producto, sin información financiera sensible.

### 8.4. Usar fotografías y etiquetas

**Propósito:** identificar visualmente productos y facilitar lectura de códigos.

**Requisitos previos:** permiso de producto; archivo JPG, PNG o WebP de hasta 4 MB; servicio de imágenes configurado.

1. Abra el formulario del producto.
2. Cargue el archivo o utilice **Elegir de la biblioteca**.
3. Revise la vista previa; seleccione la imagen y guarde el producto para asociarla.
4. Use **Sin fotografía** si desea retirar la asociación, y guarde.
5. Desde la fila del producto, pulse **Etiqueta**.
6. Utilice **Descargar SVG** o **Imprimir**, según necesite.

**Resultado esperado:** fotografía asociada o etiqueta del código interno disponible.

**Advertencias:** cargar una imagen no equivale a guardar el producto. Retirar la asociación no borra automáticamente el archivo remoto. La etiqueta debe probarse con el lector real antes de utilizarla en operación.

> **[CAPTURA 13 PENDIENTE]** Editor real de fotografía con vista previa y biblioteca, sin archivos privados.  
> **[CAPTURA 14 PENDIENTE]** Ventana real de Etiqueta, código interno y acciones de descarga SVG e impresión.

### 8.5. Registrar presentaciones comerciales

**Propósito:** vender un mismo producto por Unidad o agrupaciones con precio propio.

**Requisitos previos:** producto y base válidos; permiso de presentaciones y, para fijar precio, permiso de precio.

1. Abra **Inventario → Presentaciones**.
2. Pulse **Registrar** y seleccione el producto.
3. Indique nombre y contenido en unidades físicas enteras positivas.
4. Marque el uso en compra o venta que corresponda; al menos uno debe estar seleccionado.
5. Si está autorizado, indique el precio final independiente con IGV incluido.
6. Guarde y compruebe el resultado.
7. Para cambiar una presentación, use su edición: el sistema conserva versiones anteriores.

**Resultado esperado:** presentación versionada asociada al producto.

**Advertencias:** un pack de 6 consume 6 unidades por cada pack vendido. El precio del pack no se deduce automáticamente del precio unitario. Registrar uso en compra no significa que la orden actual permita comprar por pack: el flujo vigente de órdenes recibe unidades base. No se crea stock separado ni conversión entre productos distintos.

> **[CAPTURA 15 PENDIENTE]** Presentaciones: formulario real con producto, contenido entero, precio y usos.

### 8.6. Administrar categorías

**Propósito:** clasificar productos en grupos generales.

**Requisitos previos:** permiso de clasificación.

1. Abra **Inventario → Categorías**.
2. Pulse **Registrar** y escriba nombre y descripción cuando corresponda.
3. Guarde y compruebe la categoría.
4. Use **Editar** para corregirla, o la acción de estado para desactivarla/reactivarla.

**Resultado esperado:** categoría disponible para selección en productos.

**Advertencias:** no se admiten nombres duplicados ignorando mayúsculas y espacios exteriores. Las referencias activas pueden impedir desactivarla.

> **[CAPTURA 16 PENDIENTE]** Categorías: listado y formulario real.

### 8.7. Administrar subcategorías

**Propósito:** organizar un segundo nivel de clasificación.

**Requisitos previos:** categoría padre activa y permiso de clasificación.

1. Abra **Inventario → Subcategorías**.
2. Pulse **Registrar**, indique el nombre y seleccione la categoría padre.
3. Guarde y compruebe la relación.
4. Para actualizar, use la acción de edición del listado.

**Resultado esperado:** subcategoría vinculada al grupo correcto.

**Advertencias:** no cambie el padre de una subcategoría utilizada para forzar una clasificación incompatible. El sistema puede rechazarlo.

> **[CAPTURA 17 PENDIENTE]** Subcategorías: formulario real con selección de categoría padre.

### 8.8. Administrar marcas

**Propósito:** identificar la marca comercial de los productos.

**Requisitos previos:** permiso de clasificación.

1. Abra **Inventario → Marcas**.
2. Pulse **Registrar** y complete nombre y descripción cuando corresponda.
3. Guarde.
4. Use las acciones de edición o estado para mantener el catálogo.

**Resultado esperado:** marca disponible para asociar a productos.

**Advertencias:** una marca no es un proveedor. Desactivarla puede bloquearse si mantiene referencias activas.

> **[CAPTURA 18 PENDIENTE]** Marcas: listado y formulario real.

### 8.9. Gestionar existencias mediante ajuste

**Propósito:** registrar una corrección justificada del stock actual.

**Requisitos previos:** permiso de ajuste, conteo verificado, motivo documentado y producto compatible con el flujo de stock global.

1. Abra **Productos** y localice el artículo.
2. Compare el stock mostrado con el conteo físico.
3. Pulse **Ajustar**.
4. Seleccione entrada o salida e indique la cantidad entera de diferencia, no un saldo arbitrario.
5. Escriba el motivo.
6. Revise y confirme.
7. Compruebe el nuevo stock confirmado por el servidor.

**Resultado esperado:** ajuste y evento de existencias registrados conjuntamente.

**Advertencias:** no se admiten stock negativo ni inconsistencias con lotes, reservas o almacenes. Si el sistema bloquea la operación, no use otro formulario para reemplazar saldos. Para una compra recibida utilice Recepción, no un ajuste. El control avanzado de lotes y vencimientos sigue aplazado; ello no autoriza vender mercancía vencida.

> **[CAPTURA 19 PENDIENTE]** Ajuste real desde Productos, con signo, cantidad y motivo.

## 9. Compras

El flujo vigente separa la orden pendiente de la recepción. Crear una orden no aumenta stock ni registra pagos. Recibirla tampoco equivale a pagar al proveedor.

### 9.1. Registrar o mantener proveedores

**Propósito:** conservar identificación fiscal y contacto comercial.

**Requisitos previos:** permiso de proveedores; RUC de 11 dígitos y razón social conocida.

1. Abra **Compras → Proveedores**.
2. Abra el formulario de registro.
3. Complete el RUC; use la consulta RUC si desea recuperar datos externos.
4. Revise nombre o razón social y dirección fiscal.
5. Complete contacto, teléfono y correo si dispone de ellos.
6. Guarde y revise la fila.
7. Para mantenerlo, use edición o cambio de estado según la acción disponible.

**Resultado esperado:** proveedor registrado o actualizado con información comercial.

**Advertencias:** la consulta externa no es obligatoria para guardar datos manuales válidos. Los proveedores históricos con DNI no se borran; su actualización al formulario RUC requiere revisión explícita. No se deben inventar RUC ni datos fiscales para salvar un error.

> **[CAPTURA 20 PENDIENTE]** Formulario vigente de Proveedor con identificación fiscal RUC e información de contacto.

### 9.2. Asociar productos a un proveedor

**Propósito:** determinar qué productos se pueden seleccionar en sus órdenes.

**Requisitos previos:** proveedor registrado, permiso de gestión y productos existentes.

1. Abra la gestión de productos asociados del proveedor.
2. Busque por nombre o código; utilice **Solo asociados** para revisar los existentes.
3. Pulse **Agregar** en los artículos correspondientes.
4. Revise la lista inferior y retire únicamente las asociaciones que realmente desea quitar.
5. Guarde los cambios.

**Resultado esperado:** relaciones comerciales actualizadas sin duplicar selecciones.

**Advertencias:** las selecciones se conservan entre búsquedas y páginas. La asociación no modifica stock, costo ni precio; un producto asociado con base inválida no queda automáticamente habilitado para recibir mercancía.

> **[CAPTURA 21 PENDIENTE]** Productos asociados: búsqueda, botón Agregar y lista inferior de seleccionados.

### 9.3. Crear o editar una orden de compra

**Propósito:** registrar la solicitud de mercancía antes de recibirla.

**Requisitos previos:** permiso de órdenes; proveedor activo y productos activos asociados.

1. Abra **Compras → Órdenes de Compra** y el formulario de nueva orden.
2. Busque y seleccione primero al proveedor.
3. Complete fecha de emisión, entrega estimada, referencia y observaciones que correspondan.
4. Busque y agregue sus productos asociados.
5. Indique cantidades enteras en unidades base y costo unitario por línea.
6. Revise subtotales y total.
7. Adjunte el comprobante opcional si dispone de permiso y archivo admitido.
8. Guarde y compruebe el estado **PENDIENTE**.
9. Para corregirla antes de la recepción, abra la edición y guarde los cambios.

**Resultado esperado:** orden pendiente sin incremento de stock ni movimiento de caja.

**Advertencias:** cambiar de proveedor puede requerir confirmar el retiro de líneas. No se ofrecen productos ajenos al proveedor para salvar una asociación faltante. El servidor determina los importes finales; no agregue IGV nuevamente por iniciativa propia.

> **[CAPTURA 22 PENDIENTE]** Orden pendiente real con proveedor seleccionado, productos asociados, cantidades, costos y total.

### 9.4. Recibir una orden

**Propósito:** registrar el ingreso completo de la mercancía y sus existencias.

**Requisitos previos:** orden pendiente correcta, permiso de recepción, mercancía revisada y un almacén principal activo inequívoco.

1. Localice la orden y abra su recepción.
2. Compare productos y cantidades con la entrega física.
3. Si hay diferencias, no confirme: corrija primero la orden pendiente mediante su flujo autorizado.
4. Indique la fecha de recepción y revise el almacén.
5. Complete las partidas de lote y vencimiento cuando el producto lo requiera; la suma debe coincidir con la cantidad pedida.
6. Adjunte el documento si corresponde.
7. Marque la conformidad de recepción completa y confirme.
8. Compruebe estado **RECIBIDA**, fecha, responsable y stock actualizado.

**Resultado esperado:** recepción, costos y movimientos de inventario registrados en una misma operación.

**Advertencias:** no existe recepción parcial en este flujo. Una recepción no registra un pago ni un egreso de Caja. Si la respuesta es incierta, no cree otra orden para repetir el ingreso.

> **[CAPTURA 23 PENDIENTE]** Recepción real con cantidades no editables, fecha, almacén, lotes y conformidad.

### 9.5. Cancelar una orden pendiente

**Propósito:** retirar una solicitud que no se recibirá.

**Requisitos previos:** orden pendiente y permiso de cancelación.

1. Localice la orden y seleccione su cancelación.
2. Revise número y proveedor.
3. Indique el motivo y confirme.
4. Compruebe el estado **CANCELADA**.

**Resultado esperado:** orden cancelada sin ingresar mercancía.

**Advertencias:** cancelar una pendiente no es devolver una compra recibida. No se ofrece un reverso financiero o de inventario de una recepción por este procedimiento.

> **[CAPTURA 24 PENDIENTE]** Cancelación real de orden pendiente con motivo y referencia de la orden.

## 10. Ventas

Las secciones son **Ventas del Día, Clientes y Comprobantes**. La operación se desarrolla en tres etapas: **Cliente → Productos → Pago**. Todas las ventas exigen turno propio vigente, incluso Yape y crédito.

### 10.1. Identificar al cliente

**Propósito:** asociar correctamente la venta o utilizar el cliente general.

**Requisitos previos:** permiso de venta y turno propio.

1. Abra **Ventas del Día** y pulse **Nueva venta**.
2. En **Cliente**, deje el DNI vacío si la operación corresponde al cliente general.
3. Si debe asociarse a una persona registrada, escriba sus ocho dígitos de DNI.
4. Espere la búsqueda y compruebe el nombre seleccionado.
5. Si no existe registro, utilice el alta descrita en 10.2.
6. Continúe solo después de verificar la identidad o la elección consciente del cliente general.

**Resultado esperado:** cliente seleccionado y conservado entre etapas.

**Advertencias:** una búsqueda incompleta no debe asumirse como selección correcta. Si se decide continuar sin registrar a una persona no encontrada, la operación será general y no sumará a su historial individual. No se reasignan automáticamente ventas históricas.

> **[CAPTURA 25 PENDIENTE]** Nueva venta, etapa Cliente, con el estado de identificación y las tres etapas visibles; anonimizar DNI y nombre.

### 10.2. Registrar clientes

**Propósito:** crear el registro necesario para historial individual y eventual crédito.

**Requisitos previos:** permiso de creación, DNI válido y datos conocidos.

1. Use **Nuevo cliente** desde la venta o el registro de **Clientes**.
2. Indique DNI, nombres, apellido paterno y apellido materno cuando corresponda.
3. La opción **Consultar DNI · Factiliza**, cuando se ofrece, recupera información externa; revise lo devuelto.
4. Ante fallo de consulta, complete datos reales manualmente.
5. Guarde y espere la confirmación.
6. Si se registra dentro de la venta, compruebe que quedó seleccionado antes de continuar.

**Resultado esperado:** cliente persistido, con identidad utilizable en ventas.

**Advertencias:** este formulario no requiere teléfono. Registrar al cliente no autoriza crédito. Un documento existente no debe duplicarse.

> **[CAPTURA 26 PENDIENTE]** Formulario real de alta de Cliente, sin teléfono y con campos identificatorios anonimizados.

### 10.3. Buscar productos y definir presentaciones y cantidades

**Propósito:** preparar las líneas de venta.

**Requisitos previos:** etapa Cliente revisada; productos activos, precio aprobado y stock compatible.

1. Avance a **Productos**.
2. Escriba el nombre o código y seleccione una coincidencia.
3. Pulse **Agregar**.
4. En la línea, seleccione Unidad o la presentación comercial disponible.
5. Ajuste la cantidad con sus controles o escriba un entero positivo.
6. Revise precio, subtotal y total.
7. Repita con otros productos y retire líneas incorrectas.
8. Espere a que terminen las búsquedas o lecturas antes de avanzar a Pago.

**Resultado esperado:** carrito con las líneas y cantidades elegidas.

**Advertencias:** se consolidan producto y presentación iguales, no versiones distintas. El consumo de stock se acumula entre todas las presentaciones del mismo producto. Por ejemplo, dos packs de seis y tres Unidades consumen quince unidades base. El precio definitivo y la disponibilidad se revalidan al confirmar; no se edita libremente el precio para salvar un cambio.

> **[CAPTURA 27 PENDIENTE]** Etapa Productos con búsqueda y tabla de presentación, cantidad, precio y subtotal; usar datos demostrativos autorizados.

### 10.4. Leer códigos de barras

**Propósito:** agregar productos mediante código exacto.

**Requisitos previos:** lector USB o Barcode to PC previamente configurado como entrada de teclado, código reconocido y sufijo Enter.

1. Abra **Productos** dentro de la nueva venta.
2. Compruebe **Modo escaneo habilitado**.
3. Coloque el cursor en el buscador de productos.
4. Lea la etiqueta con el lector o celular.
5. Espere el agregado automático tras Enter y verifique producto, presentación y cantidad.
6. Si no se encuentra, revise el código o use la búsqueda manual.

**Resultado esperado:** producto incorporado por coincidencia exacta de código interno o de fabricante.

**Advertencias:** no se detecta físicamente el lector ni se capturan lecturas desde cualquier campo. Barcode to PC es una herramienta externa; instalación, emparejamiento y versión dependen del equipo. No confunda esta lectura con la cámara de Inventario. Ante código ambiguo, revise el catálogo; no elija arbitrariamente.

> **[CAPTURA 28 PENDIENTE]** Buscador de Ventas con «Modo escaneo habilitado» y resultado de una lectura real autorizada, sin mostrar datos de emparejamiento.

### 10.5. Cobrar en efectivo

**Propósito:** registrar una venta pagada en su totalidad con efectivo.

**Requisitos previos:** carrito revisado, turno propio vigente y dinero recibido contado.

1. Avance a **Pago**.
2. Seleccione **Efectivo**.
3. Revise el total e introduzca el importe recibido.
4. Compruebe el vuelto y entregue la diferencia correspondiente.
5. Pulse **Confirmar venta y emitir comprobante**.
6. Espere el comprobante y verifique el registro en el listado.

**Resultado esperado:** venta confirmada, stock descontado, ingreso por el total neto y comprobante interno.

**Advertencias:** el efectivo recibido y el vuelto se conservan separados; si el total es S/ 18.00 y recibe S/ 20.00, el ingreso comercial es S/ 18.00, no S/ 20.00. Los precios finales ya incluyen IGV cuando corresponde; no se suma otro 18 %.

> **[CAPTURA 29 PENDIENTE]** Pago en efectivo con total, recibido y vuelto, antes de confirmar una operación de demostración autorizada.

### 10.6. Cobrar mediante Yape

**Propósito:** registrar un cobro digital verificado por el cajero.

**Requisitos previos:** QR propio configurado, acceso para comprobar recepción, turno propio vigente y carrito correcto.

1. En Pago seleccione **Yape**.
2. Muestre el QR propio de la bodega al cliente.
3. Solicite el pago por el importe exacto.
4. Verifique realmente la recepción y el importe en el medio autorizado del establecimiento.
5. Marque **Confirmo que he verificado la recepción del pago en Yape**.
6. Pulse **Confirmar venta y emitir comprobante**.
7. Compruebe el comprobante y su método.

**Resultado esperado:** venta digital registrada, sin aumentar el efectivo físico de caja.

**Advertencias:** una imagen presentada por el cliente no sustituye la comprobación del ingreso. El sistema no consulta automáticamente Yape, no certifica una transferencia bancaria ni utiliza Izipay. Si falta el QR propio o no se recibió el pago, no marque la confirmación ni seleccione efectivo como sustituto.

> **[CAPTURA 30 PENDIENTE]** Pantalla real de pago Yape con QR propio autorizado y casilla inicialmente desmarcada; confirmar autorización para reproducir el QR en la entrega.

### 10.7. Vender a crédito

**Propósito:** registrar una venta cuyo total quedará pendiente de cobro.

**Requisitos previos:** cliente registrado y autorizado, límite suficiente, plazo vigente, ausencia de deuda vencida o incompatible y turno propio.

1. Seleccione al cliente, prepare los productos y avance a Pago.
2. Si el servidor lo permite, seleccione **A cuenta**.
3. Revise total y cliente antes de confirmar.
4. Pulse **Confirmar venta y emitir comprobante**.
5. Compruebe el importe pendiente y la cuenta creada en Créditos.

**Resultado esperado:** venta y deuda por el total registradas conjuntamente; sin ingreso inicial de efectivo.

**Advertencias:** no se permite crédito al cliente general ni un pago parcial inicial en este flujo. La opción presenta intermitencia documentada; si no aparece, no atribuya automáticamente el problema a permisos o límites. Consulte al responsable y no registre efectivo o Yape para simular una deuda.

> **[CAPTURA 31 PENDIENTE]** Etapa Pago con «A cuenta» disponible para un cliente elegible real de demostración; anonimizar la identidad.

### 10.8. Consultar y entregar comprobantes internos

**Propósito:** recuperar la constancia de la operación.

**Requisitos previos:** venta confirmada y permiso de consulta.

1. Abra el comprobante tras la venta o desde **Comprobantes**.
2. Revise número, fecha, cliente/DNI cuando existan, líneas, presentación, importes y método.
3. Use **Descargar PDF** o **Imprimir**.
4. Compruebe el documento antes de entregarlo.

**Resultado esperado:** documento interno con datos históricos de la venta.

**Advertencias:** no tiene validez tributaria SUNAT. No se recalcula con el catálogo actual ni se modifica para corregir una venta emitida. No existe anulación ordinaria de venta/comprobante como sustituto de un reverso autorizado.

> **[CAPTURA 32 PENDIENTE]** Comprobante interno real con leyenda de naturaleza interna y acciones PDF/Imprimir; anonimizar datos personales.

## 11. Créditos

Las secciones son **Cuentas por cobrar, Clientes autorizados e Historial de abonos**. La autorización no es una deuda; la deuda nace al confirmar una venta a cuenta.

### 11.1. Autorizar crédito, límite y plazo

**Propósito:** establecer una decisión individual de crédito.

**Requisitos previos:** permiso de autorización, cliente registrado y decisión expresa del responsable.

1. Abra **Créditos → Clientes autorizados**.
2. Utilice **Autorizar cliente** y seleccione al cliente.
3. Revise su perfil y compras válidas.
4. Indique el estado autorizado, **Límite individual (S/)** y **Plazo individual (días)**.
5. Pulse **Guardar autorización**.
6. Compruebe la autorización actualizada.

**Resultado esperado:** autorización guardada con límite, plazo y trazabilidad del responsable.

**Advertencias:** cinco compras válidas identifican a un candidato, no conceden crédito automáticamente ni son una exigencia adicional para la decisión manual del responsable. No hay intereses. El plazo se cuenta en días calendario desde la fecha comercial de Lima; vence hoy no significa mora. Una modificación concurrente requiere volver a consultar.

> **[CAPTURA 33 PENDIENTE]** Autorización manual de crédito con estado, límite, plazo y explicación de candidato.

### 11.2. Consultar deudas e historial del cliente

**Propósito:** conocer las cuentas pendientes y compras vinculadas.

**Requisitos previos:** permiso de cuentas y cliente identificado.

1. Abra **Cuentas por cobrar**.
2. Busque al cliente y seleccione pendientes, vencidas o todas.
3. Revise venta de origen, emisión, vencimiento y saldo.
4. Abra el perfil del cliente para revisar compras, autorización y deuda informada.
5. Recorra las páginas cuando haya más registros.

**Resultado esperado:** identificación de las obligaciones realmente asociadas al cliente.

**Advertencias:** deuda antigua no conciliada se señala por separado y puede bloquear nuevo crédito. No se fusiona ni elimina desde la interfaz. Un saldo pendiente sin vencimiento requiere revisión.

> **[CAPTURA 34 PENDIENTE]** Cuentas por cobrar con filtros de pendientes/vencidas y saldo por cuenta, anonimizado.

### 11.3. Registrar abonos

**Propósito:** disminuir una deuda con dinero efectivamente recibido.

**Requisitos previos:** cuenta pendiente, permiso de abono, turno propio vigente y efectivo contado.

1. Localice la cuenta correcta.
2. Abra la acción de abono.
3. Compare cliente, venta y saldo.
4. Indique **Importe recibido en efectivo**, positivo y no superior al saldo.
5. Pulse **Registrar abono**.
6. Espere la confirmación y compruebe el saldo actualizado.
7. Revise el movimiento en **Historial de abonos**.

**Resultado esperado:** pago, reducción de cuenta y saldo del cliente e ingreso de caja registrados conjuntamente.

**Advertencias:** los abonos del flujo vigente son exclusivamente en efectivo. No se admite sobrepago ni se modifican los importes originales de la venta. Una pérdida de respuesta exige revisar/reintentar la misma intención, no registrar otro abono.

> **[CAPTURA 35 PENDIENTE]** Ventana real de Abono en efectivo con referencia de cuenta y saldo, sin datos personales.

### 11.4. Revisar historial de abonos

**Propósito:** comprobar los cobros registrados.

**Requisitos previos:** permiso de consulta de pagos o registro de abonos.

1. Abra **Historial de abonos**.
2. Busque al cliente o referencia.
3. Revise cuenta, venta, fecha e importe recibido.
4. Recorra las páginas y contraste con la cuenta si necesita aclarar una diferencia.

**Resultado esperado:** relación de cobros confirmados.

**Advertencias:** no sume abonos a ventas para medir ventas del día: son cobros de obligaciones, posiblemente de periodos anteriores. La trazabilidad de autorización existe en backend; no se presupone una pantalla independiente de historial de autorizaciones.

> **[CAPTURA 36 PENDIENTE]** Historial real de abonos con fecha, cuenta, venta e importe.

## 12. Caja

Las pestañas vigentes son **Estado de caja, Movimientos, Historial y Cajas físicas**. Una caja física identifica el puesto; una apertura identifica un turno del cajero.

### 12.1. Abrir caja

**Propósito:** iniciar un turno con efectivo declarado.

**Requisitos previos:** permisos de caja, caja habilitada y ausencia de turnos propios o de esa caja pendientes de cierre.

1. Abra **Caja → Estado de caja**.
2. Seleccione la caja y consulte su estado.
3. Revise si corresponde primera apertura o relevo.
4. Cuente el **fondo de sencillo** en la primera apertura, o el **efectivo recibido** en relevo.
5. Introduzca el importe; se permite cero.
6. Marque la confirmación de haber verificado el dinero y confirme la apertura.
7. Compruebe jornada, turno, responsable y monto inicial.

**Resultado esperado:** turno propio abierto.

**Advertencias:** no copie ni sume automáticamente el saldo anterior. Solo puede existir un turno activo por caja y uno por usuario. Un turno de ayer no desaparece al cambiar la fecha y bloquea nuevas operaciones hasta cerrarse.

> **[CAPTURA 37 PENDIENTE]** Estado de caja y formulario de apertura real con fondo/efectivo recibido y confirmación.

### 12.2. Registrar movimientos manuales

**Propósito:** documentar ingresos o egresos autorizados que no nacen automáticamente de una venta o abono.

**Requisitos previos:** permiso de movimientos y turno propio vigente.

1. Abra **Movimientos**.
2. Abra el formulario de movimiento manual.
3. Seleccione tipo, concepto y método de los catálogos.
4. Introduzca monto positivo, descripción y referencias cuando correspondan.
5. Revise y confirme.
6. Compruebe el movimiento y su clasificación como efectivo o digital.

**Resultado esperado:** movimiento registrado en el turno propio.

**Advertencias:** no duplique manualmente el ingreso de una venta o abono. El concepto de monto inicial está reservado. No se editan movimientos; los automáticos son inmutables. La anulación de manuales está restringida al turno propio vigente y la interfaz solo la ofrece en los casos que puede identificar con seguridad, normalmente manuales creados en la página actual.

> **[CAPTURA 38 PENDIENTE]** Movimientos de Caja y formulario real con tipo, concepto, método y monto.

### 12.3. Cerrar un turno

**Propósito:** comparar el efectivo contado con el esperado.

**Requisitos previos:** permiso de cierre, turno identificado y conteo físico concluido.

1. Abra el estado del turno que va a cerrar.
2. Revise el saldo esperado actualizado.
3. Cuente el efectivo físico e indique el monto declarado, incluso si es cero.
4. Escriba una observación cuando necesite explicar una diferencia.
5. Confirme el cierre.
6. Compruebe monto declarado y diferencia definitiva.

**Resultado esperado:** turno cerrado con responsable y fecha de cierre.

**Advertencias:** diferencia = declarado − esperado; una diferencia negativa representa faltante y una positiva, sobrante. Con permiso de cierre puede cerrarse un turno ajeno o anterior, pero debe identificarse expresamente. Cerrar sesión no cierra caja. Un turno cerrado no admite nuevos movimientos ni edición de sus movimientos.

> **[CAPTURA 39 PENDIENTE]** Cierre real con saldo esperado, monto declarado y diferencia; usar una demostración autorizada.

### 12.4. Consultar historial y administrar cajas físicas

**Propósito:** revisar turnos y mantener puestos de atención.

**Requisitos previos:** permisos de historial y, para cambios administrativos, permisos específicos de cajas.

1. Abra **Historial**, elija caja y fechas y consulte los turnos.
2. Revise el detalle permitido de una apertura; avance por páginas si corresponde.
3. Para administración, abra **Cajas físicas**.
4. Use las acciones de crear o editar para mantener nombre y metadatos.
5. Para habilitar o deshabilitar, revise la caja y confirme su estado.

**Resultado esperado:** historial consultado o datos administrativos actualizados.

**Advertencias:** habilitar no abre turno; deshabilitar no cierra turno ni borra historia. No se deshabilita una caja abierta. Nombre e ID no deben reciclarse. El monto base administrativo no ingresa efectivo. El resumen diario excluye fondos iniciales y no debe sumar saldos de relevos como ingresos.

> **[CAPTURA 40 PENDIENTE]** Historial real por caja con rango de fechas y acceso a Cajas físicas; si se requieren dos vistas, componer una figura con subfiguras 40a y 40b sin alterar pantallas.

## 13. Reportes

Los nueve apartados nuevos están implementados y EN VALIDACIÓN, no desplegados según el estado vigente. Las instrucciones siguientes aplican cuando el responsable habilite esa versión. Solo aparecen los reportes autorizados.

### 13.1. Procedimiento común de filtros y consulta

**Propósito:** obtener información con criterios explícitos.

**Requisitos previos:** permiso de cada reporte y versión analítica habilitada.

1. Abra **Reportes** y seleccione un apartado.
2. Elija **Hoy**, **Ayer**, **Últimos siete días**, **Últimos treinta días**, **Este mes**, **Mes anterior** o **Rango personalizado**.
3. Revise **Desde** y **Hasta / corte**. Las fechas comerciales corresponden a Lima.
4. Busque y seleccione las dimensiones disponibles: producto, categoría, cliente, proveedor, cajero, método o estado, según el reporte.
5. Pulse **Aplicar filtros**.
6. Lea la nota de alcance, fecha de consulta, indicadores, gráficos y tabla.
7. Ordene por una columna permitida y utilice la paginación.
8. Abra el detalle de las filas que lo ofrezcan: Ventas, Clientes, Compras o Proveedores.

**Resultado esperado:** indicadores y registros del conjunto filtrado.

**Advertencias:** no se aceptan fechas futuras ni rangos superiores a 3660 días. Un filtro escrito pero no aplicado no cambia la última consulta ni su exportación. Las opciones se buscan remotamente; no ver un elemento en las primeras opciones no significa que no exista. El stock y las autorizaciones indicados como actuales no se convierten en históricos por cambiar las fechas.

### 13.2. Resumen

**Propósito:** comparar los principales dominios sin confundir sus magnitudes.

**Requisitos previos:** permisos combinados de resumen y acceso a costos.

1. Seleccione **Resumen** y aplique periodo y agrupación.
2. Compare ventas, compras recibidas, créditos otorgados, abonos y saldo al corte.
3. Revise rentabilidad y gráficos con sus avisos de origen.

**Resultado esperado:** panorama consolidado de fuentes consultadas separadamente.

**Advertencias:** ventas más abonos no constituye ventas totales; recepciones no son egresos. El resumen no ofrece todos los filtros por dimensión de los otros apartados.

> **[CAPTURA 41 PENDIENTE]** Reporte Resumen real con periodo, indicadores y notas de alcance.

### 13.3. Ventas

**Propósito:** analizar las ventas registradas.

**Requisitos previos:** permiso de reporte de ventas.

1. Seleccione **Ventas**.
2. Aplique fechas y filtros de productos/clasificación, cliente, cajero o método.
3. Revise cantidad, total y ticket promedio; consulte detalle de líneas cuando corresponda.

**Resultado esperado:** ventas y atribución de importes para los criterios elegidos.

**Advertencias:** ticket = importe / cantidad de ventas. Al filtrar líneas por producto o categoría, el importe y ticket son atribuibles al subconjunto, no necesariamente a toda la cesta. No se ofrece análisis de ventas anuladas. Unidades históricas desconocidas no se convierten con factores actuales.

> **[CAPTURA 42 PENDIENTE]** Reporte Ventas con filtros, indicadores y detalle real paginado.

### 13.4. Inventario

**Propósito:** revisar stock actual y necesidades de reposición.

**Requisitos previos:** permiso de reporte de inventario; permiso adicional para costos.

1. Seleccione **Inventario**.
2. Aplique clasificación, producto y estado.
3. Revise stock bajo, cero, reposición y valorización disponible.

**Resultado esperado:** lectura del stock global actual y datos comerciales del periodo.

**Advertencias:** bajo = stock mayor que cero y menor o igual al mínimo; reposición incluye cero. La valorización usa costo/precio actual y puede ser desconocida. No es stock físico certificado ni stock a una fecha pasada.

> **[CAPTURA 43 PENDIENTE]** Reporte Inventario con stock actual, reposición y origen de valorización.

### 13.5. Compras

**Propósito:** diferenciar solicitudes de mercancía recibida.

**Requisitos previos:** permisos de reporte y lectura de órdenes.

1. Seleccione **Compras**.
2. Aplique proveedor, producto/clasificación, responsable y estado cuando corresponda.
3. Compare pendientes, recibidas, canceladas y comprometido; consulte el detalle.

**Resultado esperado:** información de órdenes y recepciones según las fechas aplicables.

**Advertencias:** las recibidas usan fecha de recepción; pendientes/canceladas se consideran por registro, conforme al alcance mostrado. Comprometido corresponde a pendientes. Ningún total representa automáticamente pagos.

> **[CAPTURA 44 PENDIENTE]** Reporte Compras con estado y separación de órdenes/recepciones.

### 13.6. Proveedores

**Propósito:** revisar adquisiciones por proveedor.

**Requisitos previos:** permisos de reporte, proveedores y órdenes.

1. Seleccione **Proveedores** y aplique proveedor, producto y estado.
2. Revise frecuencia, volumen y última recepción.
3. Para comparar costos, seleccione un mismo producto y consulte sus adquisiciones.

**Resultado esperado:** actividad de suministro del periodo.

**Advertencias:** frecuencia significa número de compras recibidas. La comparación ponderada de costos no es una evaluación automática de calidad ni un promedio entre productos distintos.

> **[CAPTURA 45 PENDIENTE]** Reporte Proveedores con producto elegido y datos comparables de adquisición.

### 13.7. Clientes

**Propósito:** analizar compras e historial de clientes identificados.

**Requisitos previos:** permisos de reporte y cuentas por cobrar.

1. Seleccione **Clientes** y aplique periodo, cliente y estado.
2. Revise compras, importe, ticket y última compra.
3. Consulte el detalle de su historial.

**Resultado esperado:** actividad de clientes distintos del cliente general configurado.

**Advertencias:** recurrente significa al menos dos compras en el periodo. Candidato se basa en cinco ventas positivas válidas acumuladas al corte; no es autorización. La autorización mostrada es actual y no se reconstruye como histórica.

> **[CAPTURA 46 PENDIENTE]** Reporte Clientes con recurrentes/candidatos e historial, anonimizado.

### 13.8. Créditos

**Propósito:** distinguir otorgamiento, cobro y deuda al corte.

**Requisitos previos:** permisos de cuentas y pagos.

1. Seleccione **Créditos**.
2. Aplique fechas, cliente y estado.
3. Revise otorgados, abonos, saldo al corte y antigüedad de deudas.

**Resultado esperado:** análisis crediticio con datos verificables o avisos de falta de conciliación.

**Advertencias:** el saldo al corte pasado se reconstruye solo cuando concilia con pagos y saldo actual. «NO VERIFICABLE» no significa cero. Un crédito que vence hoy aún no está vencido.

> **[CAPTURA 47 PENDIENTE]** Reporte Créditos con corte, estados y bandas de antigüedad, sin identidades reales.

### 13.9. Caja

**Propósito:** revisar turnos y separar efectivo de digital.

**Requisitos previos:** permiso de reporte de caja.

1. Seleccione **Caja** y aplique fechas, cajero y estado.
2. Revise ingresos y egresos físicos/digitales.
3. Compare esperado, declarado y diferencias de turnos cerrados.

**Resultado esperado:** análisis de movimientos del periodo y estado del turno al corte.

**Advertencias:** esperado = fondo + ingresos físicos − egresos físicos acumulados. El fondo no es ingreso; un abono ya incluido no se suma de nuevo. No sume saldos esperados de varios turnos como venta o ingreso.

> **[CAPTURA 48 PENDIENTE]** Reporte Caja con separación físico/digital, turnos y diferencias.

### 13.10. Rentabilidad

**Propósito:** comparar ingreso atribuible y costo documentado o estimado.

**Requisitos previos:** permiso de ventas y de ver costos.

1. Seleccione **Rentabilidad** y aplique periodo y filtros.
2. Revise ingresos, costo, ganancia y margen.
3. Identifique si el costo es histórico conciliado, estimado con costo actual o desconocido.

**Resultado esperado:** análisis con procedencia del costo explícita.

**Advertencias:** ganancia = ingreso − costo; margen = ganancia / ingreso × 100. No es utilidad neta ni estado contable. Faltantes de evidencia pueden impedir calcular los totales; no los complete manualmente como cero.

> **[CAPTURA 49 PENDIENTE]** Rentabilidad con origen de costo y advertencia de estimación/desconocido.

### 13.11. Exportar Excel XML y PDF

**Propósito:** obtener un documento del conjunto filtrado completo.

**Requisitos previos:** consulta aplicada, permiso del reporte y autorización adicional de exportar Inventario cuando corresponda.

1. Aplique los filtros y compruebe la fecha de consulta.
2. Pulse **Excel (XML)** o **PDF**.
3. Espere la descarga y abra el archivo.
4. Compare periodo, filtros, indicadores y número de registros con la consulta.
5. Si necesita otro rango, aplíquelo antes de volver a exportar.

**Resultado esperado:** archivo con todos los resultados filtrados, no solo la página visible.

**Advertencias:** Excel produce **XML 2003 con extensión .xml**, no XLSX; no cambie la extensión para aparentar otro formato. El PDF es multipágina y no incluye imágenes de los gráficos ni firma tributaria. Más de 50 000 filas bloquea la exportación sin generar un parcial: reduzca el conjunto con filtros. Si el PDF rechaza caracteres no representables, use XML, que conserva Unicode.

> **[CAPTURA 50 PENDIENTE]** Cabecera real de Reportes con botones Excel (XML)/PDF y una exportación abierta mostrando periodo y filtros; puede presentarse como subfiguras 50a/50b.

## 14. Solución de problemas frecuentes

### 14.1. Resolver una operación sin confirmación clara

**Propósito:** evitar duplicar ventas, ingresos de stock o abonos.

**Requisitos previos:** identificar pantalla, referencia, hora e intención original.

1. No cree otra venta, orden o pago mientras el resultado sea desconocido.
2. Conserve la ventana si permite reintentar la misma operación.
3. Consulte el listado, comprobante, cuenta o turno asociado para comprobar el resultado.
4. Use el reintento conservado por el sistema, cuando corresponda.
5. Si ya cerró o recargó la página, solicite al responsable la comprobación del registro antes de iniciar otra intención.

**Resultado esperado:** resultado aclarado sin registrar dos veces la misma operación.

**Advertencias:** una pérdida de conexión no demuestra que el servidor rechazó la operación. La intención de reintento vive en memoria de la página; forzar su cierre puede perderla.

### 14.2. Tabla de incidencias

| Situación | Acción recomendada | Qué no hacer |
|---|---|---|
| No puede ingresar | Revisar dirección, escritura y estado de cuenta con administrador | Compartir la contraseña o crear otra identidad |
| Regresa al login | Ingresar nuevamente; informar si hubo cambio de rol/clave/estado | Interpretar el menú antiguo como autorización vigente |
| No aparece un módulo | Consultar permisos y versión publicada | Acceder mediante enlaces alternativos para evadir restricciones |
| Consulta DNI/RUC falla | Revisar formato; esperar ante límite; completar datos reales manualmente si está permitido | Dar por inexistente el documento solo por fallo externo |
| Producto no aparece en una orden | Revisar proveedor seleccionado y asociación activa | Cambiar un ID o producto para forzar recepción |
| Código no agrega en Ventas | Revisar foco del buscador, modo escaneo y Enter; probar búsqueda manual | Escanear en el campo de dinero o asumir detección USB |
| Cámara no disponible | Revisar permiso y soporte del navegador; usar teclado/lector | Afirmar soporte en todo celular |
| Precio o versión cambió | Volver a consultar y revisar la intención | Forzar el precio anterior o sobrescribir cambios ajenos |
| Stock insuficiente o inconsistente | Revisar demanda total, presentaciones y conteo con responsable | Desactivar controles o reemplazar saldo directamente |
| «A cuenta» no aparece | Confirmar cliente/total y registrar evidencia de la incidencia intermitente | Atribuir una causa no diagnosticada o simular cobro |
| QR Yape ausente | Solicitar configuración del QR propio | Usar QR ajeno o marcar recepción no verificada |
| No permite vender o abonar | Revisar turno propio vigente y mensaje del servidor | Usar el turno de otro cajero |
| Turno del día anterior abierto | Solicitar cierre autorizado tras conteo | Abrir otro turno o esperar que desaparezca solo |
| Falta un dato en Auditoría | Consultar cobertura instalada; informar la ausencia | Inventar actor, fecha o reconstruir un evento |
| Reporte no disponible | Confirmar publicación de BOD-DASH-REP-01 y permisos | Tomar una pantalla antigua como evidencia de la implementación nueva |
| PDF falla por caracteres | Elegir Excel XML | Sustituir nombres o acentos sin autorización |
| Exportación supera límite | Reducir rango o filtrar explícitamente | Entregar una página como si fuera el conjunto íntegro |
| Archivo de imagen rechazado | Usar formato admitido, ≤4 MB y tamaño compatible | Renombrar la extensión de un archivo distinto |

Para soporte, comunique módulo, acción, fecha/hora, mensaje y referencia no secreta. Las capturas deben ocultar nombres, DNI, contactos y saldos cuando no sean indispensables. Nunca envíe contraseñas, cookies o tokens.

## 15. Glosario

| Término | Significado |
|---|---|
| Abono | Pago aplicado a una cuenta por cobrar |
| Apertura o turno | Periodo operativo de una caja asignado a un cajero |
| Arqueo | Comparación entre efectivo contado y esperado |
| Auditoría | Consulta de acciones que quedaron registradas |
| Candidato a crédito | Cliente identificado por compras válidas; no está autorizado automáticamente |
| Cliente general | Identidad configurada para ventas sin cliente individual |
| Comprobante interno | Constancia comercial del sistema, sin validez tributaria SUNAT |
| Crédito o A cuenta | Venta cuyo total origina una obligación pendiente |
| Dashboard | Panel de indicadores operativos |
| Diferencia de caja | Efectivo declarado menos efectivo esperado |
| Egreso | Salida de dinero según naturaleza y movimiento |
| Estado administrativo | Habilitación o deshabilitación de un registro |
| Existencias o stock | Cantidad registrada de un producto |
| IGV | Impuesto General a las Ventas; los precios finales del flujo vigente ya lo incluyen cuando corresponde |
| Límite de crédito | Importe individual autorizado para evaluar nueva deuda |
| Lote | Partida identificada de mercancía, con fechas cuando corresponde |
| Pack o presentación | Agrupación comercial de unidades de un mismo producto, con precio propio |
| Permiso | Autorización para una acción concreta |
| Plazo | Días calendario para el vencimiento de una nueva deuda |
| Recepción | Confirmación del ingreso completo de una orden |
| Relevo | Apertura posterior de la caja en la misma jornada, con efectivo recibido explícito |
| Rol | Conjunto administrado de responsabilidades y permisos |
| Saldo | Importe o cantidad pendiente según el contexto |
| Stock mínimo | Umbral configurado para reposición |
| Ticket promedio | Importe de ventas dividido por su cantidad, según el alcance del filtro |
| Unidad base | Unidad física de existencias; operativamente Unidad, factor 1 y cantidades enteras |
| Vencido | En crédito, saldo positivo con vencimiento anterior al corte; en mercancía, lote cuya fecha pasó |
| Versión | Identificador de cambio que evita sobrescribir modificaciones concurrentes |
| XML | Formato de datos empleado en la hoja de cálculo exportada |

## 16. Capturas y preparación de la entrega

Hay **50 figuras pendientes**, identificadas de CAPTURA 01 a CAPTURA 50 junto al procedimiento correspondiente. No se generaron ni simularon capturas.

Para insertarlas:

1. Utilice una versión identificada del sistema y un entorno autorizado.
2. Capture exactamente la pantalla indicada; no exponga credenciales ni datos personales.
3. Mantenga el número y agregue un pie descriptivo con versión/fecha cuando se confirme.
4. No ejecute operaciones productivas solo para obtener una ilustración.
5. Si una función sigue sin publicar, conserve el marcador y su estado; no sustituya por un diseño ficticio.
6. En Word, use estilos de títulos, tablas y pies de figura; genere índice y paginación automáticos.
7. Antes del PDF final, compruebe cortes de tablas, legibilidad y referencias a las figuras.

Las subfiguras propuestas para 40 y 50 pertenecen al mismo número de figura. Pueden requerir más de un archivo de imagen, sin alterar el conteo de 50 figuras pendientes.

## 17. Fuentes y datos por confirmar

### 17.1. Fuentes de elaboración

Se priorizaron `AGENTS.md`, `docs/ESTADO_PROYECTO.md`, `docs/README.md` y la documentación vigente de ambos repositorios:

- Frontend: `docs/modules/ventas/INTEGRACION_VENTAS_CREDITOS.md`, `docs/modules/compras/INTERFAZ.md`, `docs/modules/seguridad/README.md`, `docs/modules/caja/IMPLEMENTACION_FRONTEND.md`, `docs/modules/reportes/INTEGRACION_API.md`.
- Backend: contratos efectivos de Inventario (secciones 19/20 y complementos posteriores), Compras, Caja y Ventas/Créditos; `docs/modules/reportes/INTEGRACION_API.md`, diagnóstico vigente de Seguridad, `docs/api/FACTILIZA.md` y registro de migraciones.
- Verificación puntual de rótulos y comportamiento: login, menú compartido, Inventario, operaciones de Ventas/Créditos, Usuarios, Empleados y Reportes.

Las confirmaciones recientes de los estados prevalecen sobre pendientes históricos sustituidos: el QR y los packs comerciales fueron comunicados como operativos; Seguridad y analítica permanecen en validación. La discrepancia documental sobre aplicación de CAJA-03 debe aclararse sin reejecutar SQL.

### 17.2. Confirmaciones necesarias para la edición académica final

- Datos de portada, autores, docente, asignatura, sede, periodo y fecha.
- URL oficial, contacto de soporte y responsables de aprobación.
- Versiones exactas publicadas de frontend/backend y disponibilidad de Seguridad y analítica.
- Resultado de aceptación manual pendiente, en particular «A cuenta», validaciones financieras y exportaciones.
- Entorno y datos autorizados para las 50 figuras; autorización para reproducir el QR propio.
- Formato institucional de Word/PDF y eventual inclusión de logotipo institucional autorizado.

**Cierre documental:** contenido elaborado sobre evidencia local; revisión y aprobación humanas pendientes. No se realizaron pruebas, compilaciones, servicios, SQL, commits, push ni despliegues en BOD-DOC-01.
