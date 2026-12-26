// Da ficha do mascote às formas. Unidades: o corpo tem raio perto de 1, centro em (0, 0) e y para cima.
// O 2D e o 3D leem as mesmas formas, por isso o mascote é o mesmo nos dois.
import { TAU, limita, mistura, suaviza, tom, claridade } from './nucleo.js';

export const N = 128; // pontos do contorno do corpo, em ângulos iguais
const S = Math.sin, K = Math.cos, pot = (v, p) => Math.sign(v) * Math.abs(v) ** p;

// cada forma devolve um ponto do contorno para o ângulo a
const FORMAS = {
  bola: a => [K(a), S(a)],
  ovo: a => [K(a) * (.92 - .14 * S(a)), 1.1 * S(a)],
  pera: a => [K(a) * (.88 - .25 * S(a)), 1.14 * S(a)],
  gota: a => [K(a) * (S(a) > 0 ? 1 - .6 * S(a) ** 2 : 1), .92 * S(a) + (S(a) > 0 ? .55 * S(a) ** 3 : 0)],
  quadrado: a => [.95 * pot(K(a), .5), .95 * pot(S(a), .5)],
  feijao: a => [K(a) * .86 + .13 * S(a) ** 2, 1.16 * S(a)],
  estrela: a => { const r = 1 + .23 * K(5 * (a - Math.PI / 2)); return [r * K(a), r * S(a)]; },
  nuvem: a => { const r = 1.02 + .1 * Math.abs(S(3.5 * (a + Math.PI / 2))) * (S(a) > -.6 ? 1 : .4); return [1.16 * r * K(a), .84 * r * S(a)]; },
};
const LISTAS = {
  sino: [[0, 1.12], [.5, 1], [.8, .55], [.88, 0], [.95, -.55], [1, -.9], [.7, -1], [0, -1.03], [-.7, -1], [-1, -.9], [-.95, -.55], [-.88, 0], [-.8, .55], [-.5, 1]],
  coracao: [[0, .62], [.28, .92], [.68, .98], [1, .68], [1.02, .2], [.72, -.3], [.34, -.72], [0, -1.02], [-.34, -.72], [-.72, -.3], [-1.02, .2], [-1, .68], [-.68, .98], [-.28, .92]],
  pao: [[0, 1], [.55, 1.02], [.95, .88], [1.04, .52], [.84, .22], [.84, -.5], [.8, -.9], [.4, -.97], [0, -.97], [-.4, -.97], [-.8, -.9], [-.84, -.5], [-.84, .22], [-1.04, .52], [-.95, .88], [-.55, 1.02]],
};

// contorno em ângulos iguais: guarda só o raio de cada direção
export function criaCorpo(q = {}) {
  const crus = q.pontos ? suaviza(q.pontos, 14) : LISTAS[q.forma] ? suaviza(LISTAS[q.forma], 14)
    : Array.from({ length: 720 }, (_, i) => (FORMAS[q.forma] || FORMAS.bola)(i / 720 * TAU));
  const lx = q.largura || 1, ly = q.altura || 1, fundo = (q.fundura || .72) * Math.min(lx, 1.15), r = new Float32Array(N);
  const p = crus.map(([x, y]) => [x * lx, y * ly]);
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, dx = K(a), dy = S(a);
    for (let j = 0; j < p.length; j++) {
      const [x1, y1] = p[j], [x2, y2] = p[(j + 1) % p.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-9) continue;
      const u = (x1 * ey - y1 * ex) / den, v = (x1 * dy - y1 * dx) / den;
      if (u > 0 && v >= -1e-6 && v <= 1 + 1e-6) r[i] = Math.max(r[i], u);
    }
    if (!r[i]) r[i] = i ? r[i - 1] : 1;
  }
  const raio = a => { const f = ((a / TAU % 1) + 1) % 1 * N, i = Math.floor(f) % N; return mistura(r[i], r[(i + 1) % N], f - Math.floor(f)); };
  const pts = Array.from({ length: N }, (_, i) => [r[i] * K(i / N * TAU), r[i] * S(i / N * TAU)]);
  return {
    raio, pts, fundo,
    topo: Math.max(...pts.map(q => q[1])), base: Math.min(...pts.map(q => q[1])), lado: Math.max(...pts.map(q => q[0])),
    // altura do contorno na coluna x (em cima ou embaixo)
    alto: x => Math.max(...pts.filter(q => Math.abs(q[0] - x) < .09).map(q => q[1]), -9),
    baixo: x => Math.min(...pts.filter(q => Math.abs(q[0] - x) < .09).map(q => q[1]), 9),
    largo: y => Math.max(...pts.filter(q => Math.abs(q[1] - y) < .09).map(q => q[0]), 0),
    // z da frente do corpo no ponto (x, y)
    frente: (x, y) => fundo * perfil(Math.hypot(x, y) / raio(Math.atan2(y, x))),
  };
}
export const perfil = u => Math.sqrt(Math.max(0, 1 - limita(u) ** 2.5));

