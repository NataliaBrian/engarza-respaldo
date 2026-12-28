/* Avance de los juegos del mundo de Tito: lo comparten los seis juegos del mapa.
   - Si el navegador no deja guardar, avisa y permite seguir jugando mientras no se cierre la página.
   - cambiarNivel: cambiar de nivel sin perder lo que llevabas en el otro.
   - botonesRepetir: en la pantalla final, volver a jugar en el nivel que quieras.
   - montarRecorrido: el caminito con lo que ya has hecho (Escalera, Cadena y Cuentas; los demás juegos llevan el suyo dentro).
   Usa $, leer, guardar y MASCOTA, que define cada juego. */
"use strict";
(function () {
  const css = `
:root{--toldo-2:#FFF3DF;--madera:#B98A5E;--nueva:#F6BE6E}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--toldo-2:#E9DCC6;--madera:#6E5238;--nueva:#D9A04E}}
:root[data-theme="dark"]{--toldo-2:#E9DCC6;--madera:#6E5238;--nueva:#D9A04E}
.fila-elige{display:flex;align-items:center;gap:8px}
.fila-elige .elige{flex:1;min-width:0}
.b-recorrido{flex:none;display:inline-flex;align-items:center;gap:5px;min-height:40px;margin-bottom:10px;padding:0 13px;border-radius:999px;border:1.5px solid var(--soft-edge);background:var(--soft-bg);color:var(--accent);font:800 .9rem var(--font-body);cursor:pointer}
.b-recorrido svg{width:20px;height:20px}
/* Recorrido: lo ya hecho, con su medalla */
.recorrido .ayuda-caja{max-width:520px}
.leyenda-r{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;font:700 .85rem var(--font-body);color:var(--muted);margin:4px 0 16px}
.leyenda-r span{display:inline-flex;align-items:center;gap:4px}
.leyenda-r svg{width:18px;height:18px}
.leyenda-r i{display:inline-block;width:16px;height:16px;border-radius:50%;border:2.5px solid}
.leyenda-r i.v{border-color:var(--play);background:color-mix(in srgb,var(--ok) 35%,var(--surface))}
.aviso-r{font:700 .9rem var(--font-body);color:var(--muted);text-align:center;margin:0 0 14px}
.camino{position:relative;margin:0 0 6px}
.camino svg.via{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.via .borde{stroke:var(--madera);stroke-width:44;fill:none;stroke-linecap:round;stroke-linejoin:round}
.via .suelo{stroke:var(--toldo-2);stroke-width:36;fill:none;stroke-linecap:round;stroke-linejoin:round}
.via .raya{stroke:var(--madera);stroke-width:2.5;fill:none;stroke-dasharray:3 9;stroke-linecap:round;opacity:.7}
.via .hecha{stroke:color-mix(in srgb,var(--ok) 70%,var(--toldo-2));stroke-width:36;fill:none;stroke-linecap:round;stroke-linejoin:round}
.parada{position:absolute;transform:translate(-50%,-50%)}
.tito-r{position:absolute;width:44px;z-index:2;height:auto;pointer-events:none;animation:masc-respira 3.2s ease-in-out infinite;transform-origin:50% 100%}
.salida{position:absolute;transform:translate(-50%,-50%);font:800 .72rem var(--font-body);color:var(--g-ink);background:var(--nueva);border-radius:6px;padding:3px 7px;white-space:nowrap}
.parada{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;padding:0;font:inherit;color:var(--ink);cursor:default}
.parada .bola{width:clamp(56px,16vw,70px);height:clamp(56px,16vw,70px);border-radius:50%;display:grid;place-items:center;font:800 1.35rem var(--font-display);border:3px solid var(--tile-edge);background:var(--surface);position:relative}
.parada .medalla{position:absolute;right:-6px;bottom:-6px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:2px solid var(--surface)}
.parada .medalla svg{width:19px;height:19px}
.parada small{font:800 .75rem var(--font-body);color:var(--muted)}
.parada .medallas{position:absolute;right:-8px;bottom:-6px;display:flex;gap:2px}
.parada .medalla{position:static;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:2px solid var(--surface)}
.parada .medalla.estrella{background:#F2D16B;color:#5A3D00}
.parada .medalla.bombilla{background:#7FC4F0;color:#0B2A40}
.parada.hecho{cursor:pointer}
.parada.hecho .bola{border-color:var(--play);background:color-mix(in srgb,var(--ok) 35%,var(--surface))}
.parada.fallado{cursor:pointer}
.parada.fallado .bola{border-color:var(--mal);background:color-mix(in srgb,var(--mal) 22%,var(--surface))}
.parada.ahora{cursor:pointer}
.parada.ahora .bola{border-color:var(--accent);background:var(--accent);color:var(--accent-ink);animation:latido-r 1.8s ease-in-out infinite}
.parada.ahora small{color:var(--accent)}
.parada.cerrado .bola{border-style:dashed;color:var(--muted);background:transparent;opacity:.6}
.parada.pronto .bola{font:800 .72rem var(--font-body);text-align:center;line-height:1.15;border-style:dashed;color:var(--muted);background:var(--toldo-2)}
.paginas{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0 0}
.paginas button{width:52px;height:48px;border-radius:14px;border:1.5px solid var(--soft-edge);background:var(--soft-bg);color:var(--accent);cursor:pointer;display:grid;place-items:center}
.paginas button svg{width:26px;height:26px}
.paginas button:disabled{visibility:hidden}
.paginas span{font:800 .95rem var(--font-body);color:var(--muted)}
.modo{display:flex;justify-content:center;gap:0;margin:0 auto 10px;width:max-content;border:1.5px solid var(--soft-edge);border-radius:999px;padding:3px;background:var(--surface)}
.modo[hidden]{display:none}
.modo button{font:800 .9rem var(--font-body);border:0;background:transparent;color:var(--muted);border-radius:999px;padding:6px 16px;cursor:pointer}
.modo button.on{background:var(--accent);color:var(--accent-ink)}
.app .modo button{min-height:40px}
.otra-vez{margin-top:14px}
.otra-vez .modo{margin:6px auto 0;max-width:100%}
.otra-vez .modo button{color:var(--accent)}
.sin-guardar{background:var(--surface);color:var(--ink);border:2px solid var(--nueva,#E8A33D);border-radius:14px;padding:10px 14px;margin:0 0 10px;font-weight:700;text-align:center}`;
  const st = document.createElement("style"); st.textContent = css; document.head.prepend(st);   // delante: manda el estilo propio de cada juego

  /* ¿Deja guardar el navegador? En privado, con las cookies bloqueadas o con la memoria llena, no. */
  let guarda = false;
  try { localStorage.setItem("engarza-prueba", "1"); guarda = localStorage.getItem("engarza-prueba") === "1"; localStorage.removeItem("engarza-prueba"); } catch (e) {}
  if (!guarda) {
    const m = new Map();
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); m.set(k, localStorage.getItem(k)); } } catch (e) {}
    const mem = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };
    try { Object.defineProperty(window, "localStorage", { value: mem, configurable: true }); } catch (e) {}
    const p = document.createElement("p"); p.className = "sin-guardar"; p.setAttribute("role", "status");
    p.textContent = "Este navegador no deja guardar tu avance: al salir, se pierde. Abre Engarza en Safari o Chrome, sin el modo privado.";
    document.querySelector(".app header").after(p);
  }

  /* Devuelve el progreso en el nivel n. Lo que había a medias en el otro nivel se guarda en «otros» y vuelve al regresar. */
  window.cambiarNivel = function (P, n, nuevo) {
    const otros = Object.assign({}, P.otros);
    if (P.nivel !== null && !P.hecha) { const c = Object.assign({}, P); delete c.otros; otros[P.nivel] = c; }
    const antes = otros[n]; delete otros[n];
    return Object.assign(nuevo(), antes || {}, { nivel: n, otros, ya: !!(P.ya || P.hecha) });
  };

  window.botonesRepetir = function (caja, niveles, jugar) {
    const d = document.createElement("div"); d.className = "otra-vez"; d.innerHTML = "<p>Repetir en</p>";
    const g = document.createElement("div"); g.className = "modo"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Repetir en otro nivel");
    niveles.forEach((t, n) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => { jugar(n); scrollTo(0, 0); }; g.appendChild(b); });
    d.appendChild(g); caja.appendChild(d);
  };

  const ICONOS = { estrella: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>', bombilla: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>' };
  const NOMBRE = { estrella: "Fácil", bombilla: "Difícil" };
  /* o: { lista, clave(id), nuevo(), nombre, siguiente(), hecha(id), terminada(progreso), abrir(id), medalla(progreso)?, medallas?: clave donde se guardan } */
  window.montarRecorrido = function (o) {
    const minus = o.nombre.toLowerCase(), conMedallas = !!o.medallas;
    const fila = document.createElement("div"); fila.className = "fila-elige";
    $("elige").before(fila); fila.appendChild($("elige"));
    fila.insertAdjacentHTML("beforeend", '<button class="b-recorrido" id="b-recorrido" type="button" aria-label="Ver tus escaparates"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="6" r="2.2"/><path d="M7 17c4 0 2-5 6-5s3-4 4-4.5" stroke-dasharray="2 3"/></svg>Recorrido</button>');
    $("b-recorrido").setAttribute("aria-label", "Ver tu recorrido");
    const leyenda = '<span><i class="v"></i>Conseguida</span>' + (conMedallas ? Object.keys(ICONOS).map(k => "<span>" + ICONOS[k] + NOMBRE[k] + "</span>").join("") : "");
    $("toast").insertAdjacentHTML("beforebegin", '<div class="ayuda recorrido" id="recorrido" role="dialog" aria-modal="true" aria-labelledby="recorrido-t" hidden><div class="ayuda-caja">' +
      '<div class="ayuda-top"><h2 id="recorrido-t">Tu recorrido</h2><button class="ayuda-x" id="recorrido-x" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="leyenda-r">' + leyenda + '</div><p class="aviso-r">Puedes repetir cualquier ' + minus + " tocándola." + (conMedallas ? " Si la haces en Fácil te llevas la estrella; en Difícil, la bombilla." : "") + "</p>" +
      '<div class="camino" id="camino"></div><div class="paginas"><button type="button" id="pag-ant" aria-label="Anteriores"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><span id="pag-t"></span><button type="button" id="pag-sig" aria-label="Siguientes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button></div></div></div>');

    const progreso = id => leer(o.clave(id), null) || {};
    const medallasDe = id => {
      if (!conMedallas) return [];
      const m = Object.assign({}, leer(o.medallas, {})[id]), z = o.medalla(id); if (z) m[z] = true;
      return Object.keys(ICONOS).filter(k => m[k]);
    };
    /* Antes de repetir se apuntan las medallas: la partida guardada se va a borrar */
    const apuntar = id => { const l = medallasDe(id); if (!l.length) return; const m = leer(o.medallas, {}); m[id] = m[id] || {}; l.forEach(k => { m[id][k] = true; }); guardar(o.medallas, m); };
    const estadoDe = id => o.hecha(id) ? "hecho" : id === o.siguiente() ? "ahora" : "cerrado";
    const POR_PAGINA = 20; let pagina = 0;

    function pintar() {
      const caja = $("camino"); caja.innerHTML = "";
      const total = o.lista.length, paginas = Math.ceil((total + 1) / POR_PAGINA);   // +1: el cartel de Próximamente al final
      pagina = Math.max(0, Math.min(pagina, paginas - 1));
      const desde = pagina * POR_PAGINA, hasta = Math.min(desde + POR_PAGINA, total + 1);
      /* Camino en zigzag: 4 paradas por fila, una fila hacia la derecha y la siguiente hacia la izquierda */
      const W = caja.clientWidth || 340, COL = 4, FILA = 128, M = 56;
      const pos = k => { const i = k - desde, f = Math.floor(i / COL), c = i % COL, cc = f % 2 ? COL - 1 - c : c; return { x: M + cc * (W - 2 * M) / (COL - 1), y: 58 + f * FILA }; };
      caja.style.height = (Math.ceil((hasta - desde) / COL) * FILA + 30) + "px";
      const pts = []; for (let k = desde; k < hasta; k++) pts.push(pos(k));
      let d = "M" + (pagina ? pts[0].x - 40 : pts[0].x) + " " + pts[0].y + " L" + pts[0].x + " " + pts[0].y;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        if (a.y === b.y) d += " L" + b.x + " " + b.y;
        else { const fuera = a.x > W / 2 ? 1 : -1; d += " C" + (a.x + fuera * 62) + " " + a.y + " " + (b.x + fuera * 62) + " " + b.y + " " + b.x + " " + b.y; }
      }
      caja.insertAdjacentHTML("beforeend", '<svg class="via" aria-hidden="true">' + ["borde", "suelo", "raya"].map(c => '<path class="' + c + '" d="' + d + '"/>').join("") + "</svg>");
      if (!pagina) { const s = document.createElement("span"); s.className = "salida"; s.textContent = "Salida"; s.style.left = pts[0].x + "px"; s.style.top = (pts[0].y - 46) + "px"; caja.appendChild(s); }
      for (let k = desde; k < hasta; k++) {
        const b = document.createElement("button"); b.type = "button";
        const { x, y } = pos(k); b.style.left = x + "px"; b.style.top = y + "px"; caja.appendChild(b);
        if (k === total) { b.className = "parada pronto"; b.innerHTML = '<span class="bola">Próxi-<br>mamente</span>'; b.disabled = true; continue; }
        const id = o.lista[k].id, e = estadoDe(id), m = medallasDe(id);
        b.className = "parada " + e;
        b.innerHTML = '<span class="bola">' + id + (m.length ? '<span class="medallas">' + m.map(z => '<span class="medalla ' + z + '">' + ICONOS[z] + "</span>").join("") + "</span>" : "") + "</span>";
        b.setAttribute("aria-label", o.nombre + " " + id + ": " + { hecho: "conseguida" + (m.length ? " (" + m.map(z => NOMBRE[z]).join(" y ") + ")" : ""), ahora: "la siguiente", cerrado: "aún cerrada" }[e]);
        if (e === "cerrado") b.disabled = true;
        b.onclick = () => {
          /* Repetir empieza de nuevo, pero sigue contando como hecha. Si la repetición estaba a medias, se retoma. */
          const p = progreso(id);
          if (e === "hecho" && (o.terminada(p) || !p.ya)) { apuntar(id); guardar(o.clave(id), Object.assign(o.nuevo(id), { ya: true })); }
          $("recorrido").hidden = true; o.abrir(id); scrollTo(0, 0);
        };
        if (e === "ahora") { const t = document.createElement("img"); t.className = "tito-r"; t.src = MASCOTA + "mira.webp"; t.alt = ""; t.style.left = (x - 22) + "px"; t.style.top = (y + 30) + "px"; caja.appendChild(t); }
      }
      $("pag-t").textContent = (desde + 1) + "–" + Math.min(desde + POR_PAGINA, total);
      $("pag-ant").disabled = pagina === 0;
      $("pag-sig").disabled = pagina >= paginas - 1;
    }
    $("pag-ant").onclick = () => { pagina--; pintar(); };
    $("pag-sig").onclick = () => { pagina++; pintar(); };
    $("b-recorrido").onclick = () => { pagina = Math.floor(o.lista.findIndex(x => x.id === o.siguiente()) / POR_PAGINA); $("recorrido").hidden = false; pintar(); };   // se abre donde está la siguiente
    $("recorrido-x").onclick = () => { $("recorrido").hidden = true; };
    return { apuntar };
  };
})();
