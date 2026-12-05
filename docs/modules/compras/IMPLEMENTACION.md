# Integración y validación — BOD-COM-01

## BOD-COM-02 · correcciones vigentes

- `ComprasGestion.Proveedor` y formulario ahora solo RUC/nombre/dirección fiscal/contacto/teléfono/correo/versión. Dos grupos, sin personales/compañía/observaciones; detalle/listado/búsqueda/CSV alineados. Datos históricos no borrados. Factiliza RUC explícito y opcional, nombres canónicos del DTO y fallo sin verificación ficticia.
- El scroll fallaba por `<form>` intermedio dentro de `.modal-content`. Ahora el form es `.modal-content.ui-modal-desplazable` con header/body/footer directos; solo body se desplaza y Bootstrap bloquea fondo. Altura de viewport, barra nativa y acciones accesibles en registro/edición/recepción/detalles/documentos/asociaciones; patrón global opt-in, sin refactor masivo.
- Asociación: backend deja de llamar al validador de compra/recepción que causaba 409; comercial solo exige producto activo. Resultados con búsqueda, Agregar/Retirar y lista inferior; se cargan asociaciones existentes por páginas, nunca catálogo completo. Selección independiente de búsquedas, guardado incremental y versión exacta. Productos sin unidad pueden asociarse, pero siguen bloqueados para operaciones con cantidades hasta configurar Inventario.
- Complemento Inventario: Unidad base en Clasificación al registrar/editar, selección real de PostgreSQL sin IDs hardcodeados; unidad actual y paso, abreviaturas junto a existencias/cantidades. Backend bloquea asignación/cambio con saldos/historia o base ambigua/factor incorrecto; no convierte cantidades ni modifica precio/costo.
- Sin migración: solo consulta backend `docs/database/BOD_COM_02_diagnostico_unidad_base.sql` preparada/no ejecutada para revisar unidades históricas. Backend y frontend deben desplegarse coordinadamente con sus contratos actualizados; no repetir SQL COM-01 ni tocar configuración.

### Checklist manual COM-02 — pendiente

1. Alta/edición RUC natural/jurídico, consulta exitosa/fallida/manual y documento cambiado; nombre completo/dirección fiscal/contactos sin campos redundantes ni datos previos borrados.
2. Todos los modales: escritorio/móvil/zoom/ambos temas, header/pie accesibles, body con barra utilizable, fondo bloqueado y foco/cierre sin scroll horizontal extra.
3. Asociaciones existentes de más de 20: cargar todas, no ver catálogo inicial, buscar nombre/códigos, Solo asociados, agregar/retirar sin duplicar y guardar; conservar selección al buscar y sin pérdida de otras páginas.
4. Producto sin base/paso: asociación comercial permitida, orden/recepción aún rechazada. Revisar diagnóstico SQL manualmente, sin asignación automática.
5. Inventario: unidad en Clasificación, valor actual/abreviatura/paso reales, completar histórico vacío sin operaciones, rechazar cambio con stock/documentos/movimientos (también con saldo cero), base múltiple/factor ≠1. Confirmar que no cambian stock/precio/costo y no se activa V2.

**IMPLEMENTADO / EN VALIDACIÓN**, sin despliegue por el agente.

`compras.html/js/css` reutiliza el documento protegido, shell y API central de sesión/CSRF. Manifiesto público incluye CSS; reiniciar servidor tras actualizar. Sidebar y registro de rutas alineados con permisos nuevos. No se modifica Inventario visualmente ni se gestionan pagos.

Base HTTP `/api/compras/gestion`; contrato en backend `docs/modules/compras/CONTRATO_API.md`. Listados y CSV globales del servidor; no descarga completa para filtrar localmente. Autocomplete remoto con página de 20, debounce/generación y selección explícita; IDs solo en payload. Formularios bloqueados al enviar; UUID estable mientras no cambie payload de alta/recepción, también tras error. Estado/versión del servidor impiden doble recepción incluso si se pierde la respuesta. Errores conservan formulario; no se anuncia éxito simulado ni se hacen reintentos de recepción con datos cambiados automáticamente.

Factiliza usa endpoints existentes de Persona y respuesta `success/data`; cliente/cuota/configuración originales, sin secretos ni servicios duplicados. Revisión focalizada del 502 de DNI no determina su causa productiva; no se declara resuelto ni se cambia Empleados. Resultado visible de consulta no es una certificación persistida por el cliente.

