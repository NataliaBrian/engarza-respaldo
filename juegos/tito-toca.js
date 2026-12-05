/* Tocar a Tito en los juegos: te dice cómo vas, sin desvelar nunca la solución, y cambia de postura cada vez.
   Uso: titoToca("#tito", frases, decir)
   - frases(): lista de [texto, postura?]. El texto puede ser una lista de formas de decir lo mismo: sale una al azar. La primera es lo más útil del momento; si vuelves a tocar sin que
     cambie nada, Tito sigue con las demás. Sin postura, elige una distinta cada vez.
   - decir(texto): enseña el texto donde cada juego pone sus mensajes.
   Tito puede volver a dibujarse (Escalera), por eso se escucha el toque en todo el documento. */
(function () {
  const BASE = "../../mascota/";
  const POSTURAS = ["idea", "apunta", "busca", "escucha", "cuenta-dedos", "chiva", "frota", "camina", "cruzados", "feliz-suelo", "saluda", "mira"];
  const REPOSO = ["mira", "contento", "busca", "escucha", "cruzados", "apunta", "frota", "cuenta-dedos", "idea", "camina", "feliz-suelo"];
  POSTURAS.concat(["cruza-dedos", "sudor", "tapa-ojos", "feliz-salta"]).forEach(p => { const i = new Image(); i.src = BASE + p + ".webp"; });
  let antes = "", n = 0, ultima = "", vuelta, orden = [], dicho = "";
  const mezclar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function preparar(img) {
    if (!img || img.dataset.toca) return;
    img.dataset.toca = "1";
    img.style.cursor = "pointer"; img.style.pointerEvents = "auto"; img.style.webkitTapHighlightColor = "transparent";
    img.setAttribute("role", "button"); img.tabIndex = 0;
    img.alt = "Tito. Tócalo y te dice cómo vas";
  }
  window.titoToca = function (sel, frases, decir) {
    const tocar = img => {
      const f = (frases() || []).filter(Boolean);
      if (!f.length) return;
      const clave = f.map(x => [].concat(x[0]).join("/")).join("|");
      if (clave === antes) n++; else { antes = clave; n = 0; }
      /* La primera va siempre primero; las demás, en un orden distinto cada vez que cambia la partida */
      if (n === 0) orden = mezclar(f.slice(1).map((_, i) => i + 1));
      const [t, postura] = f[n === 0 ? 0 : orden[(n - 1) % orden.length] || 0];
      let texto = Array.isArray(t) ? t[Math.floor(Math.random() * t.length)] : t;
      if (Array.isArray(t) && t.length > 1 && texto === dicho) texto = t[(t.indexOf(texto) + 1) % t.length];
      dicho = texto;
      decir(texto);
      let p = postura;
      if (!p) { const op = POSTURAS.filter(x => x !== ultima); p = op[Math.floor(Math.random() * op.length)]; }
      ultima = p;
      const previa = vuelta && vuelta.img === img ? vuelta.src : img.getAttribute("src");
      clearTimeout(vuelta && vuelta.t);
      img.src = BASE + p + ".webp";
      if (img.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        img.animate([{ transform: "none" }, { transform: "translateY(-8px) rotate(-5deg)" }, { transform: "translateY(0) rotate(3deg)" }, { transform: "none" }], { duration: 500, easing: "ease-out" });
      /* Al rato vuelve a su postura de antes, si nadie la ha cambiado */
      vuelta = { img, src: previa, t: setTimeout(() => { if (img.getAttribute("src") === BASE + p + ".webp") img.src = previa; vuelta = null; }, Math.max(3500, texto.length * 70)) };
    };
    const buscar = t => t && t.closest && t.closest(sel);
    document.addEventListener("click", e => { const img = buscar(e.target); if (img) tocar(img); });
    document.addEventListener("keydown", e => { const img = buscar(e.target); if (img && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tocar(img); } });
    /* Quieto, Tito no está siempre igual: cada rato cambia a otra postura tranquila (solo si está en una de ellas) */
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => {
      const img = document.querySelector(sel); if (!img || vuelta || document.hidden) return;
      const m = (img.getAttribute("src") || "").match(/([a-z-]+)\.webp$/); if (!m || !REPOSO.includes(m[1])) return;
      const op = REPOSO.filter(x => x !== m[1]); img.src = BASE + op[Math.floor(Math.random() * op.length)] + ".webp";
    }, 9000 + Math.random() * 4000);
    const marcar = () => document.querySelectorAll(sel).forEach(preparar);
    marcar(); new MutationObserver(marcar).observe(document.body, { childList: true, subtree: true });
  };
  /* Números en letra para que Tito hable natural */
  const NUM = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
  titoToca.num = (k, f) => k === 1 && f ? "una" : k >= 0 && k <= 10 ? NUM[k] : String(k);
})();
