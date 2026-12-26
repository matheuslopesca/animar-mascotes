// Mascote feito de um desenho pronto, cortado em peças com juntas (ver referencias/desenho-pronto.md).
// Uma peça só também serve: ela respira, inclina, estica e pula como um desenho em mola.
import { TAU, limita } from './nucleo.js';

export const giroPapel = (q, o) => {
  const p = q.papel || '', s = p.endsWith('E') ? -1 : 1, b = s > 0 ? o.bracoD : o.bracoE, w = o.anda || 0, k = q.forca ?? 1;
  if (p.startsWith('braco')) return k * (s * b * (q.amplitude ?? 1.3) + s * .05 * Math.sin(Math.PI * o.t + s));
  if (p.startsWith('perna')) return k * w * .45 * Math.sin(o.passo + (s > 0 ? 0 : Math.PI));
  if (p === 'cabeca') return k * (.035 * Math.sin(Math.PI * o.t) + .05 * o.fala * Math.sin(TAU * 2 * o.t) - o.olharX * .05 + (o.tomba || 0));
  if (p === 'balanca') return k * (.1 * Math.sin(Math.PI * o.t + (q.fase || 0)) - o.rot * .5);
  return 0;
};
// matriz de cada peça, em unidades da imagem (y para baixo), seguindo o "pai"
export function matrizes(f, o) {
  const M = {}, faz = n => {
    if (M[n]) return M[n]; const q = f.pecas.find(p => p.n === n), m = q.pai ? DOMMatrix.fromMatrix(faz(q.pai)) : new DOMMatrix(), [x, y] = q.pivo || f.pe;
    return M[n] = m.translateSelf(x, y).rotateSelf(-giroPapel(q, o) * 180 / Math.PI).translateSelf(-x, -y);
  };
  f.pecas.forEach(q => faz(q.n)); return M;
}
// boca e pálpebras em coordenadas da imagem, sobre a peça que as leva
export function rostoImagem(c, f, o) {
  if (f.boca) {
    const [x, y, w, h] = f.boca.em, a = limita(Math.max(o.fala, o.boca || 0)); if (a > .09 || f.boca.cobre) {
      c.save(); c.translate(x, y); c.rotate((f.boca.giro || 0) * Math.PI / 180);
      if (f.boca.pele) { c.fillStyle = f.boca.pele; c.beginPath(); c.ellipse(0, 0, w * .62, h * .8, 0, 0, TAU); c.fill(); }
      c.strokeStyle = f.boca.traco || '#2b1d3a'; c.lineWidth = Math.max(2, w * .08); c.lineCap = c.lineJoin = 'round'; c.beginPath();
      if (a <= .09) { c.moveTo(-w / 2, -h * .1); c.quadraticCurveTo(0, h * .35 * o.curva, w / 2, -h * .1); c.stroke(); }
      else { const H = h * (.25 + .75 * a), W = w / 2 * (1 - .15 * a); const forma = () => { c.beginPath(); c.moveTo(-W, -H * .4); c.quadraticCurveTo(0, -H * .2, W, -H * .4); c.bezierCurveTo(W, H * .4, W * .5, H * .7, 0, H * .7); c.bezierCurveTo(-W * .5, H * .7, -W, H * .4, -W, -H * .4); c.closePath(); }; forma(); c.fillStyle = f.boca.dentro || '#7a1230'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff7b8a'; c.beginPath(); c.ellipse(0, H * .7, W * .6, H * .4, 0, 0, TAU); c.fill(); c.restore(); forma(); c.stroke(); }
      c.restore();
    }
  }
  for (const [x, y, rx, ry] of f.olhos?.em || []) { // a pálpebra desce sobre o olho original
    const k = 1 - limita(o.feliz > .5 ? 0 : o.abre); if (k < .06) continue;
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip(); c.fillStyle = f.olhos.pele; c.fillRect(x - rx, y - ry, 2 * rx, 2 * ry * k); c.restore();
    c.strokeStyle = f.olhos.traco || '#2b1d3a'; c.lineWidth = Math.max(2, rx * .26); c.lineCap = 'round'; c.beginPath();
    if (k > .9) { const s = o.feliz > .5 ? -1 : 1; c.moveTo(x - rx * .85, y); c.quadraticCurveTo(x, y + s * ry * .7, x + rx * .85, y); } else { const yy = y - ry + 2 * ry * k, m = rx * Math.sqrt(Math.max(0, 1 - ((yy - y) / ry) ** 2)); c.moveTo(x - m, yy); c.lineTo(x + m, yy); }
    c.stroke();
  }
}
export const levaRosto = f => (f.pecas.find(q => q.papel === 'cabeca') || f.pecas.find(q => q.papel === 'corpo') || f.pecas[0]).n;
export async function carregaPecas(f, base) {
  const img = {}; await Promise.all(f.pecas.map(async q => { const i = new Image(); i.src = `${base}pecas/${q.n}.png`; await i.decode(); img[q.n] = i; })); return img;
}
export async function criaRecortado2d(f, base) {
  const img = await carregaPecas(f, base), [W, H] = f.tamanho, u = (f.alturaCena || 2.9) / (f.pe[1] - (f.topoY || 0)), leva = levaRosto(f);
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const g = tmp.getContext('2d'), dob = document.createElement('canvas'), folga = Math.round(W * .25); dob.width = W + 2 * folga; dob.height = H; const gd = dob.getContext('2d');
  function desenha(c, o) {
    const M = matrizes(f, o), gira = Math.cos(o.vira || 0); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    for (const q of [...f.pecas].sort((a, b) => (a.z || 0) - (b.z || 0))) { g.setTransform(M[q.n]); g.drawImage(img[q.n], 0, 0, W, H); if (q.n === leva) rostoImagem(g, f, o); }
    c.save(); c.translate(o.x, o.y); c.scale(o.s * u, -o.s * u); c.rotate(-o.rot); c.scale(o.sx * Math.sign(gira || 1) * Math.max(.08, Math.abs(gira)), o.sy);
    // o desenho entorta em faixas: a base fica presa e o alto balança
    const d = (.02 * Math.sin(Math.PI * o.t) + .035 * o.fala * Math.sin(TAU * 2 * o.t) - (o.inercia || 0) * .35) * f.pe[1] * (f.dobra ?? 1);
    gd.clearRect(0, 0, dob.width, H); for (let y = 0; y < H; y += 4) { const k = Math.max(0, 1 - y / f.pe[1]), h = Math.min(4, H - y); gd.drawImage(tmp, 0, y, W, h, folga + d * k * k, y, W, h); }
    c.imageSmoothingQuality = 'high'; c.drawImage(dob, -f.pe[0] - folga, -f.pe[1]);
    c.restore();
  }
  return { desenha, altura: f.alturaCena || 2.9, meia: Math.max(f.pe[0], W - f.pe[0]) * u };
}
