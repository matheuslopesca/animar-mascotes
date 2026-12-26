// O que cada personagem faz em cada instante. O mesmo resultado serve ao 2D e ao 3D.
import { TAU, mistura, limita, suave, mola, tranco, marcas } from './nucleo.js';

export const HUMOR = {
  normal: { abre: 1, baixo: 0, inclina: 0, pupila: 1, curva: .55, bE: 0, bD: 0, rot: 0, feliz: 0 },
  alegre: { abre: 1.05, baixo: .4, inclina: 0, pupila: 1.15, curva: 1, bE: .55, bD: .7, rot: .03, feliz: 0 },
  rindo: { abre: 1, baixo: .5, inclina: 0, pupila: 1, curva: 1, bE: .2, bD: .2, rot: 0, feliz: 1 },
  espanto: { abre: 1.35, baixo: 0, inclina: -.2, pupila: .7, curva: -.1, bE: .8, bD: .8, rot: 0, feliz: 0, boca: .45 },
  desconfiado: { abre: .58, baixo: .35, inclina: -.35, pupila: .95, curva: -.1, bE: 0, bD: .1, rot: .06, feliz: 0 },
  convencido: { abre: .68, baixo: .35, inclina: -.3, pupila: 1.1, curva: .8, bE: .15, bD: .15, rot: -.06, feliz: 0 },
  bravo: { abre: .74, baixo: .15, inclina: -.9, pupila: .8, curva: -.8, bE: .45, bD: .45, rot: 0, feliz: 0 },
  triste: { abre: .72, baixo: .1, inclina: .75, pupila: 1.1, curva: -.9, bE: -.12, bD: -.12, rot: -.05, feliz: 0 },
  medo: { abre: 1.25, baixo: 0, inclina: .5, pupila: .55, curva: -.5, bE: .3, bD: .3, rot: 0, feliz: 0, ondula: 1 },
  sono: { abre: .34, baixo: .15, inclina: .2, pupila: 1, curva: .1, bE: -.1, bD: -.1, rot: .07, feliz: 0 },
  intimo: { abre: .86, baixo: .3, inclina: 0, pupila: 1.35, curva: .8, bE: 0, bD: .1, rot: .03, feliz: 0 },
};
// ações: p é a pose, t o tempo desde o começo, d a duração, k entra e sai suave. Todas fecham em laço de 2 s.
export const ACAO = {
  acenar: (p, t, d, k) => { p.bracoD = mistura(p.bracoD, .84 + .16 * Math.sin(TAU * 2 * t), k); p.rot += .04 * k * Math.sin(TAU * t); },
  pular: (p, t, d, k) => { const f = (t % 1), a = f < .22 ? 0 : (f - .22) / .6, v = a > 0 && a < 1 ? 4 * a * (1 - a) : 0; p.y += .75 * v * k; const q = f < .22 ? Math.sin(f / .22 * Math.PI) : f > .82 ? Math.sin((f - .82) / .18 * Math.PI) : -v * .4; p.sy *= 1 - .14 * q * k; p.sx *= 1 + .1 * q * k; p.encolhe = v * k; p.bracoE = mistura(p.bracoE, v, k); p.bracoD = mistura(p.bracoD, v, k); },
  dancar: (p, t, d, k) => { const s = Math.sin(TAU * t); p.rot += .12 * s * k; p.x += .16 * s * k; p.y += .09 * Math.abs(Math.sin(TAU * t)) * k; p.bracoE = mistura(p.bracoE, .4 - .6 * s, k); p.bracoD = mistura(p.bracoD, .4 + .6 * s, k); p.anda = Math.max(p.anda, .5 * k); p.passo = TAU * t; },
  girar: (p, t, d) => { p.vira += TAU * suave(0, Math.min(d, 1), t); p.y += .3 * Math.sin(limita(t / Math.min(d, 1)) * Math.PI); },
  rir: (p, t, d, k) => { p.y += .05 * Math.abs(Math.sin(TAU * 2 * t)) * k; p.sy *= 1 + .035 * Math.sin(TAU * 4 * t) * k; if (k > .3) p.feliz = 1; p.boca = Math.max(p.boca, .55 * k); p.curva = 1; },
  tremer: (p, t, d, k) => { p.x += .03 * Math.sin(TAU * 11 * t) * k; },
  concordar: (p, t, d, k) => { const s = Math.sin(TAU * t); p.olharY += -.5 * s * k; p.sy *= 1 + .035 * s * k; p.tomba = .06 * s * k; },
  negar: (p, t, d, k) => { const s = Math.sin(TAU * t); p.olharX = mistura(p.olharX, s, k); p.vira += .4 * s * k; p.rot += .03 * s * k; },
  pensar: (p, t, d, k) => { p.olharX = mistura(p.olharX, .7, k); p.olharY = mistura(p.olharY, .9, k); p.bracoD = mistura(p.bracoD, .62, k); p.rot += .06 * k; },
  apontar: (p, t, d, k) => { p.bracoD = mistura(p.bracoD, .55 + .06 * Math.sin(TAU * 2 * t), k); p.olharX = mistura(p.olharX, .8, k); },
  dormir: (p, t, d, k) => { p.abre = mistura(p.abre, 0, k); p.rot += .1 * k; p.sy *= 1 + .035 * Math.sin(Math.PI * t) * k; p.curva = .2; p.feliz = 0; },
  cair: (p, t, d) => { const q = suave(.1, .55, t) * (1 - suave(d - .5, d, t)); p.rot += -1.45 * q; p.y += .1 * q; p.bracoE = p.bracoD = 1; },
  andar: (p, t, d, k) => { p.anda = Math.max(p.anda, k); p.passo = TAU * 2 * t; p.y += .05 * Math.abs(Math.sin(TAU * 2 * t)) * k; p.rot += .05 * Math.sin(TAU * 2 * t) * k; },
  parado: () => {},
};
const LADO = { esquerda: [-6, 0], direita: [6, 0], cima: [0, 7], baixo: [0, -5] };

