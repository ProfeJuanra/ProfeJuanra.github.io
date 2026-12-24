// Imagen final: en calidad alta la escena se dibuja en memoria y se añade la sombra de contacto (oclusión ambiental
// en pantalla, a media resolución con el mapa de profundidad) antes del ajuste de tono. En baja se dibuja directamente.
(function (V) {
  'use strict';
  V.construirImagen = function (ctx) {
    const { renderer, scene, camera } = ctx, gl2 = renderer.capabilities.isWebGL2;
    const apagado = ctx.calidad === 'baja' || !gl2 || /[?&]ao=0/.test(location.search);
    // vista(rt, recorte): dibuja la escena; ctx.pintar(lista) la compone. Cada elemento: { x0, x1 (0-1), capas }
    if (apagado) return;
    const tam = new THREE.Vector2(), VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    let rt = null, ra = null;
    // Profundidad logarítmica de three.js: d = log2(1 + w) / log2(far + 1)
    const prof = 'uniform sampler2D tD; uniform float lf; float zv(vec2 u) { return exp2(texture2D(tD, u).r * lf) - 1.0; }';
    const uD = { tD: { value: null }, lf: { value: Math.log2(camera.far + 1) }, tg: { value: new THREE.Vector2() } };
    const mAo = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: uD, vertexShader: VS, fragmentShader: prof + `
      uniform vec2 tg; varying vec2 vUv;
      vec3 pv(vec2 u) { vec2 S = vec2(textureSize(tD, 0)); u = (floor(u * S) + 0.5) / S; float z = zv(u); return vec3((u * 2.0 - 1.0) * tg * z, -z); }
      void main() {
        vec2 S0 = vec2(textureSize(tD, 0)), uv0 = (floor(vUv * S0 - 0.25) + 0.5) / S0, px = 1.0 / S0; float z = zv(uv0); if (z > 160.0) { gl_FragColor = vec4(1.0); return; }
        vec3 p = pv(uv0), r = pv(uv0 + vec2(px.x, 0.0)) - p, l = p - pv(uv0 - vec2(px.x, 0.0)), t = pv(uv0 + vec2(0.0, px.y)) - p, b = p - pv(uv0 - vec2(0.0, px.y));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
        float g = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 6.2832, R = 0.6, s = 0.0; vec2 rs = min(vec2(0.22), R / (2.0 * tg * z));
        for (int i = 0; i < 10; i++) { float k = (float(i) + 0.6) / 10.0, a = g + float(i) * 2.39996; vec3 v = pv(uv0 + vec2(cos(a), sin(a)) * rs * k) - p; float d2 = dot(v, v); s += max(0.0, dot(v, n) - 0.012 - 0.0016 * z) / (d2 + 0.03) * smoothstep(R * R * 1.6, 0.0, d2); }
        gl_FragColor = vec4(mix(clamp(1.0 - s * 0.062 * R * 2.6, 0.0, 1.0), 1.0, smoothstep(80.0, 160.0, z))); }` });
    const mFin = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tA: { value: null }, conAo: { value: 1 }, px: { value: new THREE.Vector2() }, tD: uD.tD, lf: uD.lf }, vertexShader: VS, fragmentShader: prof + `
      uniform sampler2D tC, tA; uniform vec2 px; uniform float conAo; varying vec2 vUv;
      void main() {
        vec4 c = texture2D(tC, vUv); c.rgb = c.r + c.g + c.b < 1e5 ? clamp(c.rgb, 0.0, 9.0) : vec3(1.0);
        float z = zv(vUv), s = 0.0, w = 0.0;
        if (conAo > 0.5 && z < 160.0) { for (int j = -1; j <= 2; j++) for (int i = -1; i <= 2; i++) { vec2 u = vUv + (vec2(i, j) - 0.5) * px; float k = 1.0 / (0.02 + abs(zv(u) - z) / (z * 0.02 + 0.02)); s += texture2D(tA, u).r * k; w += k; }
          float a = s / w; c.rgb *= vec3(a) * mix(vec3(1.05, 1.0, 0.93), vec3(1.0), a); }
        // Un punto de contraste y de color en sombras y medios tonos; los claros (cielo, sol) no se tocan
        float lu = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)), so = 1.0 - smoothstep(0.15, 0.50, lu);
        vec3 cc = max(mix(vec3(lu), c.rgb, 1.14), 0.0) * pow(max(lu, 1e-4) / 0.10, 0.18) * 1.02; c.rgb = mix(c.rgb, cc, so);
        gl_FragColor = vec4(c.rgb, 1.0);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` });
    const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), esc = new THREE.Scene(), hoja = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); hoja.frustumCulled = false; esc.add(hoja);
    const pasa = (m, destino) => { hoja.material = m; renderer.setRenderTarget(destino); renderer.render(esc, cam2); };
    function medidas() {
      renderer.getDrawingBufferSize(tam); if (rt && rt.width === tam.x && rt.height === tam.y) return;
      if (rt) { rt.depthTexture.dispose(); rt.dispose(); ra.dispose(); }
      rt = new THREE.WebGLRenderTarget(tam.x, tam.y, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(tam.x, tam.y, THREE.UnsignedIntType) });
      ra = new THREE.WebGLRenderTarget(Math.max(1, tam.x >> 1), Math.max(1, tam.y >> 1), { depthBuffer: false, format: THREE.RedFormat });
      mFin.uniforms.px.value.set(1 / ra.width, 1 / ra.height);
    }
    // Dibuja la escena en memoria (una o dos veces, según la comparación con 2008) y compone el resultado
    ctx.componer = function (partes) {
      medidas();
      const tono = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;   // el tono se ajusta una sola vez, al final
      for (const [x0, x1, prepara] of partes) {
        prepara(); rt.scissorTest = partes.length > 1; rt.scissor.set(Math.round(x0 * tam.x), 0, Math.round((x1 - x0) * tam.x), tam.y);
        renderer.setRenderTarget(rt); renderer.render(scene, camera);
      }
      const t = Math.tan(camera.fov * Math.PI / 360); uD.tg.value.set(t * camera.aspect, t); uD.tD.value = rt.depthTexture;
      const sombras = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      const ao = !(ctx.alivio >= 2); mFin.uniforms.conAo.value = ao ? 1 : 0;
      if (ao) pasa(mAo, ra);
      renderer.toneMapping = tono; mFin.uniforms.tC.value = rt.texture; mFin.uniforms.tA.value = ra.texture; pasa(mFin, null);
      renderer.shadowMap.autoUpdate = sombras;
    };
  };
})(window.VALDE);
