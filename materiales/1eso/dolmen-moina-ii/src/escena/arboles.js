/*
  Árboles orgánicos del entorno cercano del poblado (calidad alta).
  - Tronco y ramas fractales: CatmullRomCurve3 + TubeGeometry con radio variable
    (cada anillo del tubo se escala según su posición a lo largo de la rama).
  - Hojas: cientos por árbol con InstancedMesh, rotación aleatoria y vértices doblados
    con ruido Simplex. Cada hoja es una ramita con hojas dibujadas en un canvas.
  - Texturas de corteza y de hoja generadas en canvas (color, rugosidad y relieve).
  Robledal de melojo y encinar en torno al dolmen (vegetación probable, deducida).
  Solo los árboles cercanos al monumento; los lejanos siguen con el modelo sencillo.
*/
(function (V) {
  'use strict';
  const N = V.NIVEL;
  V.RADIO_ARBOLES = 160;                     // metros alrededor del dolmen con árboles detallados
  const ESPECIES = {
    roble:      { alto: 3.0, r: 0.3, copa: [2.8, 2.9], cuello: 0.55, ramas: 5, hojas: 1400, tam: 0.5, lobulada: true, tono: ['#4f6b2c', '#62803a', '#405a24', '#748f45'], corteza: ['#5a5046', '#776b5d'] },
    encina:     { alto: 2.0, r: 0.28, copa: [3.2, 2.4], cuello: 0.55, ramas: 5, hojas: 1500, tam: 0.5, tono: ['#3f5a2a', '#55703a', '#2f4520', '#6b7f45'], corteza: ['#4d3f31', '#6a5745'] },
    alcornoque: { alto: 2.2, r: 0.33, copa: [3.6, 2.6], cuello: 0.55, ramas: 5, hojas: 1500, tam: 0.52, tono: ['#4f6a32', '#62803e', '#3b5226', '#7a8c4c'], corteza: ['#7a5a3a', '#a07c55'] },
    ribera:     { alto: 3.6, r: 0.25, copa: [2.4, 4.2], cuello: 0.6, ramas: 4, hojas: 1300, tam: 0.52, tono: ['#6c8a3e', '#86a24c', '#566f30', '#9cb35e'], corteza: ['#7d7465', '#9a917f'] },
  };

  // ---------- utilidades ----------
  let rnd = null;
  function semilla(s) { let x = s >>> 0; rnd = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
  const simplex = THREE.SimplexNoise ? new THREE.SimplexNoise({ random: () => 0.37 }) : null;
  const ruido = (x, y, z) => simplex ? simplex.noise3d(x, y, z) : Math.sin(x * 3.1 + y * 1.7 + z * 2.3);

  // Tubo de radio variable a lo largo de una curva
  function tubo(puntos, r0, r1, segs, lados) {
    const curva = new THREE.CatmullRomCurve3(puntos);
    const g = new THREE.TubeGeometry(curva, segs, 1, lados, false);
    const p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      curva.getPointAt(t, c);
      const r = r0 + (r1 - r0) * Math.pow(t, 0.8);
      for (let j = 0; j <= lados; j++) {
        const k = i * (lados + 1) + j;
        v.fromBufferAttribute(p, k).sub(c);
        const rug = 1 + 0.12 * ruido(v.x * 8 + c.x, v.y * 8 + c.y, v.z * 8 + c.z);   // corteza irregular
        v.multiplyScalar(r * rug).add(c);
        p.setXYZ(k, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
    return g;
  }

  // Ramas fractales: cada rama se divide en dos o tres más finas hasta la copa
  function ramaFractal(lista, puntas, inicio, dir, largo, radio, nivel, copa) {
    const pts = [inicio.clone()];
    const paso = largo / 3;
    let p = inicio.clone(), d = dir.clone();
    for (let i = 0; i < 3; i++) {
      d.add(new THREE.Vector3((rnd() - 0.5) * 0.5, (rnd() - 0.3) * 0.3, (rnd() - 0.5) * 0.5)).normalize();
      p = p.clone().addScaledVector(d, paso);
      pts.push(p);
    }
    lista.push(tubo(pts, radio, radio * 0.55, 6, nivel < 2 ? 6 : 4));
    if (nivel >= 3 || radio < 0.035) { puntas.push(p); return; }
    const hijos = nivel === 0 ? 3 : 2 + (rnd() < 0.4 ? 1 : 0);
    for (let h = 0; h < hijos; h++) {
      const giro = (h / hijos) * Math.PI * 2 + rnd() * 1.2;
      const abre = 0.55 + rnd() * 0.5;
      const nd = d.clone().multiplyScalar(0.7).add(new THREE.Vector3(Math.cos(giro) * abre, 0.25 + rnd() * 0.4, Math.sin(giro) * abre)).normalize();
      ramaFractal(lista, puntas, p, nd, largo * (0.6 + rnd() * 0.15), radio * 0.6, nivel + 1, copa);
    }
  }

  function unir(geos) {
    let n = 0, ni = 0;
    geos.forEach(g => { n += g.attributes.position.count; ni += g.index.count; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array(ni);
    let o = 0, oi = 0;
    geos.forEach(g => {
      pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
      const gi = g.index.array; for (let k = 0; k < gi.length; k++) idx[oi + k] = gi[k] + o;
      o += g.attributes.position.count; oi += gi.length;
    });
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    r.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    r.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    r.setIndex(new THREE.BufferAttribute(idx, 1));
    return r;
  }

  // ---------- texturas en canvas ----------
  function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  function texCorteza(cols) {
    const color = lienzo(128, 256, (g, w, h) => {
      g.fillStyle = cols[0]; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) {                       // grietas verticales y placas
        const x = rnd() * w, y = rnd() * h, l = 20 + rnd() * 60;
        g.strokeStyle = rnd() < 0.5 ? 'rgba(20,14,8,.55)' : cols[1]; g.lineWidth = 1 + rnd() * 3;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (rnd() - .5) * 8, y + l / 3, x + (rnd() - .5) * 8, y + l * 2 / 3, x, y + l); g.stroke();
      }
    });
    const relieve = lienzo(128, 256, (g, w, h) => {
      g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 140; i++) { const x = rnd() * w, y = rnd() * h; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1 + rnd() * 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 6, y + 25 + rnd() * 50); g.stroke(); }
    });
    const t = [color, relieve].map(c => { const x = new THREE.CanvasTexture(c); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(2, 1); return x; });
    t[0].encoding = THREE.sRGBEncoding;
    return { map: t[0], bump: t[1] };
  }
  function texHojas(tonos, lobulada) {
    // ramita con 6-8 hojas ovaladas (con transparencia) y nervio central
    const c = lienzo(128, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#4a3a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h); g.quadraticCurveTo(w / 2 + 6, h / 2, w / 2 - 4, 10); g.stroke();
      for (let i = 0; i < 8; i++) {
        const t = 0.15 + i * 0.1, y = h - t * h * 0.95, lado = i % 2 ? 1 : -1;
        const cx = w / 2 + lado * (14 + rnd() * 10), ang = lado * (0.6 + rnd() * 0.4);
        g.save(); g.translate(cx, y); g.rotate(ang);
        g.fillStyle = tonos[Math.floor(rnd() * tonos.length)];
        if (lobulada) {   // hoja de melojo: lóbulos profundos
          g.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * 2, rr = (k % 2 ? 7 : 12) + rnd() * 2; g.lineTo(Math.sin(a) * rr * 0.75, -Math.cos(a) * rr * 1.5); } g.fill();
        } else { g.beginPath(); g.ellipse(0, 0, 9 + rnd() * 4, 17 + rnd() * 6, 0, 0, Math.PI * 2); g.fill(); }
        g.strokeStyle = 'rgba(255,255,220,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 14); g.stroke();
        g.restore();
      }
    });
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Hoja (ramita) doblada con ruido Simplex
  function geoHoja(tam) {
    const g = new THREE.PlaneGeometry(tam, tam, 1, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, 0.18 * tam * (x * x) / (tam * tam) * 4 + 0.08 * tam * ruido(x * 9, y * 9, 0.5));
    }
    g.translate(0, tam / 2, 0);
    g.computeVertexNormals();
    return g;
  }

  // ---------- plantilla de árbol ----------
  function plantilla(nombre, E) {
    semilla(nombre.length * 977);
    const [rx, rz] = E.copa, cz = E.alto + E.cuello * rz;
    const partes = [], puntas = [];
    // Tronco retorcido
    const ptsT = [];
    for (let i = 0; i <= 4; i++) { const t = i / 4; ptsT.push(new THREE.Vector3((rnd() - 0.5) * 0.25 * t, -0.15 + (E.alto + 0.2) * t, (rnd() - 0.5) * 0.25 * t)); }
    partes.push(tubo(ptsT, E.r * 1.15, E.r * 0.75, 8, 8));
    const top = ptsT[4];
    for (let i = 0; i < E.ramas; i++) {
      const a = i / E.ramas * Math.PI * 2 + rnd() * 0.6;
      const d = new THREE.Vector3(Math.cos(a) * 0.8, 0.6 + rnd() * 0.3, Math.sin(a) * 0.8).normalize();
      ramaFractal(partes, puntas, top, d, rx * 0.55 + rnd() * 0.3, E.r * 0.6, 0, E.copa);
    }
    const madera = unir(partes);
    // Hojas: en la envolvente de la copa, más densas junto a las puntas de las ramas
    const hojas = [];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < E.hojas; i++) {
      if (i % 3 === 0 && puntas.length) {
        v.copy(puntas[Math.floor(rnd() * puntas.length)]).add(new THREE.Vector3((rnd() - .5) * 1.1, (rnd() - .3) * 0.8, (rnd() - .5) * 1.1));
      } else {
        const u = rnd() * Math.PI * 2, w = Math.acos(rnd() * 1.5 - 0.5), r = 0.62 + rnd() * 0.4;
        v.set(Math.cos(u) * Math.sin(w) * rx * r, cz + Math.cos(w) * rz * r, Math.sin(u) * Math.sin(w) * rx * r);
      }
      e.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28); q.setFromEuler(e);
      const k = 0.75 + rnd() * 0.6; s.set(k, k, k);
      m.compose(v, q, s); hojas.push(m.clone());
    }
    return { madera, hojas, E };
  }


  // lista: [{ x, y, k, t }] en coordenadas del plano. Devuelve las mallas (para meterlas en su grupo).
  V.arbolesOrganicos = function (lista, alturaEn, sombras) {
    const mallas = [], porT = {};
    lista.forEach(a => { if (ESPECIES[a.t]) (porT[a.t] = porT[a.t] || []).push(a); });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), ml = new THREE.Matrix4();
    for (const [esp, arr] of Object.entries(porT)) {
      const P = plantilla(esp, ESPECIES[esp]);
      semilla(esp.length * 31 + 7);
      const tc = texCorteza(P.E.corteza);
      const mM = new THREE.MeshStandardMaterial({ map: tc.map, bumpMap: tc.bump, bumpScale: 0.04, roughness: 0.95 });
      const tH = texHojas(P.E.tono, P.E.lobulada);
      const mH = new THREE.MeshStandardMaterial({ map: tH, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 });
      const T = new THREE.InstancedMesh(P.madera, mM, arr.length), H = new THREE.InstancedMesh(geoHoja(P.E.tam), mH, arr.length * P.hojas.length);
      H.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tH, alphaTest: 0.45 });
      let k = 0;
      arr.forEach((a, i) => {
        q.setFromAxisAngle(Y, (a.x * 7 + a.y * 3) % 6.28);
        m4.compose(p.set(a.x, alturaEn(a.x, a.y) - 0.1, -a.y), q, s.setScalar(a.k));
        T.setMatrixAt(i, m4);
        const luz = 0.85 + 0.15 * V.fbm(a.x / 6, a.y / 6);
        for (const h of P.hojas) {
          ml.multiplyMatrices(m4, h); H.setMatrixAt(k, ml);
          const y = h.elements[13] / (P.E.alto + P.E.cuello * P.E.copa[1] + P.E.copa[1]);
          col.setScalar(luz * (0.7 + 0.35 * Math.min(1, y))); H.setColorAt(k++, col);
        }
      });
      T.castShadow = T.receiveShadow = H.castShadow = H.receiveShadow = !!sombras;
      T.frustumCulled = H.frustumCulled = false;
      mallas.push(T, H);
    }
    return mallas;
  };
})(window.MOINA);
