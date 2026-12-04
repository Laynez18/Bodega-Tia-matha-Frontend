# BOD-UI-05 — Propuesta visual del login

Fecha: 2026-12-04 · Estado: **DIAGNOSTICADO**, propuesta pendiente de aprobación humana. **Sin implementación ni despliegue.**

> **Actualización BOD-UI-07:** propuesta aprobada e implementada en `login/login.html` y `login/login.css`, con SVG original local `assets/ilustraciones/bodega-login.svg` (800×600, transparente, sin scripts/remotos ni marcas de terceros). Controles 48 px, formulario máximo 400 px, 55/45 desde 992 y formulario prioritario móvil. Se conservaron IDs/nombres y ambos controladores de login sin cambios. Manifiesto público actualizado. Los apartados siguientes conservan la propuesta de origen, no son tareas todavía sin ejecutar.
>
> Tokens definitivos en [ESTANDARES_UI.md](ESTANDARES_UI.md); rojo comercial y azul operativo diferenciados, variantes oscuras con texto contrastado. Se revisaron capturas reales locales de Chrome (login 1440 y 375) y geometría en los cinco anchos de referencia; no se probaron credenciales reales ni integración backend. Arte y resultado final pendientes de aceptación humana, no CERRADO. [Checklist](PRUEBAS_VISUALES.md).

## 1. Alcance y situación actual

Revisión estática de `login/login.html`, `login/loginForm.js` y recursos visuales compartidos que carga el login. No se revisaron otros módulos ni se repitieron auditorías.

La pantalla actual es una tarjeta centrada (`col-md-4`, `vh-100`, padding `p-5`), sin ilustración ni identidad comercial visible. Esa combinación ofrece poco espacio útil en anchos intermedios y depende de una altura fija; el efecto visual todavía requiere comprobación en navegador.

Se propone cambiar exclusivamente la presentación, conservando usuario, contraseña, opción de recordar, envío, mensajes y navegación actuales. No añadir recuperación de contraseña, registro, acceso social, nuevos campos o promesas de seguridad sin funcionalidad existente.

## 2. Recursos reutilizables

| Recurso existente | Uso propuesto |
|---|---|
| Bootstrap 5.3.0 ya incluido | Grid, controles, espaciado y botón; sin instalar dependencias |
| `assets/fonts.css` | Poppins 400/500/600/700 y fallback Segoe UI/sistema |
| `assets/themes.css` | Tokens de color, texto, fondos, borde, radio y sombra; respetar tema guardado |
| `assets/global.css` | Apariencia compartida de tarjetas, botón primario, controles y estados oscuros |
| `assets/style-modular.css` | Mantener inclusión existente; no convertir el login en una pantalla administrativa |
| `assets/theme.js` y script temprano del login | Conservar aplicación del tema sin cambios de funcionamiento |
| `assets/componentes-ui.js` ya usado en `loginForm.js` | `conBotonCargando`, validación por campo, limpieza y toast de expiración |
| `#alertaLogin` | Error general accesible, sin interpretar HTML |

No hay imagen ni logo referenciado en el HTML del login. La búsqueda de SVG/PNG/JPG/JPEG/WebP/AVIF en `assets/` no encontró una ilustración reutilizable. Se propone identidad tipográfica, no inventar un logotipo oficial. La ilustración será un recurso nuevo pendiente de creación y aprobación; no se generó en esta intervención.

## 3. Composición de escritorio

Desde **992 px**, dos paneles de altura mínima de ventana y proporción **55 % / 45 %**, sin tarjeta flotante exterior ni sombra excesiva:

```text
┌────────────────────────── 55 % ─────────────────────┬────────── 45 % ──────────┐
│ Bodega Tía Martha                                   │                          │
│                                                    │ Iniciar sesión           │
│       Ilustración de una bodega de barrio           │ Accede a tu espacio      │
│       Fachada, mostrador y pocos productos          │ de trabajo.              │
│                                                    │                          │
│ Tu bodega, mejor organizada.                        │ Usuario                  │
│ Una forma sencilla de gestionar tu día a día.       │ Contraseña               │
│                                                    │ Recordar…                │
│                                                    │ [       Ingresar       ] │
└────────────────────────────────────────────────────┴──────────────────────────┘
```

