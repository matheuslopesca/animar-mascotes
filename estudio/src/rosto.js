// Rosto e pele do mascote, desenhados em canvas. O 2D pinta direto na cena; o 3D usa o mesmo desenho como textura do corpo.
// Aqui o canvas já está em unidades do mascote, com y para cima.
import { TAU, mistura, limita, tom } from './nucleo.js';
import { cor, contraste, olhos } from './formas.js';

export function traca(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
const elipse = (c, x, y, rx, ry, g = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(.001, rx), Math.max(.001, ry), g, 0, TAU); };

// pele: cor, barriga, desenho e bochechas
export function pele(c, f, B, C, frente = true) {
  c.fillStyle = C.corpo; c.fillRect(-3, -3, 6, 6);
  const p = f.corpo?.desenho;
  c.fillStyle = C.escuro;
  if (p === 'pintas') for (const [x, y, r] of [[-.62, .62, .13], [-.3, .86, .09], [.66, .5, .15], [.42, .84, .08], [-.78, -.3, .12], [.76, -.42, .13], [.5, -.78, .09], [-.5, -.76, .1]]) { elipse(c, x * B.lado, y * (y > 0 ? B.topo : -B.base), r, r); c.fill(); }
  if (p === 'listras') for (const y of [.78, .5, -.3, -.62]) for (const s of [1, -1]) { const L = B.largo(y * B.topo); traca(c, [[s * (L + .3), y * B.topo + .1], [s * L * .56, y * B.topo], [s * (L + .3), y * B.topo - .09]]); c.fill(); }
  if (p === 'dois-tons') { c.fillStyle = C.barriga; c.fillRect(-3, -3, 6, 3 + B.base * .3); }
  if (!frente) return;
  if (f.corpo?.barriga) { c.fillStyle = C.barriga; elipse(c, 0, B.base * .62, B.lado * .62, -B.base * .56); c.fill(); }
  if (f.mascara) { const O = olhos(f); c.fillStyle = C.barriga; for (const o of O.lista) { elipse(c, o.x, o.y - .04, O.tamanho * 1.6, O.tamanho * 1.7); c.fill(); } }
  if (f.bochechas !== false) { const O = olhos(f), b = f.boca || {}; c.fillStyle = C.bochecha; for (const s of [1, -1]) { elipse(c, s * (O.quantos === 1 ? .56 : O.distancia + O.tamanho * .95), (b.y ?? -.24) + .06, .13, .085); c.fill(); } }
}

