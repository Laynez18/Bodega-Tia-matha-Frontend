# BOD-UI-06 — Plan maestro de mejora visual

2026-12-04 · **DIAGNOSTICADO** · Propuesta técnica pendiente de aprobación humana. Rediseño **no implementado**. Despliegue: no realizado.

> **Actualización BOD-UI-07:** decisiones principales aprobadas e implementadas dentro de una intervención con ocho etapas. Las secciones 1–8 siguientes conservan el antecedente BOD-UI-06; no describen tareas todas pendientes hoy. Estado vigente en [Ejecución BOD-UI-07](#ejecución-bod-ui-07), medidas definitivas en [Estándares](ESTANDARES_UI.md) y aceptación humana en [Checklist](PRUEBAS_VISUALES.md). Sin commit/push/despliegue.

## 1. Alcance y fuentes

Plan transversal, no auditoría funcional nueva. Se reutilizan todas las guías de `docs/frontend/`, BOD-UI-05, reglas de Inventario y antecedentes de Caja. Lectura focalizada de tokens/estilos compartidos, sidebar/marco, muestras de HTML de los diez módulos y configuración visual del gráfico de Inicio.

Sin cambios HTML/CSS/JS, contratos, autenticación, reglas o backend. Sin dependencias, builds, suites generales, servicios, acceso a producción, commits, push ni despliegues. No se inspeccionó el repositorio backend ni se intervino en su arquitectura de Inventario.

**Responsabilidades documentales:** aquí diagnóstico, componentes, módulos y secuencia; [ESTANDARES_UI.md](ESTANDARES_UI.md) concentra dimensiones/tokens; [COMPONENTES_UI.md](COMPONENTES_UI.md) documenta APIs existentes y adopción; [PROPUESTA_LOGIN.md](PROPUESTA_LOGIN.md) conserva diseño específico. No replicar contratos ni reconstruir informes anteriores.

Leyenda: **C** confirmado en código/declaraciones; **R** efecto visual pendiente de navegador; **V** presentación; **UX** interacción; **F** comportamiento funcional; **B** dependencia backend. No se midieron pasos reales, tiempos, desbordamientos renderizados ni densidad actual.

## 2. Diagnóstico visual focalizado

| ID | Evidencia concreta | Clasificación / reserva |
|---|---|---|
| VIS-01 | `themes.css:18` usa azul; `style-modular.css:8-16` define otra paleta roja/grises y redefine `--color-border`; sidebar usa `#B71C1C` inline. Inicio usa `.card-kpi`, resto `.card` y existe otra familia `.kpi-card` | C · V: fuentes redundantes y cascada difícil de controlar. Coexistencia de rojo comercial/azul de acción puede ser legítima; lo injustificado es ausencia de roles/aliases |
| VIS-02 | `theme.js:9` y temas usan `oscuro`; overrides de formularios/tablas/modales en `global.css:152` exigen `dark` | C · V/F: selector incompatible; R sobre apariencia final según otros estilos. Resolver con alcance aprobado de presentación, no modificar gestión de preferencias |
| VIS-03 | `style-modular.css:16,28` vuelve a declarar borde claro/oscuro y mantiene blancos/grises fijos; hover oscuro `.table-modular` tiene fondo rosa pálido con texto blanco | C · V: riesgo de contraste y sobrescritura según orden; evaluar estados no solo pantalla inicial |
| VIS-04 | Tamaño base 14 px; móvil `.btn-sm` 0.75rem y badge 0.65rem en `global.css:289-317`; tablas modulares uppercase 0.75rem; KPI 1.875rem; mezcla de `h4`, `h5`, `fs-*` | C · V/UX: proliferación y mínimos muy bajos; no todos los valores corresponden a px fijos porque dependen de rem/cascada |
| VIS-05 | `main p-3 p-md-4`, títulos `mb-4`, tarjetas con header/body y `g-4` en Inicio; login `col-md-4`/`p-5`/`vh-100` | C · V; R de espacio desperdiciado/recorte. No hay medición suficiente para afirmar reducción exacta del 20 % |
| VIS-06 | `global.css:357-359` oculta todas las columnas 8+ bajo 576 px. Créditos tiene Acciones en octava columna HTML; Inventario conserva acciones generadas en esa posición según diagnóstico | C · V/UX; riesgo de pérdida de acceso, no “responsive” satisfactorio |
| VIS-07 | Sidebar inline 250 px, offcanvas HTML 250 px frente regla móvil 280 px, skeleton navegación 250 px, header del marco 64 px | C · V: medidas duplicadas; posibles saltos al cargar. Se necesitan tokens comunes del shell/skeleton |
| VIS-08 | “Mini Market” en sidebar/móvil frente “Bodega Tía Martha” en marco/propuesta de login. Caja usa h1/h2 con clases visuales; otros módulos h4/h5 directamente | C · V/UX: denominación y jerarquía semántica dispares. No inferir identidad roja o azul nueva por un solo archivo |
| VIS-09 | Compras/Ventas mezclan grupos `col-md-*`, checkbox `ms-3` y `align-self-end`; Roles/Reportes usan `overflow-hidden`, Caja `overflow-auto` y marco fija altura | C · V; R de alineación, recorte y scroll. Revisar en documento superior y contenido del iframe |
| VIS-10 | Guías describen administración por documentos completos sin shell persistente; código actual `verificar-sesion.js:62-69` crea `crearMarcoNavegacion` con iframe y `marco-navegacion.js` sincroniza tema/historial | C · F/UX: documentación anterior incompleta para código actual. Shell persiste, documento del módulo cambia; no implica conservación de formularios. No rediseñar navegación ni migrar a SPA durante mejoras visuales |
| VIS-11 | `global.css:64` referencia `--color-primary-rgb`, no definido en los archivos de tokens revisados; estilos alternativos de focus y cargas con medidas propias | C · V/UX: revisar resolución real del anillo y fallback; no afirmar ausencia absoluta de foco sin renderizar |
| VIS-12 | Inicio configura Chart con rojo fijo (`inicio.js:91-92`), estados KPI usan colores de marca incluso para métricas no negativas | C · V: falta rol de serie y adaptación de tema; no extrapolar datos/series disponibles |

### Contraste: comprobación aritmética dirigida

Fórmula de luminancia relativa sRGB sobre colores planos opacos; no captura de estilos computados ni suite. Ratios aproximados:

| Par declarado/candidato | Ratio | Lectura para texto normal (objetivo 4.5:1) |
|---|---:|---|
| Blanco / rojo `#E53935` de `.btn-rojo` | 4.23 | Insuficiente para texto normal |
| Blanco / naranja `#F57C00` de badge | 2.70 | Insuficiente |
| Blanco / gris `#9E9E9E` de badge | 2.68 | Insuficiente |
| Blanco / azul oscuro-tema `#3d8bfd` | 3.33 | Riesgo en CTA si texto queda blanco |
| Blanco / azul `#0d6efd` | ≈4.50 | Cercano al mínimo; verificar estados reales y no redondear para certificar |
| Blanco / rojo comercial `#B71C1C` | 6.57 | Compatible con texto normal en ese par plano |
| Borde `#2c333d` / panel `#1a1f27` | 1.30 | No basta como único indicador de un control; puede servir de divisor decorativo |

No se afirma que todas esas clases estén visibles en todos los módulos. La paleta y roles propuestos están solo en Estándares; preservan marca sin reutilizar colores inadecuados para texto.

## 3. Matriz de componentes

Dimensiones de destino referidas a [Estándares](ESTANDARES_UI.md#sistema-visual-propuesto--bod-ui-06). **Global** significa reutilizable posteriormente, no modificación global autorizada ahora.

| Componente | Implementación actual / problema | Mejora propuesta | Reutilización / tipo |
|---|---|---|---|
| Sidebar/navegación | `sidebar.html`, `inject-sidebar.js`, navegación y marco; anchos/identidad y offcanvas duplicados | Token único de ancho, marca consistente, selección y foco claros, enlaces autorizados sin recrear catálogo | Global, V/UX; ciclo de navegación F separado |
| Encabezado general | `.ui-encabezado-navegacion`, marca/usuario y menú; header legacy móvil en vistas | Un header de shell con altura mínima por densidad, sin duplicarlo dentro de iframe | Global, V; comprobar documento anfitrión y módulo |
| Título de módulo | `h4 mb-4` frente `h1.h4` en Caja | Un título semántico, acción primaria alineada, sin banda vacía ni repetición en tarjeta | Global, V |
| Pestañas | Bootstrap + `pestanas.js`, hashes y overflow | Misma altura/activo/foco; scroll interno visible y acceso teclado. No convertir subpestañas en rutas nuevas por CSS | Global V/UX; problemas de hashes F |
| Indicadores | `.card-kpi`, `.kpi-card`, `.card`; iconos 48 px y hover elevado | Un patrón: label/valor/contexto; evitar headers grandes para un solo icono. Operación solo indicadores necesarios | Global V; cómputo B |
| Tablas | `.table`, `.table-modular`, columnas ocultas por índice | Densidad común, texto legible, números a derecha, acciones visibles, títulos/colspan correctos y scroll propio | Global V; mapeo de datos F/B |
| Buscadores/filtros | Datalists privados comerciales, filtros Caja y fechas Reportes | Toolbar uniforme, criterios activos, Limpiar/Aplicar coherentes; distinguir filtro local de remoto | Presentación global; selector reutilizable futuro UX/F |
| Paginación | Anterior/Siguiente en Caja; ausencia en Inventario documentada | Componente visual con estado ocupado/rango cuando exista; no inventar totales ni cambiar tamaño de Caja | Global V; paginación real B/F |
| Botones | Bootstrap, `.btn-rojo`, iconos sin label en vistas legacy | Primario/secundario/destructivo inequívocos, mismo alto, target táctil y nombre accesible | Global V/UX; bloqueo compartido existente |
| Formularios | Grid variable, validación compartida en Login/Roles y propia en legacy | Labels/ayuda/errores consistentes, ancho por dato, sin saltos y envío único | Global V/UX; reglas F/B inalteradas |
| Selectores | `select`/`datalist` nativos, ID oculto comercial | Altura y estado visual comunes; preservar selección inequívoca. No añadir autocompletado remoto sin contrato | Global V; extracción funcional separada |
| Modales | Bootstrap con tamaños normal/lg/xl y helpers de confirmación | Tres anchos de referencia, pie coherente, foco/restauración y scroll accesible, no modal sobre modal | Global V/UX; preservar bloqueos financieros |
| Menús de acciones | Botones inline y dropdown Bootstrap, anchuras variables | Mantener acción frecuente visible; secundarias en menú con nombre/teclado, no esconder toda la operación tras tres puntos | Global V/UX; migrar por módulo |
| Estados administrativos/operativos | Badges rojo/verde/amarillo de distintas familias | Etiqueta + semántica de dominio, distinguir inactivo/sin stock/cerrado/pendiente | Patrón global V; significado B |
| Alertas/notificaciones | `toast`, alertas inline y `alert()` heredado | Error persistente junto a operación y toast para evento; evitar mensajes duplicados | Helpers existentes, migración UX explícita |
| Skeletons | `skeleton`, `mostrarSkeletonTabla`, carga de vista/shell | Misma huella que contenido final y carga localizada al refrescar; shell solo al entrar/autorización | Global V/UX, sin retrasos artificiales |
| Vacíos | Texto manual, `.alerta-vacia` 3rem de padding, `estadoInterfaz` | Vacío compacto con contexto y acción pertinente, distinto de error/no autorizado | Global V/UX |
| Errores | `estadoDesdeError`, errores manuales y validación por campos | Recuperación de lectura, contenido/entrada conservados cuando sea seguro, mensajes reales y texto seguro | Global UX; sesión/CSRF no se cambian |
| Confirmaciones | `confirmar`, `window.confirm` legacy y confirmaciones financieras | Consistencia visual/foco; no reducir confirmaciones financieras ni añadirlas a cada lectura | Helper existente; UX/F por intervención |
| Gráficos | Inicio: Chart/canvas y rojo fijo; Reportes principalmente tablas/indicadores | Tokens de serie, leyenda/unidad/rango, tabla alternativa; 240–320 px de alto, sin 3D ni indicadores decorativos | Reusar recurso ya existente, sin nueva librería; datos B |
| Scroll/responsive | Marco con iframe, contenedores overflow diversos y columnas ocultas | Un scroll por región y scroll horizontal de tabla; pie visible con teclado/zoom; sin ocultar datos por índice | Global V/UX, riesgo transversal alto |
| Exportación/herramientas | Helper visible de Caja; CSV privado Reportes; requisito futuro Inventario completo | Etiquetas “página visible”/“resultados filtrados” explícitas; progreso/error según capacidad real | Presentación común; recopilación B/F por módulo, no unificar alcance |

## 4. Revisión por módulos, sin reauditoría funcional

| Módulo / evidencia reutilizada | Diferencia injustificada o riesgo | Adaptación propuesta / exclusión |
|---|---|---|
| Login / BOD-UI-05 | Tarjeta estrecha y espaciosa, marca ausente; escala pública distinta es justificable | Conservar propuesta 55/45 y formulario prioritario móvil; aprobar arte/copy. No tocar autenticación |
| Inicio / HTML KPI y gráfico | `.card-kpi` roja, uppercase/metadatos pequeños, espacios `g-4` y chart fijo | Normalizar tarjeta, contraste, filtro y tabla de respaldo. Mantener carácter analítico; datos reales y ámbito antes de agregar indicadores |
| Seguridad / muestra Roles + guías | Adopción compartida desigual y jerarquía semántica distinta de Caja; matriz de permisos ancha | Roles como piloto de componentes sin operación financiera; revisar otras subpáginas antes de migrarlas, no auditoría nueva de seguridad |
| Mantenimiento / muestra de títulos/tablas | Mismo título repetido en contenedores y botones pequeños; estados legacy | Uniformar listado/formulario de forma incremental; no retirar productos/categorías hasta sustitución aprobada en Inventario |
| Inventario / reglas BOD-INV-02-F | Columnas/acciones y estados señalados ya en auditoría; estructura nueva aún depende del backend | **Sin intervención de código**. Usar sistema visual en futura estructura de variantes/catálogos/existencias/lotes; costo autorizado, no mayorista, no stock editable, ajuste con motivo, 20 y exportación completa según contrato |
| Compras / grid/modal comercial | Anchuras y checkbox con margen sobre columnas dificultan alineación; selección repetida | Mejorar grid/barra de detalle y botones conservando operación; no reducir validaciones, turno ni intención financiera |
| Ventas / grid/modal comercial | Misma tarea de selección con composición distinta y totales repartidos | Alinear selector/cantidad/Agregar; totales y acción final claros. No modificar precio, IGV, pago o vuelto ni persistir carrito financiero |
| Créditos / tabs y tabla de cuentas | Acciones en columna 8 vulnerable a ocultación móvil; tipología de badges/acciones | Mostrar saldo/vencimiento/acción claramente, preservar cobro seguro; permisos pendientes BOD-PER-02 son bloqueo funcional, no defecto CSS |
| Caja / expediente y HTML | h1/h2, estados localizados, filtros y guardas son avances aprobados; no exigir molde de dashboard | **Referencia funcional**, no reconstrucción. Solo verificar compatibilidad de tokens/tema/scroll; cambios locales posteriores expresamente autorizados |
| Reportes / HTML + diagnóstico Inventario | Overflow y subpestañas; indicadores sin convención común; alcance exportación no claro | Filtros/rango/tabla/gráficos útiles y desgloses reales. CSV ficticio y navegación de Kardex son pendientes funcionales separados; no embellecer datos falsos |

Diferencias justificadas: login público ilustrado; Inicio/Reportes analíticos; Caja financiera con confirmación/reconciliación; tabla de permisos especializada. Consistencia no significa idéntica cantidad de pasos o igual tamaño de todas las columnas.

## 5. Experiencia de usuario y límites funcionales

- **Pasos:** no se contó una operación real. En validación futura medir abrir contexto → seleccionar → capturar → revisar → confirmar; eliminar repetición de títulos, aperturas de menú y reelección innecesaria, nunca confirmaciones de importe/UUID o autorización. Comparar pulsaciones/tiempo/errores sin fijar un número inventado.
- **Acción principal:** una por contexto, alineada al encabezado o pie; mantener Agregar detalle junto a cantidad/precio y Guardar separado del carrito, sin simular acciones que no existen.
- **Teclado:** orden DOM lógico, foco visible, labels y nombres de iconos; Enter no debe duplicar escrituras; Escape/cancelación y restauración de foco de modal se conservan. Acciones no dependen de hover.
- **Feedback localizado:** skeleton solo en región consultada, botón ocupado en escritura; no bloquear toda la pantalla por un filtro. No retirar barrera global de autorización ni su skeleton.
- **Repetición:** reutilizar bloqueo/restauración de botones e intenciones financieras existentes. Densidad no es razón para quitar idempotencia ni reintentar escrituras ambiguas automáticamente.
- **Conservación:** marco persistente no conserva formulario al reemplazar documento del iframe. Preferencias/filtros no sensibles podrían conservarse tras aprobación; **no** guardar contraseñas, snapshots financieros, pagos, stock o borradores comerciales en almacenamiento local para “evitar recargas”.
- **Errores recuperables:** permitir corregir/reintentar lecturas y mantener entrada cuando el flujo lo permite; no presentar error como vacío/cero ni recarga total como única respuesta. Logout/401/CSRF siguen sus mecanismos existentes.
- **Permisos:** filtros de interfaz y acciones deben coincidir con contrato real; ocultación CSS no autoriza. Resolver BOD-PER-02/contrato Inventario en sus intervenciones, no remapear claves en un rediseño.
- **Persistencia de navegación:** preservar shell, historial, sincronización de tema y ciclo documental actual; no reintroducir SPA administrativa ni cambiar iframe aquí. Revisar guías desactualizadas antes de tocar shell en una fase autorizada.

## 6. Arquitectura del sistema de diseño propuesto

Mantener Bootstrap, Poppins, iconos, CSS/JS compartidos existentes. `themes.css`: tokens semánticos/densidad; `global.css`: reglas base; `componentes-ui.css`: presentación de helpers; `style-modular.css`: aliases legacy durante migración, sin otra raíz de tokens ni borrado masivo.

Aplicar primero tokens nuevos con ámbito opt-in a vista piloto; **no cambiar de golpe selectores globales usados por todos los módulos**. Para shell, sincronizar tokens entre documento superior e iframe por estilos compartidos; no asumir que una variable local del padre se hereda dentro del documento hijo. Si se aprueba perfil compacto, decidir propagación sin alterar sesión.

La galería `/ui/componentes.html` podrá servir como catálogo de estados normal/compacto en una fase autorizada. No agregar un framework, librería de gráficos o selector de densidad ahora.

## 7. Intervenciones independientes propuestas

IDs de planificación **UI06-F1 a F6**, no IDs ejecutados ni aprobaciones de implementación.

| Orden | Intervención / entrega acotada | Prioridad | Complejidad | Riesgo | Dependencia / puerta de salida |
|---|---|---|---|---|---|
| 1 · UI06-F1 | Fundamentos: tokens/escala, resolver colisiones y tema `dark`/`oscuro`, contraste/focus, perfil opt-in en galería | P1 | Media | Alto por cascada | Aprobación paleta/densidad; muestra normal/compacta y temas antes de alcance global |
| 2 · UI06-F2 | Shell, sidebar, encabezado/skeleton, identidad y breakpoint | P1 | Alta | Alto | F1; conciliar guía con marco iframe actual; comprobar móvil, historial, scroll y permisos sin alterar guard |
| 3 · UI06-F3 | Tablas, formularios, toolbars, menús, estados/paginador visual; piloto Roles | P1 | Media/alta | Medio/alto | F1/F2; aceptación de legibilidad/foco/errores, sin contratos nuevos |
| 4 · UI06-F4 | Adaptación operativa: una intervención por módulo, nunca lote simultáneo | P2 | Alta por conjunto | Alto en finanzas | F3 y permiso/contrato de cada módulo. Mantenimiento primero; Créditos cuando permisos estén conciliados; Compras/Ventas individualmente; Inventario en espera backend; Caja solo compatibilidad |
| 5 · UI06-F5 | Inicio y Reportes: indicadores, filtros, tablas y gráficos útiles | P2 | Alta | Alto en interpretación | Tokens/componentes estables y datos válidos; resolver CSV ficticio/Kardex en alcance funcional autorizado antes de certificar informe |
| 6 · UI06-F6 | Responsive, teclado/zoom, densidad comparada y consolidación de aliases | P1 como criterio de todas las fases; P2 para consolidación | Media | Medio/alto | Matriz de módulos aceptada; no borrar legacy hasta migrar consumidores |

Login BOD-UI-05 puede implementarse por separado tras aprobar arte/copy y fundamentos F1; no bloquear operaciones por él ni obligarlo a densidad compacta.

Cada intervención: baseline visual manual → cambio acotado → comparación → aceptación humana → actualización de documentación. Detener si cambia payload, autorización, orden financiero o visibilidad de acciones críticas; pedir alcance específico. Pruebas y despliegue futuros requieren su autorización, no se ejecutan por este plan.

## 8. Criterios de aceptación y decisiones

**Ya aprobados como principios:** compactación aproximada 80 %, consistencia/reutilización, accesibilidad, operación directa y análisis reservado a Inicio/Reportes. Reglas de Inventario no se redefinen.

**Pendiente aprobación:** paleta con roles rojo/azul y nuevos pares oscuros; valores de escala y densidad inicial; sidebar 224/240 y breakpoint 992; estrategia opt-in/aliases; orden de pilotos; arte/copy de login. No se aprueba automáticamente una preferencia de densidad persistida.

**Pendiente validación:** capturas y medición de tarea de referencia (mismos datos), contraste computado real de estados, viewport 320/375/768/1024/1440, zoom 200 %, teclado, mensajes largos, cargas, permisos y transiciones del shell. Reducir huella sin perder controles/datos ni alterar reglas; no hay certificación actual de estos puntos.

**Dependencias no visuales:** contratos/permisos/stock/costos de Inventario, sincronización Créditos, exportaciones reales y datos/rangos para análisis. No proponer nuevos campos/endpoints o indicadores financieros calculados unilateralmente.

BOD-UI-06 entrega exclusivamente cinco documentos creados/actualizados. Conserva los cambios preexistentes y no modifica roadmap funcional ni prioridad backend.

Verificación documental: 57 referencias locales de los cinco documentos sin destinos inexistentes; `git diff --check` sin observaciones. Los cambios JS previos de INV-F-01/02 permanecen intactos; no son parte de esta intervención.

## Ejecución BOD-UI-07

**IMPLEMENTADO en código, pendiente aceptación humana; no CERRADO.** La aprobación del responsable fija compacto predeterminado, dimensiones, semántica rojo comercial/azul operativo y ejecución integral. No se añaden contratos o lógica financiera.

| Etapa | Entrega realizada | Límites de validación |
|---|---|---|
| 1. Fundamentos | Tokens centralizados; compacto 34/38/52/224, muestra normal en galería; tinta semántica/focus y compatibilidad `dark`/`oscuro`; aliases legacy | Galería/primer piloto Chrome antes de extensión. Meta 80 % no medida comparativamente |
| 2. Login | 55/45, SVG original estático, CSS local, controles 48 px, mismo formulario y scripts; dos recursos nuevos en manifiesto | Capturas y validación local sin credenciales reales |
| 3. Shell | Sidebar/marca/skeleton coherentes, menú <992, header mínimo52, scroll de documento en iframe | Historial/guard/autorización no reimplementados |
| 4. Componentes | Tablas/controles/modales/badges/alertas unificados; sin ocultación por columna; nombres accesibles y números alineados mediante mejora visual de `theme.js` | Helpers de carga/confirmación y requests permanecen intactos; tabla de permisos solo recibe nombres accesibles |
| 5. Piloto Roles | Activación inicial opt-in; tabla, controles/modal y estados | Render con fixture, sin crear/editar rol real. Matriz visual en su página, sin cambiar asignaciones |
| 6. Operativos | Clases compartidas en Seguridad completa, Mantenimiento, Compras, Ventas, Créditos; grid de detalle/checkbox y totales comerciales más claros | Caja solo activa compatibilidad visual; Inventario solo estándar compartido/cabeceras. JS INV-F-01/02 preservados |
| 7. Inicio/Reportes | Indicadores legacy mapeados al mismo sistema, gráfico existente con tokens y reacción a tema sin fetch, filtros con labels | No se corrigen fuentes de indicadores, CSV ficticio ni subpestañas; datos/series/cálculos inalterados |
| 8. Responsive | Referencias de ancho, scroll localizado, acciones accesibles, tamaños táctiles y login de baja altura | Zoom real 200 %, táctil físico y validación integral humana pendientes |

### Archivos y compatibilidad

- Fundamentos: `assets/themes.css`, `global.css`, `style-modular.css`, `componentes-ui.css`.
- Shell: `sidebar.html`, dimensiones de `inject-sidebar.js`, clase responsive de `marco-navegacion.js` y offset/fondo de carga en `proteccion-inicial.css`. Reglas de ocultación/autorización conservadas.
- `theme.js`: mantiene preferencias originales; añade solo observación DOM para nombres de botones, nombres de switches de matriz y alineación numérica. No registra envíos/clicks comerciales ni realiza requests.
- HTML: activación `ui-visual` en galería/Login y páginas administrativas; cabeceras Mantenimiento/Inventario alineadas con celdas ya existentes. No traslado de productos/categorías/Kardex.
- `compras.html`/`ventas.html`: redistribución de columnas y clases de totales; mismos IDs, inputs, restricciones y handlers.
- `inicio.js`: únicamente colores/ejes y actualización de presentación del gráfico al cambiar tema. No modifica consultas, cálculos ni series.
- Login: SVG/CSS nuevos, HTML y manifiesto; `login.js`/`loginForm.js` intactos.

### Excepciones y bloqueos conservados

1. **Permisos independiente:** `seguridad/permisos.js` busca Guardar con `#pane-permisos .btn-primary`, selector no presente en `seguridad/permisos.html`; además `guardarMatriz` referencia `obtenerSesionRemota` sin importarlo. Hallazgo localizado al comprobar matriz; no se repara por implicar flujo funcional de permisos. No afirmar que guardar matriz funciona.
2. **Reportes:** CSV ficticio INV-F-07 y navegación de subpestañas/Kardex INV-F-09 siguen abiertos. No se considera corregida la integración al cambiar presentación.
3. **Inventario:** no se implementan nueva arquitectura, paginación, exportación completa, multimedia ni escáneres; dependen de backend. No se toca su JS ni la protección de categorías en Mantenimiento.
4. **Validación real:** no hay certificación de Caja ni de transacciones por esta intervención. Solo comprobaciones visuales locales con API simulada y escrituras bloqueadas.

Resultados concretos y pendientes se registran exclusivamente en [PRUEBAS_VISUALES.md](PRUEBAS_VISUALES.md), sin informe separado por etapa.
