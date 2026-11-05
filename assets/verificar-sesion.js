import { yo } from "../login/login.js";

let usuarioActual = null;

export function getUsuarioActual() {
  return usuarioActual;
}

export function setUsuarioActual(usuario) {
  usuarioActual = usuario;
}

export function aplicarNombreUsuario(usuario) {
  const nombre = usuario.nombreCompleto || usuario.logeo || "Usuario";
  document.querySelectorAll('[data-usuario-nombre]').forEach(el => {
    el.textContent = nombre;
  });
}

(async function() {
  try {
    usuarioActual = await yo();
    aplicarNombreUsuario(usuarioActual);
  } catch (err) {
    if (err.status === 401 || err.status === 0) {
      window.location.href = "../login/login.html";
    } else {
      console.error("Error verificando sesion:", err);
    }
  }
})();
