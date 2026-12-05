// Code 128-B: patrones ISO/IEC 15417, checksum modulo 103 y zonas de silencio.
const patrones = ("212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112").split(" ");
const ns = "http://www.w3.org/2000/svg";
export function etiquetaSVG(codigo, nombre = "") {
  if (!/^[\x20-\x7e]{1,40}$/.test(codigo)) throw new Error("El producto aún no tiene un código imprimible.");
  const valores = [...codigo].map(c => c.charCodeAt(0) - 32);
  const checksum = (104 + valores.reduce((s, v, i) => s + v * (i + 1), 0)) % 103;
  const simbolos = [104, ...valores, checksum, 106];
  const ancho = simbolos.reduce((s, v) => s + [...patrones[v]].reduce((a, x) => a + Number(x), 0), 20);
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${ancho} 100`);
  svg.setAttribute("role", "img"); svg.setAttribute("aria-label", `Etiqueta ${codigo}`);
  const fondo = document.createElementNS(ns, "rect");
  fondo.setAttribute("width", ancho); fondo.setAttribute("height", 100); fondo.setAttribute("fill", "#fff"); svg.append(fondo);
  let x = 10;
  simbolos.forEach(v => [...patrones[v]].forEach((w, i) => {
    const width = Number(w);
    if (i % 2 === 0) {
      const rect = document.createElementNS(ns, "rect");
      Object.entries({ x, y: 20, width, height: 55, fill: "#000" }).forEach(([k, val]) => rect.setAttribute(k, val));
      svg.append(rect);
    }
    x += width;
  }));
  [[nombre.slice(0, 32), 13, 8], [codigo, 90, 11]].forEach(([contenido, y, size]) => {
    const text = document.createElementNS(ns, "text");
    Object.entries({ x: ancho / 2, y, "text-anchor": "middle", "font-size": size, fill: "#000", "font-family": "sans-serif" }).forEach(([k, val]) => text.setAttribute(k, val));
    text.textContent = contenido; svg.append(text);
  });
  return svg;
}
export async function capturarCamara(destino, contenedor) {
  if (!("BarcodeDetector" in window)) throw new Error("Este navegador no admite lectura con cámara. Usa Chrome/Edge compatible o un lector USB en el campo.");
  const detector = new BarcodeDetector({ formats: ["code_128", "ean_13", "ean_8", "upc_a", "upc_e"] });
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
  const video = document.createElement("video"); video.autoplay = true; video.playsInline = true; video.srcObject = stream;
  contenedor.append(video);
  let activo = true, raf;
  const detener = () => { activo = false; cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); video.remove(); };
  async function leer() {
    if (!activo || !contenedor.isConnected) { detener(); return; }
    try {
      if (video.readyState >= 2) {
        const encontrados = await detector.detect(video);
        if (encontrados.length) { destino.value = encontrados[0].rawValue; destino.dispatchEvent(new Event("input", { bubbles: true })); detener(); return; }
      }
    } catch { detener(); return; }
    raf = requestAnimationFrame(leer);
  }
  raf = requestAnimationFrame(leer);
  return detener;
}
