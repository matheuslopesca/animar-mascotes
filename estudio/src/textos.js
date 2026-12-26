// Legenda, letreiro, balão e fecho. Medidas em relação à menor largura do quadro, para valer em pé, quadrado e deitado.
import { limita, suave, mola, claridade, tom } from './nucleo.js';
const FT = 'Baloo';
export function criaTextos(M, c) {
  const W = M.largura, H = M.altura, u = Math.min(W, H * .8) / 1080, m = { claro: '#ffffff', escuro: '#2b1d3a', destaque: '#ffb703', ...M.marca }, sobre = k => claridade(k) > .55 ? m.escuro : m.claro;
  const fonte = (s, p = 800) => { c.font = `${p} ${s}px ${FT}`; }, larg = s => c.measureText(s).width, limpa = s => (s || '').replace(/\[.*?\]\s*/g, '');
  const caixa = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function quebra(s, max, linhas) { // palavras com * em volta ficam em destaque
    const p = []; let d = false; for (const w of s.split(/\s+/)) { let v = w; const ini = v.startsWith('*'), n = (v.match(/\*/g) || []).length; if (ini) d = true; p.push([v.replaceAll('*', ''), d]); if (n && (!ini || n > 1)) d = false; }
    const L = [[]]; let x = 0, e = larg(' '), tot = p.reduce((a, q) => a + larg(q[0]) + e, 0), alvo = tot > max ? Math.max(tot / Math.ceil(tot / max) * 1.08, max * .6) : max; for (const q of p) { const w = larg(q[0]); if (x + w > alvo && L.at(-1).length && L.length < linhas) { L.push([]); x = 0; } L.at(-1).push(q); x += w + e; } return L;
  }
  const lw = l => l.reduce((a, q) => a + larg(q[0]), 0) + larg(' ') * (l.length - 1);
  function legenda(t, f) {
    const s = f.tela ?? (f.titulo || f.balao ? null : limpa(f.diz)); if (!s) return; let tam = 62 * u; const max = Math.min(W * .84, 1100 * u); c.textAlign = 'left'; c.textBaseline = 'middle'; fonte(tam, 600); let L = quebra(s, max, 2); while (Math.max(...L.map(lw)) > max && tam > 24 * u) { tam -= 2 * u; fonte(tam, 600); L = quebra(s, max, 2); }
    const w = Math.max(...L.map(lw)) + 60 * u, h = L.length * tam * 1.12 + 34 * u, e = .92 + .08 * mola(t, f.t - .04, .3); c.save(); c.translate(W / 2, H * (H > W * 1.4 ? .80 : .90)); c.scale(e, e); caixa(-w / 2, -h / 2, w, h, 26 * u); c.fillStyle = m.escuro; c.globalAlpha = .94; c.fill(); c.globalAlpha = 1;
    L.forEach((l, i) => { let x = -lw(l) / 2; const y = (i - (L.length - 1) / 2) * tam * 1.12 + 4 * u; for (const [p, d] of l) { c.fillStyle = d ? m.destaque : m.claro; c.fillText(p, x, y); x += larg(p + ' '); } }); c.restore();
  }
  function letras(L, y, tam, dest = []) { const max = W * .88; fonte(tam); while (Math.max(...L.map(larg)) > max) { tam -= 2; fonte(tam); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; L.forEach((s, i) => { const yy = y + i * tam * .98; c.strokeStyle = m.escuro; c.lineWidth = tam * .2; c.strokeText(s, 0, yy + tam * .05); c.strokeText(s, 0, yy); c.fillStyle = dest.includes(i) ? m.destaque : m.claro; c.fillText(s, 0, yy); }); return y + L.length * tam * .98; }
  function letreiro(t, f, fim) { const k = mola(t, f.t - .08, .45) * (1 - suave(fim - .15, fim, t)); if (k <= 0) return; c.save(); c.translate(W / 2, H * .12); c.rotate(-.025); c.scale(k, k); letras([].concat(f.titulo), 0, 132 * u, f.destaque); c.restore(); }
  function balao(t, f, fim, [px, py]) {
    const k = mola(t, f.t - .06, .4) * (1 - suave(fim - .12, fim, t)); if (k <= 0) return; const L = [].concat(f.balao); let tam = 58 * u; fonte(tam, 600); while (Math.max(...L.map(larg)) > W * .74) { tam -= 2; fonte(tam, 600); }
    const w = Math.max(...L.map(larg)) + 70 * u, h = L.length * tam * 1.12 + 44 * u; py = limita(py, h + 60 * u + H * .04, H * .8); px = limita(px, 70 * u, W - 70 * u); const bx = limita(px, w / 2 + 30 * u, W - w / 2 - 30 * u), by = py - h / 2 - 40 * u; c.save(); c.translate(px, py); c.scale(k, k); c.translate(-px, -py);
    const q = limita(px, bx - w / 2 + 60 * u, bx + w / 2 - 60 * u), forma = () => { c.beginPath(); c.roundRect(bx - w / 2, by - h / 2, w, h, 36 * u); c.moveTo(q - 26 * u, by + h / 2 - 3); c.lineTo(px, py); c.lineTo(q + 26 * u, by + h / 2 - 3); }; c.lineJoin = 'round'; forma(); c.strokeStyle = m.escuro; c.lineWidth = 13 * u; c.stroke(); c.fillStyle = m.claro; c.fill(); c.fillStyle = sobre(m.claro); c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach((s, i) => c.fillText(s, bx, by + (i - (L.length - 1) / 2) * tam * 1.12 + 4 * u)); c.restore();
  }
  function fecho(t, logo) {
    const F = M.fecho, t0 = M.tFecho; if (!F || t < t0) return; const k = mola(t, t0 + .1, .5); let y = H * .11; if (logo) { const h = 130 * u, w = h * logo.width / logo.height; c.globalAlpha = suave(t0, t0 + .4, t); c.drawImage(logo, W / 2 - w / 2, H * .035, w, h); c.globalAlpha = 1; y = H * .035 + h + 90 * u; }
    if (F.titulo) { c.save(); c.translate(W / 2, y); c.scale(k, k); letras([].concat(F.titulo), 0, 126 * u, F.destaque); c.restore(); }
    if (F.botao) { const b = mola(t, t0 + .7, .5), l = Math.min(W * .8, 860 * u); let tam = 60 * u; fonte(tam); while (larg(F.botao) > l - 60 * u) { tam -= 2; fonte(tam); } c.save(); c.translate(W / 2, H * (H > W * 1.4 ? .87 : .9)); c.scale(b, b); caixa(-l / 2, -58 * u, l, 124 * u, 34 * u); c.fillStyle = tom(m.escuro, '#000000', .2); c.fill(); caixa(-l / 2, -68 * u, l, 124 * u, 34 * u); c.fillStyle = m.destaque; c.fill(); c.lineWidth = 7 * u; c.strokeStyle = m.escuro; c.stroke(); c.fillStyle = sobre(m.destaque); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(F.botao, 0, 0); c.restore(); }
  }
  return (t, ponta, logo) => {
    M.falas.forEach((f, i) => { const n = M.falas[i + 1], fim = Math.max(f.t + f.d, Math.min(f.t + f.d + .45, n ? n.t - .08 : M.dur)); if (t < f.t - .08 || t > fim) return; if (f.titulo && !f.fecho) letreiro(t, f, fim); if (f.balao) balao(t, f, fim, ponta(f.quem)); if (!f.fecho || f.tela || !M.fecho?.titulo) legenda(t, f); });
    fecho(t, logo);
  };
}
