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
export function setBtnLoading(btn, isLoading, textoCargando = null) {
  if (!btn) return;

  const textoOriginal = btn.dataset.btnTextoOriginal || btn.innerText;
  if (!btn.dataset.btnTextoOriginal) {
    btn.dataset.btnTextoOriginal = textoOriginal;
  }

  if (isLoading) {
    btn.disabled = true;
    btn.classList.add('btn-cargando');
    btn.innerHTML = `
      <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
      <span>${textoCargando || textoOriginal}</span>
    `;
  } else {
    btn.disabled = false;
    btn.classList.remove('btn-cargando');
    btn.innerHTML = btn.dataset.btnTextoOriginal;
  }
}
