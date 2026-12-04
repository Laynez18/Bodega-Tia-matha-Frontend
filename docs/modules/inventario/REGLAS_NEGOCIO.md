# Reglas y límites — Inventario

BOD-INV-02-F · 2026-12-04. **Reglas de interfaz aprobadas por el responsable**, no sustituyen reglas de negocio ni contrato backend. Solo INV-F-01/02 están implementadas en esta intervención.

**Actualización BOD-INV-03-F:** autorizado e implementado el rediseño visual de seis secciones con lecturas heredadas. Se autoriza retirar Kardex de la navegación de Inventario conservando su código para Reportes. Mantenimiento no se retira hasta contar con reemplazos operativos. No se aprueban DTO, permisos nuevos ni reglas de stock/costos por esta autorización. Formularios nuevos preparados pero no operativos; detalle de límites en [INTERFAZ.md](INTERFAZ.md).

## Organización aprobada

- Gestión de productos y categorías exclusiva de Inventario como destino. No retirar su acceso en Mantenimiento hasta contar con sustitutos operativos y validados.
- Secciones destino: productos y variantes comerciales; categorías y subcategorías; marcas; unidades de medida; existencias y ajustes; lotes y vencimientos.
- Kardex se trasladará a Reportes conservando datos y funcionalidad; BOD-INV-03-F retira el acceso de Inventario, no su implementación ni sus datos.
- Mantener diseño actual, componentes compartidos y operación compacta/adaptable; análisis detallado en Reportes.

## Consulta y operaciones

- Inactivos ocultos por defecto, con filtro explícito para consultarlos.
- Estado administrativo (activo/inactivo) separado de estado de existencias. Cero stock no significa inactivo.
- Indicadores: productos activos, existencias, stock bajo y sin stock. Ámbito/unidad/criterio de cómputo pendientes del contrato; no sumar magnitudes incompatibles.
- Tabla de productos con imagen, nombre, clasificación, **costo solo autorizado**, precio de venta, stock y acciones. No utilizar precio mayorista en la nueva interfaz.
- Buscar por nombre, código interno y comercial; filtrar categoría, subcategoría, marca y estado.
- Paginación real de **20 registros** y exportación de **todos los resultados filtrados**, no solo página visible. Fuente real y permisos idénticos a la consulta; nunca exportar mocks ni costos no autorizados.
- Sin edición directa de stock. Ajustes mediante formulario con **motivo obligatorio**, operación autorizada y validación final del backend; no escribir saldos arbitrariamente.
- Mostrar resumen del historial del producto, alertas de vencimiento y distinción de stock físico/disponible. No deducir stock disponible sin regla acordada del servidor.

## Multimedia y lectura

- Una imagen principal por variante y biblioteca multimedia en modal reutilizable.
- Carga a **Cloudinary mediante autorización firmada del backend**. Selección de plataforma aprobada; contrato e implementación pendientes. Ningún secreto de firma en frontend.
- No aceptar URLs externas arbitrarias ni implementar captura directa de fotografías. No confundir cámara para leer códigos con captura para cargar imágenes.
- Reservar espacio para etiquetas, escáner USB y cámara; no implementarlos en BOD-INV-02-F.
- **No implementar lector remoto ni QR de emparejamiento**. Esa exploración de BOD-INV-01-F queda excluida del alcance actual.

## Seguridad implementada y límites

- INV-F-01: valores de Inventario y mensajes de error se representan mediante nodos/texto, no HTML interpretado. Nombre/descripción de categoría ya usaban texto seguro; acciones y error de categorías se construyen ahora con nodos seguros.
- INV-F-02: sin fallback a productos. Acción de desactivar categoría deshabilitada y excluida del despacho de escrituras, incluso si se fuerza un clic/atributo desde DOM.
- Autorización real, validación de datos, permisos, cookies y CSRF siguen siendo responsabilidad de sus mecanismos existentes/backend. Bloqueo visual no sustituye autorización.
- No persistencia ficticia, cambios financieros locales ni nuevos endpoints.

## Pendiente de aprobación o contrato

Políticas de reservas, stock negativo/disponible, costos y visibilidad, motivos/tipos de ajuste, lotes/vencimiento, unidades/conversiones, variantes/presentaciones y normalización/unicidad de códigos. La estructura visual aprobada no resuelve estas políticas.

También faltan DTO, permisos exactos, filtros, paginación, totales/indicadores, historial, exportación consistente y autorización multimedia. Detalle en [INTEGRACION_API.md](INTEGRACION_API.md); secuencia y validación en [PLAN_IMPLEMENTACION.md](PLAN_IMPLEMENTACION.md).
