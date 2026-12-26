// Cenários descritos como recortes: o 2D pinta em planos, o 3D põe em pé. Unidades da cena, chão em y = 0.
import { TAU, suaviza, tom } from './nucleo.js';
const elipse = (x, y, rx, ry, n = 36) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(i / n * TAU), y + ry * Math.sin(i / n * TAU)]);
const caixa = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const nuvem = (x, y, s) => suaviza([[-1, 0], [-.9, .4], [-.45, .45], [-.1, .8], [.4, .7], [.6, .4], [1, .3], [1, 0]].map(([a, b]) => [x + a * s, y + b * s]), 5);
const arvore = (x, z, s) => [{ pts: caixa(x - .12 * s, -.2, .24 * s, 1.4 * s), cor: 'tronco', z }, { pts: elipse(x, 2 * s, .85 * s, 1.05 * s), cor: 'folha', z: z + .02 }, { pts: elipse(x - .25 * s, 2.3 * s, .3 * s, .3 * s), cor: 'folha2', z: z + .04 }];

export function criaCenario(q = {}) {
  const c = { fundo: '#bde0fe', chao: '#8ecae6', destaque: '#ffffff', ...q.cores }, k = { fundo2: tom(c.fundo, c.destaque, .35), escuro: tom(c.fundo, '#1b1030', .25), tronco: '#8a5a3b', folha: tom(c.chao, '#1b5e3b', .35), folha2: tom(c.chao, '#ffffff', .25), ...c }, L = [];
  const p = (pts, cor, z, o = {}) => L.push({ pts, cor, z, ...o }), tipo = q.tipo || 'liso';
  if (tipo === 'liso') p(elipse(0, 2.4, 3.3, 3.3, 72), 'fundo2', -5);
  else if (tipo === 'jardim') {
    p(elipse(-2.7, 6.6, .85, .85), 'destaque', -7); p(nuvem(2.4, 5.6, 1), 'destaque', -6.8, { anda: .12 }); p(nuvem(-3.6, 4.4, .75), 'destaque', -6.6, { anda: .08 });
    p(suaviza([[-14, -1], [-14, 1.2], [-6, 2.6], [0, 1.3], [6, 2.9], [14, 1.4], [14, -1]], 8), 'folha2', -5.5); p(suaviza([[-14, -1], [-14, 1.6], [-4, .8], [2, 1.7], [8, .7], [14, 1.5], [14, -1]], 8), 'folha', -5);
    arvore(-3.3, -3.4, 1.25).concat(arvore(3.7, -3.8, 1.5)).forEach(a => L.push(a));
  } else if (tipo === 'cidade') {
    [[-6.6, 2, 4.6], [-4.4, 1.8, 6.2], [-2.4, 2, 4], [-.2, 1.7, 5.4], [1.7, 2.1, 3.7], [4, 1.7, 6.4], [5.9, 2, 4.8]].forEach(([x, w, h], i) => { p(caixa(x, -.5, w, h + .5), i % 2 ? 'escuro' : 'fundo2', -6 + (i % 2) * .5); for (let a = 0; a < 2; a++) for (let b = 1; b < h - .4; b += .95) p(caixa(x + .3 + a * w * .46, b, .4, .5), (a + Math.round(b) + i) % 3 ? 'destaque' : 'fundo', -5.96 + (i % 2) * .5, { semTraco: true }); });
  } else if (tipo === 'quarto') {
    p(caixa(-3.5, 2.6, 2.5, 2.8), 'destaque', -5); p(caixa(-3.35, 2.75, 1.05, 2.5), 'escuro', -4.95); p(caixa(-2.2, 2.75, 1.05, 2.5), 'escuro', -4.95); p(elipse(-1.75, 4.6, .3, .3), 'destaque', -4.9, { semTraco: true });
    p(caixa(1.4, 3, 1.7, 2.1), 'destaque', -5); p(suaviza([[1.6, 3.2], [2, 4.1], [2.25, 3.7], [2.6, 4.5], [2.9, 3.2]], 4), 'chao', -4.95, { semTraco: true });
    p(caixa(2.35, -.2, .16, 2.4), 'tronco', -3.6); p([[1.7, 2.1], [3.15, 2.1], [2.8, 3], [2.05, 3]], 'folha2', -3.55); p(caixa(-14, 0, 28, .35), 'destaque', -5.02);
  }
  for (const r of q.pecas || []) p(r.reto ? r.pontos : suaviza(r.pontos, 6), r.cor, r.z ?? -4, r);
  const cor = n => k[n] || n; return { tipo, cor, L, k, chaoReto: tipo !== 'liso' && tipo !== 'raios' };
}