export function cores(f) {
  const c = { corpo: '#ffb703', traco: '#2b1d3a', detalhe: '#fb5607', ...f.cores };
  return {
    claro: tom(c.corpo, '#ffffff', .55), escuro: tom(c.corpo, c.traco, .28), barriga: tom(c.corpo, '#ffffff', .6),
    bochecha: tom(c.corpo, '#ff4d6d', .55), olho: '#ffffff', iris: c.detalhe, pupila: tom(c.traco, '#000000', .3),
    boca: tom('#7a1230', c.traco, .35), lingua: '#ff7b8a', membro: c.corpo, pe: c.detalhe, ...c,
  };
}
export const cor = (C, k) => C[k] || (k?.startsWith('#') ? k : C.detalhe);

// Catálogo de peças: cada uma é um desenho fechado (pts), com o ponto onde se prende (em), a profundidade (z) e o balanço.
const elipse = (rx, ry, x = 0, y = 0, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * K(i / n * TAU), y + ry * S(i / n * TAU)]);
const vira = p => p.map(([x, y]) => [-x, y]);
function par(B, x, o, dentro) { // duas peças espelhadas no alto do corpo
  const r = [];
  for (const s of [1, -1]) {
    const em = [s * x, B.alto(x) - (o.afunda ?? .12)], g = -(o.giro || 0) * s, base = { em, giro: g, z: o.z ?? -.06, balanca: o.balanca ?? .06, fase: s };
    r.push({ ...base, pts: s > 0 ? o.pts : vira(o.pts), cor: o.cor || 'corpo', gordo: o.gordo });
    if (dentro) r.push({ ...base, pts: s > 0 ? dentro.pts : vira(dentro.pts), cor: dentro.cor || 'claro', z: base.z + .07, gordo: .1, semTraco: true });
  }
  return r;
}
const TOPO = {
  'orelhas-gato': B => par(B, .56 * B.lado, { giro: .3, pts: suaviza([[-.3, -.05], [-.2, .3], [0, .62], [.2, .3], [.3, -.05], [0, -.12]], 5) }, { pts: suaviza([[-.15, .08], [-.1, .28], [0, .46], [.1, .28], [.15, .08], [0, .04]], 5), cor: 'bochecha' }),
  'orelhas-urso': B => par(B, .66 * B.lado, { giro: .3, balanca: .03, pts: elipse(.31, .31, 0, .17) }, { pts: elipse(.17, .17, 0, .19) }),
  'orelhas-coelho': B => par(B, .32 * B.lado, { giro: .16, balanca: .12, pts: elipse(.2, .62, 0, .5) }, { pts: elipse(.1, .45, 0, .52), cor: 'bochecha' }),
  'orelhas-caidas': B => par(B, .7 * B.lado, { giro: 2.35, z: .16, balanca: .1, cor: 'escuro', pts: elipse(.24, .5, 0, .36) }),
  chifres: B => par(B, .46 * B.lado, { giro: .25, balanca: 0, cor: 'detalhe', pts: suaviza([[-.16, -.05], [-.1, .22], [.1, .46], [.16, .2], [.16, -.05]], 6) }),
  antenas: B => par(B, .3 * B.lado, { giro: .3, balanca: .16, cor: 'traco', gordo: .05, pts: [[-.035, 0], [-.03, .55], [.03, .55], [.035, 0]] }).concat(par(B, .3 * B.lado, { giro: .3, balanca: .16, cor: 'detalhe', gordo: .14, z: -.02, pts: elipse(.14, .14, 0, .64) })),
  broto: B => [{ em: [0, B.alto(0) - .06], z: 0, balanca: .1, cor: 'detalhe', gordo: .05, pts: [[-.045, 0], [-.03, .3], [.03, .3], [.045, 0]] },
    ...[1, -1].map(s => ({ em: [0, B.alto(0) + .2], giro: -s * .95, z: .02, balanca: .14, fase: s, cor: 'detalhe', gordo: .08, pts: suaviza([[0, 0], [.17, .2], [.12, .46], [0, .6], [-.12, .46], [-.17, .2]], 5) }))],
  chama: B => [{ em: [0, B.alto(0) - .2], z: -.08, balanca: .14, cor: 'detalhe', pts: suaviza([[-.5, 0], [-.48, .4], [-.24, .3], [-.05, .85], [.18, .45], [.38, .6], [.5, .05], [0, -.15]], 6) }],
  topete: B => [{ em: [0, B.alto(0) - .1], z: .1, balanca: .08, cor: 'detalhe', pts: suaviza([[-.36, 0], [-.4, .24], [-.1, .4], [.3, .52], [.5, .34], [.26, .3], [.36, .04], [0, -.12]], 6) }],
  crista: B => [{ em: [0, B.alto(0) - .16], z: -.02, balanca: .08, cor: 'detalhe', gordo: .12, pts: suaviza([[-.36, 0], [-.42, .32], [-.22, .3], [-.06, .54], [.1, .32], [.34, .42], [.36, 0], [0, -.1]], 6) }],
  coroa: B => [{ em: [0, B.alto(0) - .08], z: .06, balanca: .02, cor: 'detalhe', gordo: .2, pts: [[-.42, 0], [-.5, .46], [-.24, .24], [0, .56], [.24, .24], [.5, .46], [.42, 0]] }],
  gorro: B => [{ em: [0, B.alto(0) - .26], z: .04, balanca: 0, cor: 'detalhe', gordo: .56, pts: suaviza([[-.72, 0], [-.6, .42], [-.25, .68], [.25, .68], [.6, .42], [.72, 0], [0, -.04]], 6) },
    { em: [0, B.alto(0) - .26], z: .12, balanca: 0, cor: 'claro', gordo: .62, pts: suaviza([[-.8, -.1], [-.8, .1], [0, .16], [.8, .1], [.8, -.1], [0, -.05]], 6) },
    { em: [0, B.alto(0) + .42], z: .06, balanca: .1, cor: 'claro', gordo: .2, pts: elipse(.2, .2, 0, .08) }],
  raios: B => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, r = B.raio(a) - .06; return { em: [r * K(a), r * S(a)], giro: a - TAU / 4, z: -.1, balanca: .1, fase: i, cor: 'detalhe', gordo: .12, pts: [[-.17, 0], [-.1, .28], [0, .5], [.1, .28], [.17, 0]] }; }),
  petalas: B => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU + .3, r = B.raio(a) - .16; return { em: [r * K(a), r * S(a)], giro: a - TAU / 4, z: -.12, balanca: .05, fase: i, cor: 'detalhe', gordo: .12, pts: elipse(.31, .4, 0, .3) }; }),
};
const ACESSORIO = {
  laco: B => { const y = B.base + .4, z = B.frente(0, y); return [...[1, -1].map(s => ({ em: [0, y], z, balanca: .05, fase: s, cor: 'detalhe', gordo: .1, pts: suaviza([[s * .05, .05], [s * .31, .17], [s * .36, 0], [s * .31, -.17], [s * .05, -.05]], 6) })), { em: [0, y], z: z + .06, balanca: 0, cor: 'detalhe', gordo: .1, pts: elipse(.08, .09) }]; },
  gravata: B => { const y = B.base + .5, z = B.frente(0, y - .2) + .02; return [{ em: [0, y], z, balanca: .06, cor: 'detalhe', gordo: .05, pts: [[-.05, -.05], [-.13, -.36], [0, -.48], [.13, -.36], [.05, -.05]] }, { em: [0, y], z: z + .03, balanca: 0, cor: 'detalhe', gordo: .07, pts: [[-.11, .07], [.11, .07], [.07, -.08], [-.07, -.08]] }]; },
  'laco-cabeca': B => { const x = .42 * B.lado, y = B.alto(x) - .02; return [...[1, -1].map(s => ({ em: [x, y], giro: -.4, z: .3, balanca: .08, fase: s, cor: 'detalhe', gordo: .1, pts: suaviza([[s * .04, .06], [s * .36, .24], [s * .42, 0], [s * .36, -.24], [s * .04, -.06]], 6) })), { em: [x, y], z: .36, balanca: 0, cor: 'detalhe', gordo: .1, pts: elipse(.1, .11) }]; },
  capa: B => [{ em: [0, .35], z: -.62, balanca: .07, cor: 'detalhe', gordo: .05, pts: suaviza([[-.6, .1], [-1.25, B.base - .5], [-.5, B.base - .35], [0, B.base - .55], [.5, B.base - .35], [1.25, B.base - .5], [.6, .1], [0, .2]], 6) }],
};
const RABO = {
  gato: () => [[0, 0], [.35, -.12], [.72, .1], [.74, .6], [.6, .95], [.46, .92], [.54, .58], [.5, .24], [.3, .1], [0, .16]],
  raposa: () => [[0, 0], [.4, -.16], [.85, .1], [.98, .6], [.8, 1.05], [.5, .7], [.3, .35], [0, .2]],
  bolinha: () => elipse(.2, .2, .1, .1, 12),
  dino: () => [[0, .3], [.45, .05], [1.05, -.02], [.55, -.3], [0, -.3]],
};

