/* =============================================================================
   Helper de estados de carga para botones
   Bodega Tía Martha
   ============================================================================= */

/**
 * Activa o desactiva el estado de carga en un botón.
 * @param {HTMLButtonElement} btn - El botón a modificar
 * @param {boolean} isLoading - true para mostrar spinner, false para restaurar
 * @param {string} textoCargando - Texto opcional mientras carga
 */
const estados = new WeakMap();

export function setBtnLoading(btn, isLoading, textoCargando = null) {
  if (!btn) return false;
  if (isLoading) {
    if (estados.has(btn)) return false;
    estados.set(btn, {
      nodos: [...btn.childNodes], disabled: btn.disabled,
      busy: btn.getAttribute("aria-busy"), clase: btn.classList.contains("btn-cargando"),
    });
    const texto = document.createElement("span");
    texto.textContent = textoCargando || btn.textContent.trim() || "Procesando…";
    const spinner = document.createElement("span");
    spinner.className = "spinner-border spinner-border-sm me-2";
    spinner.setAttribute("aria-hidden", "true");
    btn.replaceChildren(spinner, texto);
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    btn.classList.add("btn-cargando");
  } else {
    const estado = estados.get(btn);
    if (!estado) return false;
    btn.replaceChildren(...estado.nodos);
    btn.disabled = estado.disabled;
    btn.classList.toggle("btn-cargando", estado.clase);
    if (estado.busy === null) btn.removeAttribute("aria-busy");
    else btn.setAttribute("aria-busy", estado.busy);
    estados.delete(btn);
  }
  return true;
}

/** Los errores se propagan al llamador; siempre restaura el botón. */
export async function conBotonCargando(btn, operacion, texto) {
  if (!btn || btn.disabled || !setBtnLoading(btn, true, texto)) return;
  try {
    return await operacion();
  } finally {
    setBtnLoading(btn, false);
  }
}