- **Panel izquierdo:** fondo `--color-surface`, identidad arriba, ilustración en la zona central y mensaje breve debajo. Contenido interior máximo 560 px, padding adaptable 32–64 px; conservar aire sin elementos decorativos dispersos.
- **Panel derecho:** fondo `--color-bg-card`, separación mediante borde de 1 px `--color-border`. Formulario centrado, ancho útil máximo **400 px**, padding lateral de panel 32–48 px. El formulario no hereda el estrecho `col-md-4` actual.
- **Altura:** proponer `min-height: 100svh` con fallback `100vh`, nunca altura fija/overflow bloqueado; permitir scroll cuando contenido, zoom o teclado lo requieran.
- **Controles:** altura objetivo 48 px; botón de ancho completo, separación entre grupos 20 px; labels 8 px sobre input. Radio compartido de 8 px. Sin inputs con solo placeholder ni borde invisible.
- Copy propuesto sujeto a aprobación: marca **“Bodega Tía Martha”**, mensaje **“Tu bodega, mejor organizada.”**, apoyo **“Una forma sencilla de gestionar tu día a día.”** y encabezado **“Iniciar sesión”**.

## 4. Paleta y tipografía

Usar tokens, no duplicar una paleta global:

| Uso | Tema claro existente | Criterio |
|---|---|---|
| Acento y CTA | `--color-primary` `#0d6efd`; hover `--color-primary-dark` `#0a58ca` | Un único acento dominante |
| Superficies | `--color-bg-card` `#fff`; `--color-surface` `#f1f3f5` | Paneles diferenciados sin degradados intensos |
| Texto | `--color-text-primary` `#212529`; secundario `#6c757d` | Texto principal oscuro; secundario solo para apoyo |
| Borde / error | `--color-border` `#dee2e6`; `--color-danger` `#dc3545` | Error con texto/iconografía accesible, no solo rojo |

Tema oscuro: reutilizar fondos `#1a1f27`/`#242b35`, texto `#e9ecef`/`#9aa3ad` y acento `#3d8bfd` de los tokens actuales. No fijar fondo blanco al formulario. Validar contraste de texto del CTA y focus en ambos temas antes de aprobar implementación; no se afirma cumplimiento medido.

Poppins: marca 24–28 px/600, mensaje izquierdo 32–40 px/600, título de formulario 28 px/600, texto de apoyo 14–16 px/400, labels 14 px/500, controles 16 px y botón 16 px/600. Interlineado 1.25 en títulos y 1.5 en textos. No más de tres niveles dominantes; evitar mayúsculas sostenidas y pesos 700 generalizados.

## 5. Ilustración principal

- Escena vectorial editorial sencilla de una **bodega de barrio**: fachada con toldo, mostrador y algunos productos genéricos reconocibles. Formas limpias, perspectiva frontal o ligeramente isométrica, sin exceso de detalle ni marcas de terceros.
- Paleta limitada: azules de identidad, neutros y un pequeño acento cálido discreto. Sin gráficos financieros, monedas flotantes, fotografías de personas o decoración ajena al negocio.
- Composición horizontal cercana a **4:3**, lienzo de referencia 800 × 600, fondo transparente y márgenes suficientes para no recortar la fachada. Tamaño visible máximo aproximado 480 × 360 px, `object-fit: contain`; no imagen de fondo detrás de texto.
- Recomendación de entrega: SVG estático optimizado, sin scripts, recursos remotos ni texto incrustado; objetivo orientativo <=150 KB, a revisar con el arte final. La marca y el mensaje permanecen como texto HTML.
- Un recurso compatible con ambos temas, con contornos legibles y sin placa blanca opaca. No animación, carrusel ni parallax.
- Si es decorativa, `alt=""` y fuera del foco; si el arte final aporta información no repetida, texto alternativo breve. Si falla su carga, el login conserva identidad textual y formulario funcional.
- Autoría/licencia y arte final pendientes de aprobación. No elegir proveedor ni descargar imágenes arbitrarias.

## 6. Responsive y accesibilidad

