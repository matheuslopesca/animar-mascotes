// Cena 2D: planos de recorte, sombra e mascotes desenhados.
import { TAU, tom } from './nucleo.js';
import { criaMascote2d } from './mascote2d.js';
import { criaRecortado2d } from './recortado2d.js';
import { traca } from './rosto.js';

export async function criaCena2d(M, c, fichas, cen) {
  const W = M.largura, H = M.altura, atores = {}; for (const q in M.elenco) { const { f, base } = fichas[M.elenco[q].mascote]; atores[q] = f.tipo === 'recortado' ? await criaRecortado2d(f, base) : criaMascote2d(f); }
  let cam = [8, 0, 3]; const plano = (z = 0) => { const D = cam[0] * 1.9, k = D / (D - z), s = H / cam[0] * k; c.translate(W / 2, H / 2); c.scale(s, -s); c.translate(-cam[1], -cam[2] + (1 - 1 / k) * (cam[2] - cam[0] * .1)); };
  function fundo(t) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cen.k.fundo); g.addColorStop(1, cen.k.fundo2); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (cen.tipo === 'raios') { c.save(); plano(-5); c.translate(0, 2.4); c.rotate(t * .05); c.fillStyle = cen.k.fundo2; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 40, i / 14 * TAU, (i + .5) / 14 * TAU); c.fill(); } c.restore(); }
    const longe = cen.L.filter(p => p.z < 0).sort((a, b) => a.z - b.z); longe.filter(p => p.z < -4.85).forEach(p => peca(p, t));
    c.save(); plano(0); c.fillStyle = cen.k.chao; c.fillRect(-60, -40, 120, 40.55); c.fillStyle = tom(cen.k.chao, '#ffffff', .22); c.fillRect(-60, .49, 120, .06); c.restore();
    longe.filter(p => p.z >= -4.85).forEach(p => peca(p, t));
  }
  function peca(p, t) { c.save(); plano(p.z); c.translate(p.anda ? Math.sin(t * p.anda) * 1.2 : 0, p.z > -4.85 ? .5 : .3); traca(c, p.pts); c.fillStyle = cen.cor(p.cor); c.fill(); c.restore(); }
  function sombra(p, a) { const k = Math.max(.35, 1 - p.y * .25); c.save(); plano(0); c.fillStyle = '#1b1030'; c.globalAlpha = .2 * k; c.beginPath(); c.ellipse(p.x, .02, a.meia * p.s * .72 * k, .15 * p.s * k, 0, 0, TAU); c.fill(); c.restore(); }
  const ponta = {};
  return {
    atores,
    desenha(t, poses, camera, vazio) {
      cam = camera; const X = M.extra || {};
      if (!vazio) { fundo(t); c.save(); plano(0); X.fundo?.(c, t); c.restore(); }
      for (const q in atores) { const p = poses[q], a = atores[q]; if (!vazio) sombra(p, a); c.save(); plano(0); a.desenha(c, p); c.restore(); const s = H / cam[0]; ponta[q] = [W / 2 + (p.x - cam[1]) * s, H / 2 - (p.y + (a.altura + .25) * p.s - cam[2]) * s]; }
      if (!vazio) { cen.L.filter(p => p.z >= 0).forEach(p => peca(p, t)); c.save(); plano(0); X.frente?.(c, t); c.restore(); }
    },
    ponta: q => ponta[q],
  };
}