export function pecas(f, B) {
  const l = [];
  for (const n of [].concat(f.topo || [])) { if (!TOPO[n]) throw Error(`topo desconhecido: ${n}. Use ${Object.keys(TOPO)}`); l.push(...TOPO[n](B)); }
  for (const n of [].concat(f.acessorios || [])) { if (n === 'oculos') continue; if (!ACESSORIO[n]) throw Error(`acessório desconhecido: ${n}. Use oculos,${Object.keys(ACESSORIO)}`); l.push(...ACESSORIO[n](B)); }
  if (f.rabo) { const y = B.base + .42; l.push({ em: [B.largo(y) - .14, y], z: -.3, balanca: .16, cor: 'corpo', gordo: .16, pts: suaviza(RABO[f.rabo](), 6) }); }
  for (const p of f.pecas || []) { // peças próprias, descritas na ficha
    const pts = p.reto ? p.pontos : suaviza(p.pontos, 6), em = p.em || [0, 0], z = p.z ?? (p.naFrente ? B.frente(...em) : 0);
    const q = { em, z, giro: p.giro || 0, balanca: p.balanca ?? .04, fase: 0, cor: p.cor || 'detalhe', gordo: p.gordo, semTraco: p.semTraco, pts };
    l.push(q); if (p.espelha) l.push({ ...q, em: [-em[0], em[1]], giro: -q.giro, fase: 1, pts: vira(pts) });
  }
  return l;
}
// giro de uma peça no instante t (período de 2 s, para os laços fecharem)
export const giroPeca = (p, o) => (p.giro || 0) + p.balanca * (S(Math.PI * o.t + (p.fase || 0) * 1.3) + .8 * o.fala * S(TAU * 3 * o.t + (p.fase || 0))) - (o.rot + (o.inercia || 0)) * p.balanca * 3;