| Ancho / condición | Comportamiento propuesto |
|---|---|
| >=992 px | Dos columnas 55/45; formulario centrado y panel ilustrado completo |
| 768–991 px | Una columna: marca compacta sobre formulario de máximo 400 px; ocultar ilustración y mensaje promocional para priorizar acceso |
| <768 px | Formulario primero, marca breve, padding 20–24 px (16 px en anchos muy reducidos); sin panel decorativo ni tarjeta anidada |
| Baja altura, horizontal, zoom o teclado móvil | Alineación superior con espacio razonable y scroll natural; botón y errores alcanzables sin recortes |

Mantener orden DOM lógico, labels asociados, autocomplete y foco visible. No cambiar visualmente el orden de campos ni usar autofocus que abra el teclado sin necesidad. Objetivos táctiles >=44 px, sin depender de hover; checkbox y label con área cómoda. Comprobar 320/375/768/1024/1440 px y zoom 200 % en revisión futura.

## 7. Estados y comportamiento que se conservan

| Estado | Presentación / comportamiento actual que debe preservarse |
|---|---|
| Inicial | Usuario, contraseña y recordar; usuario restaurado cuando existe preferencia. Mantener `autocomplete` y compatibilidad con gestores |
| Validación local | Errores obligatorios bajo cada campo, `is-invalid`, atributos accesibles y foco en primer error mediante helpers actuales; limpiar al reenviar |
| Envío | Botón bloqueado con **“Ingresando…”**, indicador y `aria-busy` del helper; evitar doble envío y restaurar en error. No cubrir formulario con skeleton ni deshabilitar campos adicionales |
| Error backend / conexión | Conservar `#alertaLogin` con `role="alert"` y texto seguro, más errores por campo si llegan. Reservar ritmo vertical sin solapar controles; permitir crecer al mensaje |
| Sesión expirada | Toast compartido de advertencia actual; no crear un segundo aviso ni tapar el formulario |
| Éxito | Mantener navegación actual con `replace` a Inicio; no añadir pantallas intermedias o retrasos decorativos |

Conservar `#formLogin`, `#usuario`, `#contrasena`, `#recordar`, `#alertaLogin`, `name="username"`/`"password"` y botón `type="submit"`. No cambiar procesamiento de credenciales, listeners ni cliente HTTP.

**Recordar:** hoy se guarda el nombre de usuario en `mm-usuario-recordado`; el almacenamiento de contraseña se delega opcionalmente al gestor compatible mediante `PasswordCredential`, no a localStorage. Conservar checkbox y funcionamiento. Cualquier simplificación del texto actual “Recordar usuario y contraseña (gestor de Edge)” necesita aprobación de copy y no debe prometer persistencia garantizada de sesión/contraseña.

## 8. Archivos para una implementación posterior

| Archivo | Cambio previsto / límite |
|---|---|
| `login/login.html` | Estructura dividida, identidad, ilustración y enlace a estilo local; conservar IDs, campos, scripts y funcionalidades |
| `login/login.css` (nuevo, propuesto) | Layout y responsive exclusivos del login, clases con ámbito propio y tokens existentes; no modificar estilos globales para esta pantalla |
| `assets/ilustraciones/bodega-login.svg` (nuevo, propuesto) | Arte aprobado y optimizado; ruta todavía no creada |
| `scripts/serve-public.js` | En una intervención posterior autorizada, incorporar explícitamente los dos recursos nuevos al manifiesto público; no cambiar configuración ahora |
| Esta propuesta e índice | Registrar aprobación y verificación manual de la versión implementada |

**Sin cambios previstos** a `login/login.js`, `login/loginForm.js`, sesiones, permisos, contratos API, estilos compartidos ni otros módulos. Si una comprobación futura revela necesidad funcional, delimitar y solicitar aprobación aparte.

## 9. Aceptación pendiente

Confirmar arte, copy, composición 55/45, tipografía y adaptación en ambos temas antes de implementar. Después, revisar visualmente escritorio/móvil/zoom, teclado/foco, gestor de contraseñas y los estados anteriores en entorno autorizado.

Esta intervención solo crea la propuesta y actualiza `docs/README.md`. Sin generación de imagen, maqueta ejecutable, cambios funcionales, dependencias, builds, pruebas generales, commits, push o despliegues. No se realizó validación en navegador; dimensiones y composición son propuestas, no resultados renderizados.
