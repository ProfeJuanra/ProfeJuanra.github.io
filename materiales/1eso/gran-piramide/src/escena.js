// Une todas las partes de la escena y cambia entre épocas («en obras», «recién terminada», «hoy») y la vista por dentro.
(function (V) {
  'use strict';
  window.construirEscena = async function (ctx) {
    V.ctx = ctx; ctx.antesDeDibujar = []; ctx.animadores = []; ctx.alCambiarHora = [];
    V.anisotropia = Math.min(ctx.calidad === 'baja' ? 1 : 4, ctx.renderer.capabilities.getMaxAnisotropy()); V.alCargarTextura = ctx.pedirRender;
    await Promise.all([V.pedirModelos(), V.pedirRelieve()]);
    V.prepararPiedra(); V.construirLuz(ctx); V.construirTerreno(ctx); V.construirPiramide(ctx); V.construirConjunto(ctx); V.construirInterior(ctx); V.construirObra(ctx); V.construirVegetacion(ctx); V.construirGente(ctx); V.construirImagen(ctx);
    // Flecha del norte, dibujada en el suelo
    const s = new THREE.Shape(); [[0, 22], [9, -6], [2.5, -2], [2.5, -22], [-2.5, -22], [-2.5, -2], [-9, -6]].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); const n = new THREE.ShapeGeometry(s, 1); n.rotateX(-Math.PI / 2);
    const f = new THREE.Mesh(n, new THREE.MeshLambertMaterial({ color: 0x8a1c14, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 })); f.position.set(-152, V.altura(-152, -152, 'antes') + 0.9, -152); f.scale.setScalar(0.8); ctx.scene.add(f);
    return {
      persona: V.PERSONA, ponerHora: ctx.fijarHora,
      ponerEstado(e, dentro) {
        ctx.terreno.poner(e === 'hoy' ? 'hoy' : 'antes'); V.uObra.value = e === 'obras' ? 1 : 0;
        V.gCompleta.visible = e === 'completa'; V.gHoy.visible = e === 'hoy'; V.gObra.visible = e === 'obras'; V.gVega.visible = e !== 'hoy';
        ctx.interior.poner(dentro, e === 'hoy'); ctx.gente.poner(dentro ? (e === 'hoy' ? '' : 'dentro') : e);
        V.gFosas.visible = e !== 'obras' && !dentro; V.uFosas.value = V.gFosas.visible ? (e === 'hoy' ? 2 : 1) : 0;
        f.visible = !dentro; ctx.pedirRender();
      },
    };
  };
})(window.KEOPS);
