/* Engarza · Fichas de la estación: resolver de cuadros deslizantes (3×3, 4×4 y 5×5).
   Lo usan el juego (la ayuda de Tito) y agente/comprobar-fichas.mjs (comprobar que cada panel se puede hacer).
   Un cuadro es una lista de n×n números; el 0 es el hueco. Ordenado = 1, 2, 3… y el hueco al final. */
(function (g) {
  "use strict";
  const lado = c => Math.round(Math.sqrt(c.length));
  const meta = n => Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n));
  const ordenado = c => c.every((v, i) => v === (i + 1) % c.length);

  /* Se puede resolver si: (n impar) las inversiones son pares;
     (n par) inversiones + fila del hueco contando desde abajo (1 = la de abajo) es impar */
  function resoluble(c) {
    const n = lado(c), v = c.filter(x => x);
    let inv = 0;
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) if (v[i] > v[j]) inv++;
    if (n % 2) return inv % 2 === 0;
    const filaAbajo = n - Math.floor(c.indexOf(0) / n);
    return (inv + filaAbajo) % 2 === 1;
  }
  /* Las casillas vecinas del hueco (las fichas que se pueden mover) */
  function vecinas(c, h) {
    const n = lado(c), f = Math.floor(h / n), k = h % n, r = [];
    if (f > 0) r.push(h - n); if (f < n - 1) r.push(h + n);
    if (k > 0) r.push(h - 1); if (k < n - 1) r.push(h + 1);
    return r;
  }
  /* Distancia de Manhattan + conflictos lineales: nunca se pasa de los movimientos que faltan */
  function estimar(c) {
    const n = lado(c); let d = 0;
    for (let i = 0; i < c.length; i++) {
      const v = c[i]; if (!v) continue;
      d += Math.abs(Math.floor(i / n) - Math.floor((v - 1) / n)) + Math.abs(i % n - (v - 1) % n);
    }
    for (let f = 0; f < n; f++) for (let a = 0; a < n; a++) {
      const va = c[f * n + a]; if (!va || Math.floor((va - 1) / n) !== f) continue;
      for (let b = a + 1; b < n; b++) { const vb = c[f * n + b]; if (vb && Math.floor((vb - 1) / n) === f && va > vb) d += 2; }
    }
    for (let k = 0; k < n; k++) for (let a = 0; a < n; a++) {
      const va = c[a * n + k]; if (!va || (va - 1) % n !== k) continue;
      for (let b = a + 1; b < n; b++) { const vb = c[b * n + k]; if (vb && (vb - 1) % n === k && va > vb) d += 2; }
    }
    return d;
  }
  /* IDA*: devuelve la lista de fichas que hay que mover (en orden), o null si se acaba el presupuesto.
     peso 1 = el camino más corto; peso mayor = encuentra un camino antes, aunque sea algo más largo. */
  function resolver(inicio, opciones) {
    const o = Object.assign({ presupuesto: Infinity, peso: 1 }, opciones || {});
    if (!resoluble(inicio)) return null;
    const c = inicio.slice(), camino = [];
    let nodos = 0, h = c.indexOf(0);
    let limite = o.peso * estimar(c);
    const buscar = (gc, prev) => {
      const est = estimar(c), f = gc + o.peso * est;
      if (f > limite) return f;
      if (est === 0) return true;
      if (++nodos > o.presupuesto) return null;
      let min = Infinity;
      for (const p of vecinas(c, h)) {
        if (p === prev) continue;
        const ficha = c[p];
        c[h] = ficha; c[p] = 0; const h0 = h; h = p; camino.push(ficha);
        const r = buscar(gc + 1, h0);
        if (r === true) return true;
        camino.pop(); h = h0; c[p] = ficha; c[h] = 0;
        if (r === null) return null;
        if (r < min) min = r;
      }
      return min;
    };
    for (;;) {
      const r = buscar(0, -1);
      if (r === true) return camino.slice();
      if (r === null || r === Infinity) return null;
      limite = r;
    }
  }
  /* A* con peso: no siempre da el camino más corto, pero lo encuentra rápido incluso en el 5×5 */
  function resolverRapido(inicio, opciones) {
    const o = Object.assign({ peso: 2, presupuesto: 200000 }, opciones || {});
    if (!resoluble(inicio)) return null;
    if (ordenado(inicio)) return [];
    const nodos = [{ c: inicio.slice(), h: inicio.indexOf(0), g: 0, padre: null, ficha: 0 }];
    const monton = [], vistos = new Set([inicio.join(",")]);
    const meter = (i, f) => { monton.push([f, i]); let k = monton.length - 1; while (k) { const p = (k - 1) >> 1; if (monton[p][0] <= monton[k][0]) break; [monton[p], monton[k]] = [monton[k], monton[p]]; k = p; } };
    const sacar = () => { const top = monton[0], ult = monton.pop(); if (monton.length) { monton[0] = ult; let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < monton.length && monton[a][0] < monton[m][0]) m = a; if (b < monton.length && monton[b][0] < monton[m][0]) m = b; if (m === k) break; [monton[m], monton[k]] = [monton[k], monton[m]]; k = m; } } return top[1]; };
    meter(0, 0);
    while (monton.length && nodos.length < o.presupuesto) {
      const i = sacar(), nd = nodos[i];
      for (const p of vecinas(nd.c, nd.h)) {
        const c = nd.c.slice(), ficha = c[p]; c[nd.h] = ficha; c[p] = 0;
        const k = c.join(","); if (vistos.has(k)) continue; vistos.add(k);
        const est = estimar(c);
        nodos.push({ c, h: p, g: nd.g + 1, padre: i, ficha });
        if (est === 0) { const camino = []; for (let j = nodos.length - 1; nodos[j].padre !== null; j = nodos[j].padre) camino.push(nodos[j].ficha); return camino.reverse(); }
        meter(nodos.length - 1, nd.g + 1 + o.peso * est);
      }
    }
    return null;
  }
  /* Para la ayuda de Tito: si el panel está cerca del orden, el camino más corto; si no, uno bueno y rápido */
  function siguienteFicha(c) {
    if (ordenado(c)) return null;
    if (estimar(c) <= 24) { const r1 = resolver(c, { presupuesto: 30000 }); if (r1 && r1.length) return r1[0]; }
    for (const [peso, presupuesto] of [[2, 15000], [4, 40000], [10, 80000]]) {
      const r = resolverRapido(c, { peso, presupuesto });
      if (r && r.length) return r[0];
    }
    /* Último recurso (casi nunca): la ficha que más acerca el panel al orden */
    const h = c.indexOf(0);
    let mejor = null, min = Infinity;
    for (const p of vecinas(c, h)) { const x = c.slice(); x[h] = x[p]; x[p] = 0; const e = estimar(x); if (e < min) { min = e; mejor = c[p]; } }
    return mejor;
  }
  g.FICHAS_RESOLVER = { lado, meta, ordenado, resoluble, vecinas, estimar, resolver, resolverRapido, siguienteFicha };
})(typeof self !== "undefined" ? self : globalThis);
