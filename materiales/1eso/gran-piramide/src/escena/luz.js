// Luz solar para Giza (29,98° N) en los equinoccios (cálculo astronómico simplificado), cielo y bruma.
(function (V) {
  'use strict';
  const LAT = 29.98 * Math.PI / 180;   // Giza
  const DECL = 0;   // equinoccio: el Sol sale por el este y se pone por el oeste

  // Hora solar (6-21) → altura y acimut del sol (acimut desde el norte, hacia el este)
  V.posicionSol = function (hora) {
    const H = (hora - 12) * 15 * Math.PI / 180;
    const sinAlt = Math.sin(LAT) * Math.sin(DECL) + Math.cos(LAT) * Math.cos(DECL) * Math.cos(H);
    const alt = Math.asin(sinAlt);
    let az = Math.atan2(-Math.sin(H), Math.tan(DECL) * Math.cos(LAT) - Math.sin(LAT) * Math.cos(H));
    if (az < 0) az += Math.PI * 2;
    return { alt, az };
  };

  function mezclaColor(a, b, t) { return new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t))); }

  V.construirLuz = function (ctx) {
    const { scene } = ctx;
    const hemi = new THREE.HemisphereLight(0xd6e4f0, 0xcbb088, 0.7);
    scene.add(hemi); ctx.hemi = hemi;
    const sol = new THREE.DirectionalLight(0xfff1d6, 1.0);
    sol.castShadow = ctx.calidad !== 'baja';
    sol.shadow.mapSize.set(2048, 2048);
    const sc = sol.shadow.camera;
    sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 20; sc.far = 1900;
    sol.shadow.radius = 2.2;
    scene.add(sol, sol.target);

    // Cielo: degradado, disco y halo del sol, y nubes dispersas de buen tiempo con ruido
    const uC = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, tR: { value: V.textura('assets/texturas/ruido.webp') } };
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uC,
      vertexShader: 'varying vec3 vd; void main() { vd = position; gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0)).xyww; gl_Position.z *= 0.99999; }',
      fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform sampler2D tR; varying vec3 vd;
        float den(vec2 p) { vec3 a = texture2D(tR, p * 0.031).rgb, b = texture2D(tR, p * 0.117 + a.xy * 0.05).rgb, c = texture2D(tR, p * 0.43 + b.xy * 0.03).rgb; return a.r * 0.56 + b.r * 0.29 + c.g * 0.15; }
        void main() {
          vec3 d = normalize(vd); float h = max(d.y, 0.0), s = max(dot(d, sunDir), 0.0); vec3 c = mix(hor, top, pow(h, 0.56));
          c += sunCol * (pow(s, 900.0) * 5.0 + pow(s, 48.0) * 0.16 + pow(s, 7.0) * 0.13);
          if (d.y > 0.01) { vec2 p = d.xz / (d.y + 0.13) * 1.5 + vec2(3.7, 1.2), ls = normalize(sunDir.xz + 1e-4); float n = den(p), cl = smoothstep(0.66, 0.95, n), luz = clamp(0.62 + (n - den(p + ls * 0.55)) * 2.6 - (n - 0.60) * 0.9, 0.0, 1.0);
            vec3 som = mix(hor, top, 0.35) * 0.82, cla = mix(vec3(1.02), sunCol, 0.35) * (0.96 + 0.35 * pow(s, 5.0)); c = mix(c, mix(som, cla, luz), cl * 0.55 * smoothstep(0.02, 0.2, d.y)); }
          gl_FragColor = vec4(c * 1.22, 1.0);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` }));
    cielo.renderOrder = -10;
    cielo.name = 'cielo'; cielo.frustumCulled = false;
    scene.add(cielo);
    scene.fog = new THREE.FogExp2(0xd9e2e6, 0.00013);   // niebla exponencial: bruma suave hacia el horizonte

    const dirSol = new THREE.Vector3(), centro = new THREE.Vector3(), ultimo = new THREE.Vector3(1e9, 0, 0);
    let semi = 0; const CERO = new THREE.Vector3();
    function colocarSol(forzar) {
      const cam = ctx.camera.position, ob = ctx.orbita ? ctx.orbita.target : cam, lejos = cam.distanceTo(ob), alto = cam.y - V.altura(cam.x, cam.z);
      // de cerca, sombras finas; de lejos, toda la pirámide
      const v = Math.max(lejos, alto * 1.2), s = v > 420 ? 460 : v > 170 ? 300 : v > 70 ? 130 : v > 26 ? 55 : 20;
      centro.copy(ob); if (v > 170) centro.lerp(CERO, 0.7); else if (lejos > 30) centro.lerp(cam, 0.35);
      if (!forzar && s === semi && centro.distanceToSquared(ultimo) < s * s * 0.01) return;
      if (s !== semi) { semi = s; sc.left = sc.bottom = -s; sc.right = sc.top = s; sc.updateProjectionMatrix(); sol.shadow.bias = -0.00003 - s * 0.0000012; sol.shadow.normalBias = 0.012 + s * 0.0011; }
      ultimo.copy(centro);
      sol.target.position.copy(centro);
      sol.position.copy(centro).add(dirSol);
      sol.target.updateMatrixWorld();
    }
    ctx.fijarHora = function (hora) {
      const { alt, az } = V.posicionSol(hora);
      const d = 900;
      const ca = Math.cos(alt);
      // Dirección hacia el sol: este = +X, norte = -Z
      dirSol.set(Math.sin(az) * ca, Math.max(Math.sin(alt), 0.02), -Math.cos(az) * ca).multiplyScalar(d);
      colocarSol(true);
      const altG = alt * 180 / Math.PI;
      const dia = V.paso(-7, 17, altG), oro = 1 - V.paso(2, 26, altG);   // oro: 1 al amanecer o atardecer
      uC.sunDir.value.copy(dirSol).normalize();
      sol.color.copy(mezclaColor(0xfff1dc, 0xffa45c, oro * 0.85));
      sol.intensity = 0.02 + 1.09 * dia;
      // La luz del cielo y la que rebota en la arena clara rellenan mucho las sombras: una cara en penumbra sigue viéndose de caliza blanca
      ctx.hemiBase = (ctx.dentro ? (0.30 + 0.27 * dia) * 1.25 : 0.32 + 0.62 * dia); hemi.intensity = ctx.hemiBase; hemi.color.copy(mezclaColor(0xdde6ee, 0xf0c49a, oro * 0.5));
      const cenit = mezclaColor(0x2363c4, 0x2a3a5c, 1 - dia);
      const horizonte = mezclaColor(0xcfdbe2, 0xf0b27a, oro * 0.8).lerp(new THREE.Color(0x6b6a78), 1 - dia);
      uC.top.value.copy(cenit); uC.hor.value.copy(horizonte); uC.sunCol.value.copy(sol.color);
      scene.fog.color.copy(horizonte).multiplyScalar(1.02);
      ctx.exposicion = 1.10 - 0.30 * dia; ctx.renderer.toneMappingExposure = ctx.exposicion;
      ctx.horaActual = hora; ctx.dia = dia; ctx.dirSol = uC.sunDir.value; ctx.uCielo = uC; (ctx.alCambiarHora || []).forEach(f => f());
      ctx.pedirRender && ctx.pedirRender();
    };
    ctx.sol = sol;
    // La zona de sombras sigue a la cámara 
    ctx.antesDeDibujar.push(() => colocarSol(false));
    ctx.fijarHora(ctx.horaInicial || 10.5);
  };
})(window.KEOPS);
