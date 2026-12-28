/* Engarza · cabecera y botones de abajo, iguales en Engarza Diario, La palabra oculta de Tito y Mundo de Tito
   (según el dibujo de Xise).
   Uso: <script src="RUTA/nav.js" data-actual="diario|oculta|mundo|inicio"></script> dentro del body.
   - Cabecera: si la página tiene <div id="cab-engarza" data-titulo="..." data-sub="..." data-cal data-ayuda>,
     se rellena con: botón Inicio · logo Engarza · calendario · ayuda (estos dos solo si se piden).
     La página engancha los botones #cab-cal y #cab-ayuda. Cambiar el subtítulo: navEngarza.sub("...").
   - Abajo: botones a las otras dos partes (en la portada, «inicio», no sale nada: ya tiene sus tarjetas).
     En el Mundo de Tito (sin cabecera común, decisión de Xise) la barra lleva también Inicio. */
(function () {
  var s = document.currentScript;
  var base = s.getAttribute("src").replace(/nav\.js.*$/, "");
  var actual = s.dataset.actual || "";
  var I = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var LOGO = '<svg class="cab-logo-ico" viewBox="0 0 100 100" aria-hidden="true">' +
    [[0,0,0],[26,0,1],[52,0,0],[78,0,0],[0,26,0],[26,26,0],[52,26,0],[78,26,1],[0,52,1],[26,52,0],[52,52,0],[78,52,0],[0,78,0],[26,78,0],[52,78,1],[78,78,0]]
      .map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="22" height="22" rx="5" class="' + (c[2] ? "la" : "lc") + '"/>'; }).join("") + "</svg>";
  var PARTES = {
    inicio: { txt: "Inicio", href: base, ico: '<svg ' + I + ' stroke-width="2.2"><path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5"/></svg>' },
    diario: { txt: "Engarza Diario", href: base + "?jugar", ico: LOGO },
    oculta: { txt: "La palabra oculta de Tito", href: base + "juegos/oculta/", ico: '<svg ' + I + ' stroke-width="2.4"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>' },
    mundo: { txt: "Mundo de Tito", href: base + "mapa/", ico: '<img src="' + base + 'mascota/mapa.webp" alt="">' }
  };

  var css = document.createElement("style");
  css.textContent =
    /* Cabecera */
    ".cab-engarza{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;max-width:560px;margin:0 auto}" +
    ".cab-fila{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;gap:6px}" +
    ".cab-inicio{justify-self:start;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px 0 11px;border-radius:999px;border:1.5px solid var(--soft-edge,#B9C2F2);background:var(--soft-bg,#E8EBFC);color:var(--accent,#3648CB);font:800 1rem var(--font-body,'Nunito',system-ui,sans-serif);text-decoration:none;white-space:nowrap}" +
    ".cab-inicio svg{width:20px;height:20px}" +
    ".cab-logo{display:flex;align-items:center;gap:7px;font:800 1.55rem/1 var(--font-display,'Bricolage Grotesque',system-ui,sans-serif);letter-spacing:-.02em;color:var(--ink,#1C2031)}" +
    ".cab-logo b{font:inherit}.cab-logo span{color:var(--accent,#3648CB)}" +
    ".cab-logo-ico{width:30px;height:30px;flex:none}.cab-logo-ico .la{fill:var(--accent,#3648CB)}.cab-logo-ico .lc{fill:var(--logo-soft,#B7BCD6)}" +
    ".cab-iconos{justify-self:end;display:flex;gap:2px;margin-right:-6px}" +
    ".cab-iconos button{border:0;background:none;color:var(--accent,#3648CB);width:48px;height:48px;display:grid;place-items:center;cursor:pointer;padding:0}" +
    ".cab-iconos svg{width:28px;height:28px}" +
    ".cab-titulo{margin:10px 0 0;font:800 clamp(1.6rem,7vw,2rem)/1.1 var(--font-display,'Bricolage Grotesque',system-ui,sans-serif);letter-spacing:-.01em;text-align:center;color:var(--ink,#1C2031)}" +
    ".cab-sub{margin:0;color:var(--muted,#5E6880);font-weight:700;font-size:.98rem;text-align:center;white-space:pre-line}" +
    "@media (max-width:380px){.cab-logo{font-size:1.3rem}.cab-logo-ico{width:26px;height:26px}.cab-inicio{padding:0 10px 0 8px}}" +
    /* Abajo */
    ".nav-engarza{position:fixed;left:0;right:0;bottom:0;z-index:15;background:var(--bg,#F7F7FB);border-top:1.5px solid var(--tile-edge,#DCDDEA);" +
    "padding:10px max(16px,env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}" +
    ".nav-engarza div{max-width:520px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".nav-engarza a{display:flex;align-items:center;justify-content:center;gap:9px;min-height:54px;padding:6px 10px;border-radius:16px;border:1.5px solid var(--tile-edge,#DCDDEA);background:var(--surface,#fff);" +
    "color:var(--ink,#1C2031);text-decoration:none;font:800 1rem/1.1 var(--font-body,'Nunito',system-ui,sans-serif);box-shadow:0 2px 0 var(--tile-edge,#DCDDEA);-webkit-tap-highlight-color:transparent}" +
    ".nav-engarza.tres div{grid-template-columns:.8fr 1fr 1fr;gap:8px}.nav-engarza.tres a{flex-direction:column;gap:2px;font-size:.88rem;padding:6px 4px}" +
    ".nav-engarza a:active{transform:translateY(2px);box-shadow:none}" +
    ".nav-engarza svg{width:28px;height:28px;flex:none;color:var(--accent,#3648CB)}" +
    ".nav-engarza img{width:32px;height:40px;object-fit:cover;object-position:50% 0;flex:none}" +
    "body.con-nav{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))!important}";
  document.head.appendChild(css);

  /* Cabecera */
  var cab = document.getElementById("cab-engarza");
  if (cab) {
    cab.classList.add("cab-engarza");
    cab.innerHTML =
      '<div class="cab-fila">' +
        '<a class="cab-inicio" href="' + base + '" id="cab-inicio"><svg ' + I + ' stroke-width="2.2"><path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5"/></svg>Inicio</a>' +
        '<div class="cab-logo">' + LOGO + "<b>Engar<span>za</span></b></div>" +
        '<div class="cab-iconos">' +
          (cab.hasAttribute("data-cal") ? '<button type="button" id="cab-cal" aria-label="Calendario"><svg ' + I + '><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button>' : "") +
          (cab.hasAttribute("data-ayuda") ? '<button type="button" id="cab-ayuda" aria-label="Cómo se juega"><svg ' + I + ' stroke-width="2.2"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><circle cx="12" cy="17.4" r=".4" fill="currentColor"/></svg></button>' : "") +
        "</div>" +
      "</div>" +
      '<h2 class="cab-titulo">' + (cab.dataset.titulo || "") + "</h2>" +
      '<p class="cab-sub" id="cab-sub">' + (cab.dataset.sub || "") + "</p>";
  }

  /* Abajo: las otras dos partes */
  var nav = null;
  if (actual !== "inicio") {
    nav = document.createElement("nav");
    nav.className = "nav-engarza" + (actual === "mundo" ? " tres" : ""); nav.setAttribute("aria-label", "Ir a");
    nav.innerHTML = "<div>" + (actual === "mundo" ? ["inicio", "diario", "oculta"] : ["diario", "oculta", "mundo"].filter(function (id) { return id !== actual; })).map(function (id) {
      var p = PARTES[id];
      return '<a href="' + p.href + '" data-id="' + id + '">' + p.ico + "<span>" + p.txt + "</span></a>";
    }).join("") + "</div>";
    document.body.appendChild(nav);
    document.body.classList.add("con-nav");
    /* Con letra grande la barra crece: el hueco de abajo se ajusta a su altura real */
    var ajusta = function () { if (!nav.hidden) document.body.style.setProperty("padding-bottom", (nav.offsetHeight + 12) + "px", "important"); };
    window.addEventListener("resize", ajusta); window.addEventListener("load", ajusta); ajusta();
  }

  window.navEngarza = {
    sub: function (t) { var e = document.getElementById("cab-sub"); if (e) e.textContent = t; },
    /* La portada puede enseñar u ocultar la barra según la pantalla */
    barra: function (v) { if (nav) { nav.hidden = !v; document.body.classList.toggle("con-nav", !!v); document.body.style.setProperty("padding-bottom", v ? (nav.offsetHeight + 12) + "px" : "", v ? "important" : ""); } },
    el: nav
  };
})();

/* Contador de visitas SOLO de la web (GoatCounter, sin cookies ni datos personales).
   Nunca cuenta dentro de la app Android (TWA, abre engarza.es en modo app) ni la de iPhone
   (Capacitor): decisión de Xise de no cambiar la declaración de datos de Play hasta producción.
   Tampoco cuenta en las webs de prueba (*.enlaza.pages.dev) ni en el ordenador (localhost). */
(function () {
  try {
    var host = location.hostname;
    var webs = { "engarza.es": "", "www.engarza.es": "", "enlaza.pages.dev": "/(cloudflare)" };
    if (!(host in webs)) return;
    if (window.Capacitor) return;
    var esApp = (document.referrer || "").indexOf("android-app://") === 0 ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      navigator.standalone === true;
    if (esApp) { try { localStorage.setItem("engarza-app", "1"); } catch (e) {} return; }
    try { if (localStorage.getItem("engarza-app")) return; } catch (e) {}
    var q = "p=" + encodeURIComponent(webs[host] + location.pathname + (location.search === "?jugar" ? "?jugar" : "")) +
      "&t=" + encodeURIComponent(document.title || "") +
      "&r=" + encodeURIComponent(document.referrer || "") +
      "&s=" + encodeURIComponent(screen.width + "," + screen.height + "," + (window.devicePixelRatio || 1)) +
      "&rnd=" + Math.random().toString(36).slice(2);
    var img = new Image();
    img.referrerPolicy = "no-referrer-when-downgrade";
    img.src = "https://engarza.goatcounter.com/count?" + q;
  } catch (e) {}
})();
