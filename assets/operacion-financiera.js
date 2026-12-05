import { api } from "../login/login.js";
import { toast } from "./componentes-ui.js";

const pendientes = new Set();
export function ocultarModalSeguro(nodo) {
  const instancia = bootstrap.Modal.getInstance(nodo);
  if (!instancia) return;
  const ocultar = () => instancia.hide();
  // Bootstrap ignora hide durante la transición de entrada.
  nodo.addEventListener("shown.bs.modal", ocultar, { once: true });
  nodo.addEventListener("hidden.bs.modal", () => nodo.removeEventListener("shown.bs.modal", ocultar), { once: true });
  ocultar();
}
window.addEventListener("beforeunload", evento => {
  if (!pendientes.size) return;
  evento.preventDefault();
  evento.returnValue = "";
});
window.addEventListener("sesion-limpiada", () => {
  pendientes.forEach(operacion => operacion.limpiar());
});

export function uuidSeguro() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const h = [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Una intención conserva ruta, cuerpo y UUID; nunca persiste dinero en storage. */
export function crearOperacion(contenedor, boton, { conClave = true } = {}) {
  let pendiente = null, enviando = false;
  let campos = [];
  const nodosOriginales = [...boton.childNodes];
  const operacion = {
    get pendiente() { return pendiente; },
    actualizarBoton() {
      if (pendiente) boton.textContent = "Reintentar misma operación";
      else boton.replaceChildren(...nodosOriginales);
    },
    limpiar() {
      pendiente = null;
      pendientes.delete(operacion);
      campos.forEach(([campo, disabled]) => { campo.disabled = disabled; });
      campos = [];
      operacion.actualizarBoton();
    },
    async enviar(metodo, ruta, cuerpo) {
      if (enviando) throw new Error("La operación ya se está enviando.");
      if (!pendiente) {
        pendiente = { metodo, ruta, cuerpo: JSON.parse(JSON.stringify(cuerpo)) };
        if (conClave) pendiente.cuerpo.claveOperacion = uuidSeguro();
        campos = [...contenedor.querySelectorAll("input, select, textarea, button")]
          .filter(c => c !== boton && !c.hasAttribute("data-bs-dismiss"))
          .map(c => [c, c.disabled]);
        campos.forEach(([campo]) => { campo.disabled = true; });
        pendientes.add(operacion);
      }
      enviando = true;
      try {
        const resultado = await api(pendiente.metodo, pendiente.ruta, pendiente.cuerpo);
        const esApertura = /^\/api\/aperturas-caja(?:\/\d+)?$/.test(pendiente.ruta);
        const esCreacion = /^\/api\/(?:movimientos-caja|ventas|compras|cuentas-cobrar\/\d+\/pagos|ventas\/gestion\/(?:ventas|cuentas\/\d+\/abonos))$/.test(pendiente.ruta);
        if ((esApertura && (!Number.isSafeInteger(resultado?.idAperturaCaja) || resultado.idAperturaCaja < 1 || (pendiente.metodo === "PUT" && resultado.situacion !== "C")))
          || (esCreacion && (!Number.isSafeInteger(resultado?.id) || resultado.id < 1))) {
          throw Object.assign(new Error("Respuesta financiera incompleta. No se puede confirmar el resultado; conserve esta operación para consultar o reintentar."), { status: 502 });
        }
        operacion.limpiar();
        window.dispatchEvent(new Event("caja-actualizada"));
        return resultado;
      } catch (error) {
        if ([400, 403, 404].includes(error.status)) operacion.limpiar();
        else {
          boton.textContent = "Reintentar misma operación";
          toast("Resultado pendiente de confirmar. Reintente sin cambiar los datos; no cree otra operación ni recargue.", { tipo: "advertencia", duracion: 0 });
        }
        throw error;
      } finally { enviando = false; }
    },
  };
  return operacion;
}
