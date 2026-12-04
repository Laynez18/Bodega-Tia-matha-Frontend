# Decisiones y reservas

Registro consolidado BOD-DOC-01-F · 2026-12-04. No convierte observaciones técnicas en aprobaciones humanas.

## Decisiones relevantes

| ID | Decisión y justificación | Estado de aprobación / origen |
|---|---|---|
| UI-08-01 | Contrato permanente: Bodega Tía Martha, isotipo SVG local de tienda blanca sobre #B91C32; primario carmín único, sidebar neutro, selección suave y azul solo informativo/analítico. Inter y escala 24/18/14/13/12, KPI28–32; botón40/compacto34, campo42, fila44 y táctil44 | APROBADO por solicitud BOD-UI-08 e IMPLEMENTADO sobre UI-07. Sustituye paleta/tipografía/medidas previas, incluida paleta local de Inventario; aceptación humana pendiente. Fuente única: `frontend/ESTANDARES_UI.md` y `assets/themes.css` |
| DOC-01 | Intervenciones delimitadas y documentación persistente con responsabilidades separadas; reduce pérdida de contexto y duplicación | APROBADO por el responsable en BOD-DOC-01-F; implementación documental pendiente de aceptación |
| DOC-02 | Frontend presenta e integra; backend autoriza y determina negocio/finanzas. No contratos inventados ni persistencia financiera ficticia | APROBADO por el responsable en BOD-DOC-01-F |
| DOC-03 | Interfaces operativas compactas; análisis detallados en Dashboard/Reportes; validación manual prioritaria | APROBADO por el responsable en BOD-DOC-01-F |
| DOC-04 | Prioridades provisionales de ROADMAP; cambios solo con aprobación; sin commits/push/despliegues no autorizados | APROBADO por el responsable en BOD-DOC-01-F |
| DOC-05 | Conservar informes y archivo; trasladar inventario de permisos a `modules/seguridad`; no expedientes vacíos | Organización autorizada en BOD-DOC-01-F; aplicada sin eliminar información relevante |
| TEC-01 | Mantener sesión por cookies, API central y CSRF, no JWT ni claves API públicas | Implementación vigente documentada; antecedente de sesión acordada en plan histórico, no se modifica |
| TEC-02 | Administración por documentos completos; persistir preferencias, no DOM administrativo; demo pública conserva navegación persistente | Implementado en BOD-SEG-001 para evitar inicializadores ausentes/eventos duplicados; aceptación humana específica no registrada |
| TEC-03 | Caja usa resultados financieros del servidor, intenciones en memoria y restricciones conservadoras ante ambigüedad | Implementado en BOD-CAJA-02/04; aprobación general de Caja reportada, sin certificación exhaustiva de cada restricción |
| TEC-04 | No traducir `CRE_*` a claves literales ni conceder permisos unilateralmente | Pendiente acuerdo frontend/backend; el mapeo sugerido por BOD-PER-02 no está aprobado |
| UI-07-01 | Identidad roja #B71C1C y acciones azules #0D6EFD, semántica y variantes contrastadas por tema; tokens únicos con aliases legacy | APROBADO por responsable BOD-UI-07 e implementado; aceptación visual integral pendiente |
| UI-07-02 | Compacta predeterminada: sidebar224, header52, cuerpo14, control34, fila38, padding16, gap12, título22, KPI26; targets táctiles44 y crecimiento natural | APROBADO e implementado en BOD-UI-07, sin selector/almacenamiento nuevo ni zoom global |
| UI-07-03 | Login 55/45 desde992, SVG original local, formulario400 y controles48; menú administrativo <992 y marco iframe preservado | APROBADO e implementado BOD-UI-07; lógica login/sesión/permiso intacta |
| UI-07-04 | Ocho etapas visuales en una intervención, Roles piloto; Caja solo compatibilidad, Inventario sin arquitectura nueva; bloqueos funcionales aislados | APROBADO BOD-UI-07; código implementado, checklist humano pendiente; sin commit/push/despliegue |

## Contradicciones y tratamiento

1. **Arranque Railway:** AGENTS afirmaba reemplazo de placeholders y arranque directo de `serve-public.js`; el comentario inicial de `dev-proxy.js` también lo presenta como exclusivo local. `Dockerfile` genera un entrypoint que ejecuta el proxy en producción. Se corrige AGENTS y se documenta la cadena real en Arquitectura; el comentario JS queda intacto por restricción de alcance.
2. **Persistencia de navegación:** BOD-SEG-001 describía documentos completos; BOD-UI-06 confirmó código posterior con shell persistente y documentos de módulo en iframe. BOD-UI-07 actualiza NAVEGACION y preserva ese mecanismo: shell persistente no conserva formularios al cambiar el documento hijo.
3. **Inicio “Pública”:** BOD-PER-02 etiquetaba Inicio como pública por no requerir permiso adicional; BOD-SEG-001 exige sesión en las 14 páginas. Se corrige a “sesión, sin permiso adicional”; no cambia autorización.
4. **Permisos de Créditos:** discrepancia `CRE_*` frente a claves literales atribuidas al backend. Sus matrices no están en este repositorio; no se certifica contrato ni equivalencia. El inventario menciona cuatro rutas en un pasaje y enumera cinco GET en otro: conteo histórico inconsistente, pendiente cotejo externo. También mezcla cuatro claves globales con dos lecturas y un cobro; no implica que todas se exijan en cada acción.
5. **Aprobación de Caja frente a validaciones pendientes:** informes previos dejaban revisión visual/manual pendiente; el responsable ahora informa aprobación funcional/visual anterior. Se registra sin borrar pendientes ni atribuir cobertura a BOD-CAJA-04 sin versión/alcance confirmados.
6. **`aperturada`:** implementación de Caja describe booleano de estado operativo; exportación/administración describe cadenas en `CajaDto`. Pueden ser DTO/contextos distintos, no una equivalencia de tipos. Conservar distinción y verificar contrato backend antes de generalizar.
7. **Plan backend archivado:** propone `/api/caja/*`, reglas de cierre por rol y número de turno generado, frente a informes actuales con `/api/cajas`, `/api/aperturas-caja`, permisos explícitos y campos reales. Se conserva íntegro como histórico, no fuente vigente.
8. **Disponibilidad local y despliegue:** el `ECONNREFUSED` de BOD-CAJA-02 y confirmaciones Railway de 2026-11-28 son antecedentes, no estado comprobado hoy.
9. **Cobertura del inventario:** declara “todas” las claves pero reconoce no haber leído completo Ventas y usa variantes genéricas en otras áreas. Se añade advertencia de inventario no exhaustivo; se corrige la ruta tipográfica `venta/ventas.js` a `ventas/ventas.js`, sin inferir nuevos hallazgos.

## Confirmaciones aún necesarias

- Revisión/commit de contratos backend, matrices citadas y permisos efectivos; validez de asociaciones de Reportes y Empleados.
- Versión y alcance de aprobación de Caja y si incluyó administración/exportación.
- Versión realmente desplegada y resultado de validación integral en entorno autorizado.
- Aceptación documental de esta consolidación y alcance autorizado de la siguiente intervención.
- Aceptación visual integral BOD-UI-07 según [checklist](frontend/PRUEBAS_VISUALES.md); sus valores de diseño ya están aprobados e implementados, no requieren nueva planificación general.

No se toma la ausencia de evidencia como prueba de fallo. Los detalles de pruebas históricas permanecen en sus informes originales.
