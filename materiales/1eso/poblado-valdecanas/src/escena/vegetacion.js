// Fase a: vegetación del Calcolítico, deducida por paralelos regionales.
// Encinar y alcornocal aclarados, matorral de jara y retama, y bosque de ribera.
// Excluidos por anacronismo: eucalipto, pino de repoblación y especies americanas.
(function (V) {
  'use strict';
  const N = V.NIVEL;

  V.enCampo = function (ctx, x, y, margen) {
    for (const c of ctx.campos) {
      const dx = x - c.cx, dy = y - c.cy;
      const ca = Math.cos(-c.giro), sa = Math.sin(-c.giro);
      const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
      if (Math.abs(lx) < c.ancho / 2 + margen && Math.abs(ly) < c.largo / 2 + margen) return c;
    }
    return null;
  };

  // Coloca árboles según una regla de aceptación
  // zona: null = entorno cercano (900 m); 'lejos' = resto del relieve del IGN
  function sembrar(ctx, cantidad, intentos, acepta, zona) {
    const r = V.azar, lista = [], L = V.LIMITES;
    for (let i = 0; i < intentos && lista.length < cantidad; i++) {
      let x, y;
      if (zona === 'lejos') {
        x = L.x0 + 150 + r() * (L.x1 - L.x0 - 300); y = L.y0 + 150 + r() * (L.y1 - L.y0 - 300);
        if (x > -430 && x < 430 && y > -470 && y < 410) continue;
      } else { x = (r() * 2 - 1) * 430; y = -470 + r() * 880; }
      if (V.enCampo(ctx, x, y, 4)) continue;
      if (V.distRio(x, y) < 12) continue;                          // nunca dentro del cauce
      if (V.DOLMEN && Math.hypot(x - V.DOLMEN.x, y - V.DOLMEN.y) < 50) continue;   // claro del dolmen
      const p = acepta(x, y, r());
      if (p) lista.push({ x, y, s: p });
    }
    return lista;
  }

  V.construirVegetacion = function (ctx) {
    const f = ctx.calidad === 'baja' ? 0.6 : 1.5, P = V.paso;
    // Encinas: dominan lejos del poblado; claros abiertos alrededor
    V.plantar(ctx, 'encina', sembrar(ctx, Math.round(560 * f), 40000, (x, y, r) => {
      const d = Math.hypot(x, y - 10);
      if (V.distRio(x, y) < 40 || d < 70) return 0;
      const dens = 0.15 + 0.7 * P(90, 260, d) + 0.25 * V.fbm(x / 60, y / 60);
      return r < dens ? 0.75 + 0.6 * V.azar() : 0;
    }));
    // Alcornoques: mezclados, algo más abiertos
    V.plantar(ctx, 'alcornoque', sembrar(ctx, Math.round(220 * f), 30000, (x, y, r) => {
      const d = Math.hypot(x, y - 10);
      if (V.distRio(x, y) < 45 || d < 85) return 0;
      return r < 0.25 + 0.4 * P(110, 300, d) ? 0.85 + 0.5 * V.azar() : 0;
    }));
    // Bosque de ribera: fresnos, alisos, sauces y álamos blancos junto al río y en la vaguada
    V.plantar(ctx, 'ribera', sembrar(ctx, Math.round(420 * f), 40000, (x, y, r) => {
      const ok = y < -40 && y > -160 && Math.abs(x - V.ejeVaguada(y)) < 9;   // vaguada
      return ok && r < 0.85 ? 0.8 + 0.6 * V.azar() : 0;
    }));
    // Lejos del poblado (relieve del IGN): ribera a lo largo del Tajo y encinar disperso en el valle
    V.plantar(ctx, 'ribera', sembrar(ctx, Math.round(900 * f), 60000, (x, y, r) => {
      const dr = V.distRio(x, y);
      return dr > 12 && dr < 80 && r < 0.9 ? 0.9 + 0.6 * V.azar() : 0;
    }, 'lejos'));
    V.plantar(ctx, 'encina', sembrar(ctx, Math.round(2600 * f), 60000, (x, y, r) => {
      if (V.distRio(x, y) < 70) return 0;
      return r < 0.12 + 0.35 * (0.5 + 0.5 * V.fbm(x / 150, y / 150)) ? 0.9 + 0.5 * V.azar() : 0;
    }, 'lejos'));
    // Matorral de jara y retama en los bordes de los claros
    const mato = sembrar(ctx, Math.round(900 * f), 40000, (x, y, r) => {
      const d = Math.hypot(x, y - 10);
      if (V.distRio(x, y) < 30 || d < 48) return 0;
      return r < 0.2 + 0.5 * (1 - Math.abs(P(70, 200, d) - 0.5) * 2) ? 0.6 + 0.8 * V.azar() : 0;
    });
    V.plantar(ctx, 'jara', mato.filter((_, i) => i % 3));
    V.plantar(ctx, 'retama', mato.filter((_, i) => !(i % 3)));
    // Una encina aislada que da sombra cerca del poblado: hipótesis (manchas 4 y 9 = posibles huellas de árbol)
    V.plantar(ctx, 'encina', [{ x: -30, y: 33, s: 1.15 }], N.HIP, 'Encina aislada');
  };
})(window.VALDE);
