// Une las partes de la escena: terreno, edificios, luz e imagen.
(function (V) {
  'use strict';
  window.construirEscena = async function (ctx) {
    V.ctx = ctx; ctx.antesDeDibujar = []; ctx.animadores = []; ctx.alCambiarHora = [];
    V.anisotropia = Math.min(ctx.calidad === 'baja' ? 1 : 4, ctx.renderer.capabilities.getMaxAnisotropy()); V.alCargarTextura = ctx.pedirRender;
    await V.pedirRelieve();
    V.prepararPiedra(); V.construirLuz(ctx); V.construirTerreno(ctx); V.construirEdificios(ctx); V.construirVegetacion(ctx); V.construirImagen(ctx);
    // Flecha del norte, dibujada en el suelo
    const s = new THREE.Shape(); [[0, 22], [9, -6], [2.5, -2], [2.5, -22], [-2.5, -22], [-2.5, -2], [-9, -6]].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); const n = new THREE.ShapeGeometry(s, 1); n.rotateX(-Math.PI / 2);
    const f = new THREE.Mesh(n, new THREE.MeshLambertMaterial({ color: 0x8a1c14 })); f.position.set(-330, V.altura(-330, -455) + 1.2, -455); f.scale.setScalar(0.5); ctx.scene.add(f);
    return { ponerHora: ctx.fijarHora, lugares: V.EDIFICIOS, altura: V.altura };
  };
})(window.ATENAS);