// boca: aberta de 0 a 1 (voz), curva de -1 (triste) a 1 (alegre)
export function boca(c, f, C, o) {
  const b = { tipo: 'sorriso', y: -.24, largura: .3, ...f.boca };
  if (b.tipo === 'nenhuma' || b.tipo === 'bico') return;
  let y = b.y; const w = b.largura * (1 - .18 * o.fala), a = limita(Math.max(o.fala, o.boca || 0)), k = o.curva;
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = contraste(C); c.lineWidth = .05;
  if (b.tipo === 'focinho') {
    c.fillStyle = C.claro; elipse(c, 0, y + .02, .36, .25); c.fill();
    c.fillStyle = C.nariz || C.traco; elipse(c, 0, y + .16, .1, .07); c.fill();
    c.beginPath(); c.moveTo(0, y + .1); c.lineTo(0, y); c.stroke(); y -= .01;
  }
  const q = k * w * .55;
  if (a < .09) {
    c.beginPath();
    if (o.ondula) for (let i = 0; i <= 20; i++) { const x = -w + 2 * w * i / 20, yy = y + .035 * Math.sin(i * .95 + o.t * TAU * 3); i ? c.lineTo(x, yy) : c.moveTo(x, yy); }
    else if (b.tipo === 'focinho') { c.moveTo(-w * .75, y + q * .5); c.quadraticCurveTo(-w * .4, y - q * .8 - .02, 0, y); c.quadraticCurveTo(w * .4, y - q * .8 - .02, w * .75, y + q * .5); }
    else { c.moveTo(-w, y + q * .5); c.quadraticCurveTo(0, y - q * 1.5, w, y + q * .5); }
    c.stroke(); return;
  }
  const h = .08 + .3 * a, cy = y + q * .5;
  const forma = () => { c.beginPath(); c.moveTo(-w, cy); c.quadraticCurveTo(0, cy - q * .9, w, cy); c.bezierCurveTo(w * .95, cy - h * 1.1, w * .5, cy - h - q * .4, 0, cy - h - q * .4); c.bezierCurveTo(-w * .5, cy - h - q * .4, -w * .95, cy - h * 1.1, -w, cy); c.closePath(); };
  c.save(); forma(); c.fillStyle = C.boca; c.fill(); c.clip();
  c.fillStyle = C.lingua; elipse(c, 0, cy - h - q * .4 - .02, w * .62, h * .5); c.fill();
  if (b.dentes !== false) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-w, cy + .1); c.lineTo(-w * .8, cy - .035 - q * .25); c.quadraticCurveTo(0, cy - q * .9 - .05 - .03 * a, w * .8, cy - .035 - q * .25); c.lineTo(w, cy + .1); c.fill(); }
  c.restore(); forma(); c.stroke();
}
// bico em duas peças que abrem com a voz: serve ao 2D e ao 3D
export function bico(f, o) {
  const b = { y: -.12, largura: .24, ...f.boca }, w = b.largura, a = limita(Math.max(o.fala, o.boca || 0)) * .2;
  return [{ y: b.y - a, pts: [[-w * .75, 0], [0, .05], [w * .75, 0], [.05, -w * .62], [-.05, -w * .62]] }, { y: b.y, pts: [[-w, 0], [-w * .5, w * .42], [0, w * .55], [w * .5, w * .42], [w, 0], [.06, -w * .55], [-.06, -w * .55]] }];
}
export function sobrancelhas(c, f, C, o) {
  const O = olhos(f); if (!f.sobrancelhas && !(O.tipo === 'ponto' && Math.abs(o.inclina) > .3)) return; // olho de ponto ganha sobrancelha só na emoção forte
  c.strokeStyle = contraste(C); c.lineWidth = .075; c.lineCap = 'round';
  for (const q of O.lista) { const y = q.y + O.tamanho * 1.45 + (o.abre - 1) * .16, d = -o.inclina * .1 * q.s, w = O.tamanho * .7; c.beginPath(); c.moveTo(q.x - w, y - d); c.quadraticCurveTo(q.x, y + .07, q.x + w, y + d); c.stroke(); }
}
// olhos do 2D
export function olhos2d(c, f, C, o) {
  const O = olhos(f), r = O.tamanho, tr = C.traco;
  for (const q of O.lista) {
    c.save(); c.translate(q.x, q.y); c.lineCap = 'round'; c.strokeStyle = O.tipo === 'ponto' ? contraste(C) : tr;
    if (o.feliz > .5 || o.abre < .1) { // fechado: arco para cima quando ri, para baixo quando dorme
      const s = o.feliz > .5 ? 1 : -1; c.lineWidth = .065; c.beginPath(); c.moveTo(-r * .85, -s * r * .22); c.quadraticCurveTo(0, s * r * .75, r * .85, -s * r * .22); c.stroke(); c.restore(); continue;
    }
    if (O.tipo === 'ponto') {
      const h = r * 1.15 * limita(o.abre, .1, 1.3); c.translate(o.olharX * .07, o.olharY * .05); c.fillStyle = contraste(C); elipse(c, 0, 0, r * .72, h); c.fill();
      c.fillStyle = '#fff'; elipse(c, r * .22, h * .4, r * .2, r * .22 * Math.min(1, o.abre)); c.fill(); elipse(c, -r * .2, -h * .3, r * .1, r * .1 * Math.min(1, o.abre)); c.fill();
    } else {
      const larga = 1 + .12 * Math.max(0, o.abre - 1); elipse(c, 0, 0, r * larga, r * 1.08 * larga); c.save(); c.clip(); c.fillStyle = C.olho; c.fillRect(-1, -1, 2, 2);
      const ix = o.olharX * r * .4, iy = o.olharY * r * .36, R = r * .66; c.fillStyle = C.iris; elipse(c, ix, iy, R, R); c.fill(); c.fillStyle = tom(C.iris, C.traco, .35); elipse(c, ix, iy + R * .25, R * .9, R * .7); c.globalAlpha = .35; c.fill(); c.globalAlpha = 1;
      c.fillStyle = C.pupila; elipse(c, ix, iy, R * .6 * o.pupila, R * .6 * o.pupila); c.fill(); c.fillStyle = '#fff'; elipse(c, ix + R * .34, iy + R * .4, R * .27, R * .27); c.fill(); elipse(c, ix - R * .32, iy - R * .36, R * .13, R * .13); c.fill();
      // pálpebras
      const sup = mistura(-r * 1.1, r * 1.35, limita(o.abre)), d = -o.inclina * r * .5 * q.s, inf = mistura(-r * 1.25, -r * .1, o.baixo);
      c.fillStyle = C.escuro; c.lineWidth = .045;
      c.beginPath(); c.moveTo(-r * 1.4, sup + d * -1); c.quadraticCurveTo(0, sup + r * .16, r * 1.4, sup + d); c.lineTo(r * 1.4, 1); c.lineTo(-r * 1.4, 1); c.closePath(); c.fill(); c.stroke();
      if (o.baixo > .02) { c.beginPath(); c.moveTo(-r * 1.4, inf - r * .3); c.quadraticCurveTo(0, inf + r * .3, r * 1.4, inf - r * .3); c.lineTo(r * 1.4, -1); c.lineTo(-r * 1.4, -1); c.closePath(); c.fillStyle = C.corpo; c.fill(); c.stroke(); }
      c.restore(); c.lineWidth = .05; elipse(c, 0, 0, r * larga, r * 1.08 * larga); c.stroke();
    }
    if (O.cilios) { c.lineWidth = .045; const s = q.s || 1; for (const g of [.35, .75, 1.15]) { const X = s * Math.cos(g) * r, Y = Math.sin(g) * r * 1.08; c.beginPath(); c.moveTo(X, Y); c.lineTo(X * 1.32, Y * 1.28 + .02); c.stroke(); } }
    c.restore();
  }
}
