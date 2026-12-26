// Desenha o mascote em 2D. Tudo é função da pose (o); nada guarda tempo.
import { TAU, suaviza } from './nucleo.js';
import * as F from './formas.js';
import * as R from './rosto.js';

export function criaMascote2d(f) {
  const B = F.criaCorpo(f.corpo), C = F.cores(f), P = F.pecas(f, B), T = f.traco ?? .045, sola = F.chao(f, B);
  const contorna = (c, g = T) => { if (g > 0) { c.strokeStyle = C.traco; c.lineWidth = g * 2; c.lineJoin = 'round'; c.stroke(); } };
  function peca(c, p, o) {
    c.save(); c.translate(...p.em); c.rotate(F.giroPeca(p, o)); R.traca(c, p.pts);
    if (!p.semTraco) contorna(c); c.fillStyle = F.cor(C, p.cor); c.fill(); c.restore();
  }
  function tubo(c, pts, g, pinta) {
    c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]);
    if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]); else pts.forEach(p => c.lineTo(...p));
    c.strokeStyle = pinta ? C.membro : C.traco; c.lineWidth = g * 2 + (pinta ? 0 : T * 2); c.stroke();
  }
  const bola = (c, x, y, rx, ry, k) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); contorna(c); c.fillStyle = k; c.fill(); };
  function membros(c, o) {
    if (f.pernas && f.pernas.tipo !== 'nenhuma') for (const s of [-1, 1]) {
      const q = F.perna(f, B, s, o), [x, y] = q.pts[2]; tubo(c, q.pts, q.grosso, 0); tubo(c, q.pts, q.grosso, 1); bola(c, x + s * .06, y, q.pe * 1.15, q.pe * .62, C.pe);
    }
    if (f.bracos?.tipo !== 'nenhum') for (const s of [-1, 1]) {
      const q = F.braco(f, B, s, o), [x, y] = q.pts.at(-1);
      if (f.bracos?.tipo === 'asa') { c.save(); c.translate(...q.pts[0]); c.scale(s, 1); c.rotate(q.giro); R.traca(c, F.asa); contorna(c); c.fillStyle = C.escuro; c.fill(); c.restore(); }
      else { tubo(c, q.pts, q.grosso, 0); bola(c, x, y, q.mao, q.mao, C.membro); tubo(c, q.pts, q.grosso, 1); }
    }
  }
  function corpo(c, o) {
    R.traca(c, B.pts); contorna(c); c.save(); c.clip(); const costas = o.costas;
    R.pele(c, f, B, C, !costas);
    // sombra e luz chapadas, que dão volume
    c.fillStyle = C.traco; c.globalAlpha = .13; c.beginPath(); c.rect(-3, -3, 6, 6); B.pts.forEach(([x, y], i) => i ? c.lineTo(x * .95 - .13, y * .97 + .13) : c.moveTo(x * .95 - .13, y * .97 + .13)); c.closePath(); c.fill('evenodd');
    c.globalAlpha = .5; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-B.lado * .56, B.topo * .56, .17, .085, .8, 0, TAU); c.fill(); c.globalAlpha = 1;
    if (!costas) { R.boca(c, f, C, o); R.sobrancelhas(c, f, C, o); }
    c.restore(); if (costas) return;
    R.olhos2d(c, f, C, o);
    if (f.boca?.tipo === 'bico') for (const b of R.bico(f, o)) { c.save(); c.translate(0, b.y); R.traca(c, suaviza(b.pts, 4)); contorna(c, .035); c.fillStyle = C.detalhe; c.fill(); c.restore(); }
    if ([].concat(f.acessorios || []).includes('oculos')) { const O = F.olhos(f), r = O.tamanho * 1.45; c.strokeStyle = C.traco; c.lineWidth = .075; c.fillStyle = 'rgba(255,255,255,.18)'; for (const q of O.lista) { c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.fill(); c.stroke(); } if (O.lista.length > 1) { c.beginPath(); c.moveTo(-O.distancia + r, O.altura); c.quadraticCurveTo(0, O.altura + .1, O.distancia - r, O.altura); c.stroke(); } }
  }
  // c já em unidades da cena, com y para cima; (o.x, o.y) é o ponto do chão
  function desenha(c, o) {
    const tras = P.filter(p => p.z < 0).sort((a, b) => a.z - b.z), fr = P.filter(p => p.z >= 0).sort((a, b) => a.z - b.z), gira = Math.cos(o.vira || 0);
    c.save(); c.translate(o.x, o.y); c.scale(o.s, o.s); c.rotate(o.rot); c.scale(o.sx * Math.sign(gira || 1) * Math.max(.08, Math.abs(gira)), o.sy); c.translate(0, sola - (o.encolhe || 0) * .22);
    if (gira < 0) { fr.forEach(p => peca(c, p, o)); membros(c, o); corpo(c, { ...o, costas: true }); tras.forEach(p => peca(c, p, o)); }
    else { tras.forEach(p => peca(c, p, o)); membros(c, o); corpo(c, o); fr.forEach(p => peca(c, p, o)); }
    c.restore();
  }
  return { desenha, ...F.medidas(f, B, P) };
}
