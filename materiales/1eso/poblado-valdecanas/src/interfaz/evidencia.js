// Fase f: capa de evidencia. Tiñe cada objeto con el color de su nivel (documentado, deducido, hipótesis).
(function (V) {
  'use strict';
  const BEIGE = new THREE.Color(0xd9cfbd);

  V.construirEvidencia = function (ctx) {
    const mats = {}, tenues = {};
    function matNivel(n, tenue) {
      const tabla = tenue ? tenues : mats;
      if (!tabla[n]) {
        const c = new THREE.Color(V.COLOR_NIVEL[n]);
        if (tenue) c.lerp(BEIGE, 0.55).multiplyScalar(0.62);
        tabla[n] = new THREE.MeshLambertMaterial({ color: c, flatShading: false });
      }
      return tabla[n];
    }
    // Hojas, hierba y pelo: se tiñe el propio material para conservar su silueta recortada
    const recortes = new Map();
    function matRecorte(m, n) {
      const k = m.uuid + n;
      if (!recortes.has(k)) {
        const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey;
        recortes.set(k, V.parchear(c, 'nivel', null, [['#include <alphatest_fragment>', '#include <alphatest_fragment>\n diffuseColor.rgb = uNivel * (0.6 + 1.1 * dot(diffuseColor.rgb, vec3(0.33)));'], ['#include <common>', '#include <common>\nuniform vec3 uNivel;']], { uNivel: { value: new THREE.Color(V.COLOR_NIVEL[n]) } }));
      }
      return recortes.get(k);
    }
    // Superficies muy grandes: color atenuado para que no dominen la vista
    const GRANDES = ['relieve-general', 'relieve-sitio', 'llanura-lejana', 'rio-tajo'];

    // Cada malla toma el nivel del antepasado marcado más cercano
    function nivelDe(o) {
      while (o) { if (o.userData && o.userData.nivel) return { n: o.userData.nivel, raiz: o }; o = o.parent; }
      return null;
    }
    let lista = null;
    function recopilar() {
      lista = [];
      ctx.scene.traverse(o => {
        if (!o.isMesh || o.isSprite) return;
        if (o.material && o.material.colorWrite === false) return;   // máscaras de los silos
        if (o.material && o.material.transparent && o.material.depthWrite === false) return;   // llamas y humo
        if (o.name === 'sierras') return;                            // fondo: se deja igual
        const nv = nivelDe(o);
        if (!nv) return;
        lista.push({ o, n: nv.n, tenue: GRANDES.includes(nv.raiz.name) });
      });
    }

    // Si llegan modelos nuevos (cabañas de Blender), volver a recopilar y repintar
    ctx.recopilarEvidencia = function () {
      const on = !!ctx.evidenciaActiva;
      if (on) ctx.capaEvidencia(false);
      lista = null;
      if (on) ctx.capaEvidencia(true);
    };
    ctx.capaEvidencia = function (on) {
      if (!lista) recopilar();
      for (const it of lista) {
        const o = it.o;
        if (on) {
          if (!o.userData.matOrig) o.userData.matOrig = o.material;
          const mo = o.userData.matOrig;
          o.material = mo.alphaTest > 0 ? matRecorte(mo, it.n) : matNivel(it.n, it.tenue);
          if (o.isInstancedMesh && o.instanceColor) { o.userData.colorInst = o.instanceColor; o.instanceColor = null; }
        } else if (o.userData.matOrig) {
          o.material = o.userData.matOrig;
          if (o.userData.colorInst) { o.instanceColor = o.userData.colorInst; o.userData.colorInst = null; }
        }
      }
      ctx.evidenciaActiva = on;
      ctx.pedirRender();
    };
  };
})(window.VALDE);
