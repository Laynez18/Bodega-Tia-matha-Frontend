// BOD-SCAN-01: video y decodificación exclusivamente locales.
let biblioteca;
function cargarBiblioteca() {
  if (!biblioteca) biblioteca = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL("../assets/vendor/zxing-0.21.3/index.min.js", import.meta.url).href;
    script.onload = () => {
      if (window.ZXing?.BrowserMultiFormatReader) resolve(window.ZXing);
      else { script.remove(); biblioteca = null; reject(new Error("No se pudo cargar el lector local.")); }
    };
    script.onerror = () => { script.remove(); biblioteca = null; reject(new Error("No se pudo cargar el lector local. Reintenta.")); };
    document.head.append(script);
  });
  return biblioteca;
}
const nodo = (tag, texto, clase) => {
  const e = document.createElement(tag);
  if (texto) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
};
function mensajeCamara(error) {
  switch (error.name) {
    case "NotAllowedError": case "SecurityError":
      return "Permiso de cámara denegado. Habilítalo en el navegador y vuelve a abrir el lector.";
    case "NotFoundError": case "DevicesNotFoundError":
      return "No se encontró una cámara. Conecta una y vuelve a abrir el lector.";
    case "NotReadableError": case "TrackStartError": case "AbortError":
      return "La cámara está ocupada o no está disponible. Cierra otras aplicaciones que la utilicen y reintenta.";
    case "OverconstrainedError":
      return "La cámara seleccionada ya no está disponible. Selecciona otra cámara.";
    default: return error.message || "No se pudo iniciar la cámara. Reintenta.";
  }
}

