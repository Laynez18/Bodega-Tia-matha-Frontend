import { login } from "./login.js";
import { conBotonCargando, limpiarValidacion, mostrarErroresFormulario, toast } from "../assets/componentes-ui.js";

try {
  if (sessionStorage.getItem("mm-sesion-aviso") === "expirada") {
    sessionStorage.removeItem("mm-sesion-aviso");
    toast("Su sesión expiró. Inicie sesión nuevamente.", { tipo: "advertencia", duracion: 8000 });
  }
} catch {}

const form = document.getElementById("formLogin");
const inputUsuario = document.getElementById("usuario");
const inputClave = document.getElementById("contrasena");
const checkRecordar = document.getElementById("recordar");
const alerta = document.getElementById("alertaLogin");

const CLAVE_RECORDAR = "mm-usuario-recordado";

function limpiarAlerta() {
  if (!alerta) {
    return;
  }
  alerta.textContent = "";
  alerta.classList.add("d-none");
}

function mostrarAlerta(mensaje) {
  if (!alerta) {
    return;
  }
  alerta.textContent = mensaje;
  alerta.classList.remove("d-none");
}

function validarCredenciales(usuario, clave) {
  const errores = [];
  if (!usuario) {
    errores.push("El usuario es obligatorio.");
  }
  if (!clave) {
    errores.push("La contraseña es obligatoria.");
  }
  return errores;
}

function restaurarUsuario() {
  try {
    const guardado = localStorage.getItem(CLAVE_RECORDAR);
    if (guardado) {
      inputUsuario.value = guardado;
      checkRecordar.checked = true;
    }
  } catch (e) {}
}

function guardarUsuario(usuario, recordar) {
  try {
    if (recordar) {
      localStorage.setItem(CLAVE_RECORDAR, usuario);
    } else {
      localStorage.removeItem(CLAVE_RECORDAR);
    }
  } catch (e) {}
}

async function manejarEnvio(evento) {
  evento.preventDefault();
  const boton = form.querySelector('button[type="submit"]');
  if (boton.disabled) return;
  limpiarAlerta();
  limpiarValidacion(form);

  const usuario = inputUsuario.value.trim();
  const clave = inputClave.value.trim();

  const errores = validarCredenciales(usuario, clave);
  if (errores.length) {
    mostrarErroresFormulario(form, {
      ...(!usuario ? { usuario: "El usuario es obligatorio." } : {}),
      ...(!clave ? { contrasena: "La contraseña es obligatoria." } : {}),
    });
    return;
  }

  guardarUsuario(usuario, checkRecordar.checked);

  await conBotonCargando(boton, async () => {
    try {
      await login(usuario, clave);
      if (checkRecordar.checked && window.PasswordCredential && navigator.credentials?.store) {
        try {
          await navigator.credentials.store(new PasswordCredential({ id: usuario, password: clave }));
        } catch (e) {
          // El navegador puede rechazar el guardado; el login debe continuar.
        }
      }
      window.location.replace("../inicio/inicio.html");
    } catch (err) {
      if (err.errores) mostrarErroresFormulario(form, err.errores, {
        campos: { logeo: "usuario", clave: "contrasena" },
      });
      mostrarAlerta(err.mensaje || "No se pudo iniciar sesión.");
    }
  }, "Ingresando…");
}

restaurarUsuario();
form.addEventListener("submit", manejarEnvio);
