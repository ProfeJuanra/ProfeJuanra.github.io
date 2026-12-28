// Une las partes de la escena: terreno, edificios, luz e imagen.
(function (V) {
  'use strict';
  window.construirEscena = async function (ctx) {
    V.ctx = ctx; ctx.antesDeDibujar = []; ctx.animadores = []; ctx.alCambiarHora = [];
    V.anisotropia = Math.min(ctx.calidad === 'baja' ? 1 : 4, ctx.renderer.capabilities.getMaxAnisotropy()); V.alCargarTextura = ctx.pedirRender;
    V.LUGARES = window.ESPARTA_DATOS.LUGARES;
    await V.pedirRelieve();
    V.prepararPiedra(); V.construirLuz(ctx); V.construirTerreno(ctx); V.construirEdificios(ctx); V.construirVegetacion(ctx); V.construirImagen(ctx);
    return { ponerHora: ctx.fijarHora, lugares: V.EDIFICIOS, altura: V.altura };
  };
})(window.ESPARTA);