Cloudinary autenticado reutiliza backend existente; JPG/PNG/WebP ≤4 MB/20 MP. No se cargan comprobantes en biblioteca comercial. Consulta con API central Blob/no-store y revocación de URL local; sustitución conserva versiones previas. Validación real del almacenamiento privado y descarga pendiente.

## Aplicación y despliegue

Revisar dependencias instaladas de Inventario/Seguridad/Caja; aplicar manualmente autorizado el único SQL nuevo del backend `docs/database/BOD_COM_01_compras_proveedores.sql` **antes** de desplegar backend. El script no activa motor, concede permisos ni borra/fusiona históricos; duplicados preexistentes de proveedor/persona pueden detener el índice, requieren decisión humana. Recepción requiere un único almacén principal activo configurado: no lo crea ni elige automáticamente si falta/está ambiguo. Tras backend, asignar explícitamente claves `com:` en Seguridad, desplegar frontend, reiniciar estáticos y renovar sesión. No usar escrituras legacy como alternativa.

## Checklist manual breve — pendiente

1. Ambos temas, móvil, teclado y dos submenús; skeleton inicial, carga real, vacío/error/403/401, acciones según permisos (incluido intento directo sin permiso).
2. Más de 20 órdenes/proveedores: combinar filtros/fechas/orden, avanzar y limpiar con búsqueda en curso; contadores independientes de página, sin respuestas tardías; CSV contiene todo el filtrado.
3. Alta manual DNI/RUC, duplicado activo/inactivo, editar/reactivar; Consultar exitoso/fallido/502 y documento modificado: no verificación falsa ni teléfono/contacto inventados.
4. Asociar varias páginas de productos base, buscar/cambiar checkbox/guardar/retirar; conservar otras asociaciones y comprobar que no cambia stock/costos/precios.
5. Orden pendiente con productos y unidades fraccionarias: totales exactos backend, sin variación de existencias/costo/lotes/Caja. Editar diferencias; cancelar con motivo conserva historial y bloquea recepción.
6. Recibir conforme: verificar stock base, último costo, una entrada por partida, lotes/fabricante/vencimientos/reparto exacto, actor/fecha/estado; sin modificaciones posteriores de cantidades/costos. Máximo/paso/vencido/reparto inválido deben rechazar todo.
7. Repetir la misma recepción/UUID y dos peticiones simultáneas (incluidas claves distintas): una sola entrada. En entorno de prueba autorizado provocar fallo tardío de validación documental y comprobar rollback real de stock/costo/lotes/estado; no basta con el toast.
8. Adjuntar/sustituir/consultar comprobante e histórico después de recibir sin tocar importes/stock; sin sesión/permiso no hay bytes ni URL permanente. Confirmar almacenamiento Cloudinary **authenticated**, no público.

No se ejecutaron navegador, DDL ni PostgreSQL/Cloudinary/Factiliza reales. Sintaxis JS y regresiones críticas backend con dobles se registran en estado. FEFO/consumo de lotes y descuento por pack en Ventas, así como corte/motor, siguen pendientes fuera de esta intervención.
# BOD-INV-09 — complemento de cantidades · 05/12/2026

Cantidades de orden/recepción/reparto por lotes enteras, mínimo/paso 1. Suma de repartos exacta, sin tolerancia fraccionaria ni redondeo. Mantiene asociaciones, recepción completa, clientes HTTP y diseño. Backend revalida Unidad/factor 1/paso 1 y cantidades; los documentos anteriores no se alteran. SQL INV-09 preparado en backend, no ejecutado; validación integrada manual pendiente.
# BOD-COR-01 — COM-F01

Orden nueva/editada: solo activos asociados al proveedor; búsqueda/agregado deshabilitados sin selección confirmada o mientras se comprueban asociaciones. Mensaje explícito si no hay productos aptos. Cambiar proveedor con líneas exige confirmación inline dentro del mismo modal (sin modales superpuestos); cancelar conserva proveedor/líneas, confirmar retira líneas y consulta nuevas asociaciones. Respuestas tardías se invalidan y backend revalida asociación al guardar. Recepción/documentos/pagos no intervenidos; sin SQL nuevo. Aceptación manual pendiente.
