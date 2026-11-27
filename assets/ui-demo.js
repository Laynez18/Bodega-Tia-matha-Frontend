import { toast, skeleton, estadoInterfaz, confirmar, conBotonCargando,
  mostrarErroresFormulario, limpiarValidacion } from "./componentes-ui.js";

const esperar = () => new Promise(resolve => setTimeout(resolve, 1000));
function iniciarDemo() {
  const main = document.querySelector("[data-ui-demo]");
  if (!main || main.dataset.inicializado) return;
  main.dataset.inicializado = "true";
  const tarjeta = (titulo, nodo) => {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6";
    const h = document.createElement("h3");
    h.className = "h6";
    h.textContent = titulo;
    col.append(h, nodo);
    return col;
  };
  for (const tipo of ["tabla", "indicador", "formulario", "informacion"]) {
    main.querySelector("[data-demo-skeletons]").append(tarjeta(tipo, skeleton(tipo)));
  }
  for (const tipo of ["cargando", "vacio", "conexion", "servidor", "permisos"]) {
    main.querySelector("[data-demo-estados]").append(tarjeta(tipo, estadoInterfaz(tipo, {
      reintentar: async () => { await esperar(); toast("Reintento completado (simulado).", { tipo: "exito" }); },
    })));
  }
  main.querySelector("[data-demo-tema]").addEventListener("click", () => {
    const tema = document.documentElement.getAttribute("data-theme") === "oscuro" ? "claro" : "oscuro";
    document.documentElement.setAttribute("data-theme", tema);
  });
  main.querySelectorAll("[data-demo-toast]").forEach(b => b.addEventListener("click", () => {
    const tipo = b.dataset.demoToast;
    toast(`Notificación de ${tipo}.`, { tipo, duracion: tipo === "error" ? 0 : 5000 });
  }));
  main.querySelectorAll("[data-demo-carga]").forEach(b => b.addEventListener("click", async () => {
    try {
      await conBotonCargando(b, async () => {
        await esperar();
        if (b.dataset.demoCarga === "error") throw new Error("Error simulado; el botón se restaura.");
        toast("Operación completada.", { tipo: "exito" });
      });
    } catch (error) { toast(error.message, { tipo: "error" }); }
  }));
  main.querySelector("[data-demo-confirmar]").addEventListener("click", async () => {
    const aceptado = await confirmar({ titulo: "Operación sensible", mensaje: "¿Confirma esta operación de demostración? No se modificará ningún dato.", sensible: true });
    main.querySelector("[data-demo-resultado]").textContent = aceptado ? "Operación confirmada." : "Operación cancelada.";
  });
  const form = main.querySelector("form");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const boton = form.querySelector('[type="submit"]');
    if (boton.disabled) return;
    const errores = {};
    if (!form.elements.nombre.value.trim()) errores.nombre = "Ingrese un nombre.";
    if (!form.elements.correo.value || !form.elements.correo.validity.valid) errores.correo = "Ingrese un correo válido.";
    if (!mostrarErroresFormulario(form, errores)) return;
    await conBotonCargando(boton, async () => {
      await esperar();
      toast("Formulario válido (no se envió al servidor).", { tipo: "exito" });
    }, "Enviando…");
  });
  form.querySelector("[data-demo-backend]").addEventListener("click", () => {
    mostrarErroresFormulario(form, [
      { field: "correo", defaultMessage: "Este correo ya está registrado (simulado)." },
      { field: "otroCampo", defaultMessage: "Error general sin campo reconocido." },
    ]);
  });
  form.addEventListener("reset", () => limpiarValidacion(form));
}
iniciarDemo();
// Una sola suscripción por ES module; las acciones quedan ligadas al main actual.
window.addEventListener("navegacion-persistente-cambio", iniciarDemo);