export function instalarLectorCamara(m, entrada, buscarCodigo) {
  const boton = nodo("button", null, "btn btn-outline-secondary");
  boton.type = "button"; boton.title = "Escanear código con cámara";
  boton.setAttribute("aria-label", boton.title);
  const icono = nodo("i", null, "bi bi-camera"); icono.setAttribute("aria-hidden", "true");
  boton.append(icono);
  const grupo = nodo("div", null, "input-group");
  entrada.before(grupo); grupo.append(entrada, boton);
  let actual = null, inicializando = false, destruido = false;
  const detenerTracks = stream => stream?.getTracks().forEach(track => track.stop());
  function detener(s) {
    if (!s) return;
    s.turno++;
    s.cancelarInicio?.(); s.cancelarInicio = null;
    s.reader?.reset();
    detenerTracks(s.stream);
    detenerTracks(s.video.srcObject);
    s.video.srcObject = null; s.stream = null; s.reader = null;
  }
  function cerrar() {
    const s = actual;
    if (!s) return;
    actual = null; detener(s); s.panel.remove();
    s.visibilidad.forEach(([e, hidden]) => { e.hidden = hidden; });
    if (boton.isConnected) boton.focus();
  }
  async function iniciar(s, dispositivo) {
    if (actual !== s || inicializando || destruido) return;
    detener(s);
    const turno = s.turno;
    const vigente = () => actual === s && turno === s.turno && !destruido;
    inicializando = true; s.selector.disabled = true;
    s.estado.textContent = "Iniciando cámara…";
    let reader, stream;
    try {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)
        throw new Error("La cámara requiere HTTPS o localhost y un navegador compatible.");
      const ZXing = await cargarBiblioteca();
      if (!vigente()) return;
      // Se obtiene el stream explícitamente para detener incluso permisos resueltos tras cancelar.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: dispositivo ? { deviceId: { exact: dispositivo } } : { facingMode: { ideal: "environment" } },
      });
      if (!vigente()) { detenerTracks(stream); return; }
      s.stream = stream;
      const hints = new Map([[ZXing.DecodeHintType.POSSIBLE_FORMATS, [
        ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8,
        ZXing.BarcodeFormat.UPC_A, ZXing.BarcodeFormat.UPC_E, ZXing.BarcodeFormat.CODE_128,
      ]]]);
      reader = new ZXing.BrowserMultiFormatReader(hints, 200);
      s.reader = reader;
      s.video.srcObject = stream;
      // No depender del "playing" interno de ZXing: su promesa no se cancela
      // al resetear antes del primer fotograma. La reproducción nativa sí se
      // puede abandonar sin dejar un inicio bloqueado ni reactivar el decoder.
      await Promise.race([s.video.play(), new Promise(resolve => { s.cancelarInicio = resolve; })]);
      s.cancelarInicio = null;
      if (!vigente()) { reader.reset(); detenerTracks(stream); return; }
      reader.decodeContinuously(s.video, result => {
        if (!vigente() || s.detectado || !result) return;
        const codigo = result.getText();
        if (typeof codigo !== "string" || !codigo.length) return;
        s.detectado = true;
        cerrar(); // Invalida callbacks y libera cámara ANTES de consultar el producto.
        buscarCodigo(codigo);
      });
      if (!vigente()) { reader.reset(); detenerTracks(stream); return; }
      s.estado.textContent = "Apunta el código dentro de la guía. Se leerá un solo código.";
      try {
        const dispositivos = await navigator.mediaDevices.enumerateDevices();
        if (!vigente()) return;
        const camaras = dispositivos.filter(d => d.kind === "videoinput");
        s.selector.replaceChildren();
        camaras.forEach((d, i) => {
          const opcion = nodo("option", d.label || `Cámara ${i + 1}`);
          opcion.value = d.deviceId; s.selector.append(opcion);
        });
        s.selector.value = stream.getVideoTracks()[0]?.getSettings().deviceId || dispositivo || camaras[0]?.deviceId || "";
        s.label.hidden = camaras.length < 2;
      } catch {
        if (vigente()) s.estado.textContent += " No se pudo listar otras cámaras.";
      }
    } catch (error) {
      reader?.reset(); detenerTracks(stream);
      if (vigente()) { detener(s); s.estado.textContent = mensajeCamara(error); }
    } finally {
      inicializando = false;
      if (actual === s) s.selector.disabled = false;
    }
  }
  function abrir() {
    if (actual || inicializando || destruido) return;
    const panel = nodo("section", null, "ven-lector");
    const titulo = nodo("h2", "Escanear código con cámara", "fs-5");
    const estado = nodo("p", "", "small text-muted"); estado.setAttribute("role", "status"); estado.setAttribute("aria-live", "polite");
    const label = nodo("label", "Cámara", "form-label d-block");
    const selector = nodo("select", null, "form-select"); label.append(selector); label.hidden = true;
    const visor = nodo("div", null, "ven-lector-visor");
    const video = nodo("video"); video.autoplay = true; video.muted = true; video.playsInline = true;
    video.setAttribute("aria-label", "Vista de la cámara para escanear");
    const guia = nodo("div", null, "ven-lector-guia"); guia.setAttribute("aria-hidden", "true");
    visor.append(video, guia);
    const cancelar = nodo("button", "Cancelar escaneo", "btn btn-outline-secondary");
    cancelar.type = "button"; cancelar.addEventListener("click", cerrar);
    panel.append(titulo, label, visor, estado, cancelar);
    const ocultar = [...m.body.children, m.pie, m.form.querySelector(".modal-header")];
    const s = { panel, video, estado, label, selector, turno: 0, detectado: false,
      visibilidad: ocultar.map(e => [e, e.hidden]) };
    actual = s; ocultar.forEach(e => { e.hidden = true; }); m.body.append(panel);
    selector.addEventListener("change", () => iniciar(s, selector.value));
    cancelar.focus(); iniciar(s);
  }
  const ocultando = e => { if (actual) { e.preventDefault(); cerrar(); } };
  const salir = () => cerrar();
  const storage = e => { if (e.key === "mm-logout") cerrar(); };
  const visibilidad = () => { if (document.hidden) cerrar(); };
  boton.addEventListener("click", abrir);
  m.nodo.addEventListener("hide.bs.modal", ocultando);
  window.addEventListener("beforeunload", salir);
  window.addEventListener("pagehide", salir);
  window.addEventListener("storage", storage);
  document.addEventListener("visibilitychange", visibilidad);
  // El shell y el iframe comparten origen: bloquear/cerrar sesión también cancela el lector.
  const observador = new MutationObserver(cambios => {
    if (cambios.some(c => c.attributeName === "data-sesion-finalizada" ||
        (c.attributeName === "data-sesion-lista" && !c.target.hasAttribute("data-sesion-lista")))) cerrar();
  });
  const opciones = { attributes: true, attributeFilter: ["data-sesion-lista", "data-sesion-finalizada"] };
  observador.observe(document.documentElement, opciones);
  if (window.parent !== window) observador.observe(window.parent.document.documentElement, opciones);
  m.limpiar.push(() => {
    destruido = true; cerrar(); observador.disconnect();
    m.nodo.removeEventListener("hide.bs.modal", ocultando);
    window.removeEventListener("beforeunload", salir); window.removeEventListener("pagehide", salir);
    window.removeEventListener("storage", storage); document.removeEventListener("visibilitychange", visibilidad);
  });
}