export function criaAtuacao(M) {
  const quem = Object.keys(M.elenco), fala = (t, q) => { const e = M.env[q] || [], f = t * M.fps, i = Math.floor(f); return mistura(e[i] || 0, e[i + 1] || 0, f - i); };
  const atual = t => { let r = -1; M.falas.forEach((f, i) => { if (t >= f.t - .12) r = i; }); return r; };
  const planos = {};
  for (const [j, q] of quem.entries()) {
    const E = M.elenco[q], minhas = M.falas.filter(f => f.quem === q), piscadas = []; for (let x = 1.4 + j * .7; x < M.dur; x += 2.2 + 1.1 * Math.abs(Math.sin(x * 7.3))) piscadas.push(x);
    planos[q] = { E, piscadas, minhas, humores: M.falas.map(f => [f.t, f.quem === q ? f.humor : f.reacao?.[q]]).filter(h => h[1]), acoes: M.acoes.filter(a => a.quem === q), vai: M.falas.filter(f => f.quem === q && f.vai != null) };
  }
  function pose(t, q) {
    const { E, piscadas, humores, acoes, vai, minhas } = planos[q], f = fala(t, q); let i = -1; humores.forEach((h, k) => { if (t >= h[0] - .1) i = k; });
    const H = n => { const h = HUMOR[n] || HUMOR.normal; return { boca: 0, ondula: 0, ...h }; }, A = H(i > 0 ? humores[i - 1][1] : E.humor), Z = i < 0 ? A : H(humores[i][1]), k = i < 0 ? 1 : suave(humores[i][0] - .1, humores[i][0] + .16, t), h = {};
    for (const n in Z) h[n] = mistura(A[n], Z[n], k);
    const susto = humores.reduce((s, x) => s + (x[1] === 'espanto' ? tranco(t, x[0] - .05) : 0), 0), pisca = piscadas.reduce((v, x) => { const u = (t - x) / .22; return u > 0 && u < 1 ? Math.min(v, Math.abs(u - .4) / .6) : v; }, 1);
    let x = E.x, anda = 0, inercia = 0; for (const v of vai) { const d = Math.max(.7, Math.abs(v.vai - x) * .45), u = suave(v.t, v.t + d, t), on = suave(v.t, v.t + .15, t) * (1 - suave(v.t + d - .15, v.t + d, t)); inercia += on * Math.sign(v.vai - x) * .2; x = mistura(x, v.vai, u); anda = Math.max(anda, on); }
    const p = { t, x, y: 0, s: E.escala, vira: E.vira || 0, rot: h.rot + .012 * Math.sin(Math.PI * t), inercia, sx: (1 - .008 * Math.sin(TAU * t)) * (1 - .025 * f - .08 * susto), sy: (1 + .012 * Math.sin(TAU * t)) * (1 + .045 * f + .12 * susto), fala: f, boca: h.boca, curva: h.curva, ondula: h.ondula > .5, feliz: h.feliz, abre: h.abre * pisca, baixo: h.baixo, inclina: h.inclina, pupila: h.pupila, bracoE: h.bE + .1 * f * Math.sin(TAU * 1.5 * t), bracoD: h.bD + .14 * f * Math.sin(TAU * 2 * t + 1), olharX: 0, olharY: 0, anda, passo: TAU * 2 * t, encolhe: 0, tomba: 0 };
    p.y += Math.max(0, susto) * .25 + .05 * anda * Math.abs(Math.sin(TAU * 2 * t)); p.rot -= inercia * .4; p.vira += inercia * 2;
    // quem escuta olha para quem fala; quem fala olha para a plateia, com espiadas no outro
    const n = atual(t), F = M.falas[n]; if (F && t < F.t + F.d + .5) { const alvo = F.quem !== q ? F.quem : F.humor !== 'intimo' && quem.length > 1 && Math.sin(t * 1.7) > .2 ? quem.find(r => r !== q) : null; if (alvo) { const d = Math.sign(M.elenco[alvo].x - x); p.olharX = d * .75 * suave(F.t - .12, F.t + .12, t); p.vira += d * .16; } }
    const ent = E.entrada; if (ent && ent !== 'nada') { const t0 = E.entra || 0, u = t < t0 ? 0 : ent === 'cima' || ent === 'baixo' ? mola(t, t0, .6) : suave(t0, t0 + .9, t), [dx, dy] = LADO[ent]; p.x += dx * (1 - u); p.y += dy * (1 - Math.min(u, ent === 'cima' ? 1 : 2)); if (dx) { const w = 1 - suave(t0 + .7, t0 + .9, t); p.anda = Math.max(p.anda, w); p.vira += -Math.sign(dx) * .5 * w; } if (ent === 'cima') { const b = tranco(t, t0 + .3, .2); p.sy *= 1 - b; p.sx *= 1 + b; } }
    if (E.sai && t > E.sai.t) { const [dx, dy] = LADO[E.sai.para || 'direita'], u = suave(E.sai.t, E.sai.t + 1, t); p.x += dx * u; p.y += dy * u; p.anda = 1; }
    for (const a of acoes) if (t >= a.t && t <= a.t + a.d) ACAO[a.nome](p, t - a.t, a.d, a.laco ? 1 : suave(0, .2, t - a.t) * (1 - suave(a.d - .2, a.d, t - a.t)));
    return M.extra?.pose?.(t, q, p) || p;
  }
  return { pose, fala, atual, quem };
}
// câmera comum: altura visível, centro x e y, em unidades da cena
export function criaCamera(M, at, dados) {
  const asp = M.largura / M.altura, E = Object.values(M.elenco), esq = Math.min(...Object.entries(M.elenco).map(([q, e]) => e.x - dados[q].meia * e.escala)), dir = Math.max(...Object.entries(M.elenco).map(([q, e]) => e.x + dados[q].meia * e.escala)), alt = Math.max(...Object.entries(M.elenco).map(([q, e]) => dados[q].altura * e.escala));
  const pe = asp < .7 ? .30 : asp < 1.2 ? .22 : .16, enq = (larg, h, x, f) => { const H = Math.max(larg / asp, h * (asp < 1.2 ? 1.75 : 1.5)); return [H, x, H * (.5 - (f ?? pe))]; };
  const aberto = enq((dir - esq) * 1.1, alt, (esq + dir) / 2), P = { aberto: () => aberto, titulo: () => [aberto[0] * 1.12, aberto[1], aberto[2] * 1.12] };
  P.perto = q => { const e = M.elenco[q], d = dados[q], a = enq(d.meia * 2 * e.escala * 1.12, d.altura * e.escala, 0); return [mistura(aberto[0], a[0], .6), mistura(aberto[1], e.x, .5), mistura(aberto[2], a[2], .6)]; };
  P.intimo = q => { const e = M.elenco[q], d = dados[q], h = d.altura * e.escala; return [Math.max(h * 1.15, d.meia * 1.7 * e.escala / asp), e.x, h * .6]; };
  const de = f => Array.isArray(f.camera) ? f.camera : f.camera ? P[f.camera](f.quem) : f.titulo ? P.titulo() : f.humor === 'intimo' ? P.intimo(f.quem) : P.perto(f.quem);
  return t => {
    const x = M.extra?.camera?.(t); if (x) return x; let a = aberto;
    for (const f of M.falas) { if (t < f.t - .4) break; if (f.fecho) break; const b = de(f), k = suave(f.t - .4, f.t + .1, t); a = a.map((v, j) => mistura(v, b[j], k)); }
    if (M.tFecho != null && t > M.tFecho) return P.titulo(); return a;
  };
}