// Braço: linha central do ombro à mão. b: 0 solto, 1 erguido, -.5 colado ao corpo
export function braco(f, B, s, o) {
  const b = s > 0 ? o.bracoD : o.bracoE, q = f.bracos || {}, y0 = q.altura ?? -.12, L = q.tamanho ?? .72, x0 = B.largo(y0) - .1;
  const a = -1.02 + b * 1.95 + .05 * S(Math.PI * o.t + s), mx = x0 + L * K(a), my = y0 + L * S(a), d = .24 * L * (b > .5 ? -1 : 1);
  const cx = (x0 + mx) / 2 + S(a) * d, cy = (y0 + my) / 2 - K(a) * d, r = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12, u = 1 - t; r.push([s * (u * u * x0 + 2 * u * t * cx + t * t * mx), u * u * y0 + 2 * u * t * cy + t * t * my]); }
  return { pts: r, grosso: q.grosso ?? .13, mao: q.mao ?? .19, giro: a };
}
// Perna: quadril, joelho e pé. o.passo é a fase da caminhada
export function perna(f, B, s, o) {
  const q = f.pernas || {}, soPe = q.tipo === 'pes', x = (q.distancia ?? .38) * B.lado, y0 = B.baixo(x) + .14, L = soPe ? .1 : q.tamanho ?? .42, w = o.anda || 0, fase = o.passo + (s > 0 ? 0 : Math.PI);
  const px = s * x + w * .3 * S(fase), py = y0 - L - .08 + w * .2 * Math.max(0, K(fase)) + (o.encolhe || 0) * (soPe ? .06 : .22);
  return { pts: [[s * x, y0], [s * x * .98 + (px - s * x) * .4 + s * (o.encolhe || 0) * .14, (y0 + py) / 2], [px, py]], grosso: q.grosso ?? .14, pe: q.pe ?? .23 };
}
// distância do centro do corpo até o chão
export function chao(f, B) {
  if (!f.pernas || f.pernas.tipo === 'nenhuma') return -B.base;
  const p = perna(f, B, 1, { passo: 0 }); return -(p.pts[2][1] - p.pe * .62);
}
// medidas para a câmera: altura com o que vai na cabeça e meia largura com os braços abertos
export function medidas(f, B, P) {
  const alto = Math.max(B.topo, ...P.map(p => p.em[1] + Math.max(...p.pts.map(([x, y]) => x * S(p.giro || 0) + y * K(p.giro || 0))))), b = f.bracos || {};
  return { altura: chao(f, B) + alto, meia: B.lado + (b.tipo === 'nenhum' ? .1 : (b.tamanho ?? .72) + .08) };
}
export const asa = suaviza([[0, .16], [.4, .2], [.78, 0], [.7, -.2], [.42, -.26], [0, -.2]], 6);

export function olhos(f) {
  const q = { quantos: 2, tamanho: .25, distancia: .36, altura: .16, tipo: 'redondo', ...f.olhos };
  const xs = q.quantos === 1 ? [0] : q.quantos === 3 ? [-q.distancia * 1.25, 0, q.distancia * 1.25] : [-q.distancia, q.distancia];
  return { ...q, lista: xs.map((x, i) => ({ x, y: q.altura + (q.quantos === 3 && i === 1 ? .16 : 0), s: Math.sign(x) })) };
}
export const contraste = C => claridade(C.corpo) < .32 ? tom(C.corpo, '#ffffff', .75) : C.traco;
