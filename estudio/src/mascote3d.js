// O mesmo mascote em 3D: corpo e peças inflados a partir do contorno, olhos com pálpebras que giram, braços e pernas que dobram.
import * as T from './three/three.module.js';
import { TAU, mistura, limita, tom, suaviza } from './nucleo.js';
import * as F from './formas.js';
import * as R from './rosto.js';
export { T };

export const vinil = (cor, o = {}) => new T.MeshStandardMaterial({ color: cor, roughness: .5, metalness: 0, ...o });
export const malha = (g, m, s = 1) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = !!s; return x; };
// contorno escuro: a mesma malha, um pouco maior e virada do avesso
export const traco = (g, cor) => { const m = new T.MeshBasicMaterial({ color: cor, side: T.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position+normal*${g.toFixed(4)};`); }; m.customProgramCacheKey = () => 't' + g.toFixed(4); return m; };

// superfície inflada: de uma lista de pontos em volta de um centro para um volume macio
export function inflado(pts, fundo, lados = 'os dois', centro = [0, 0]) {
  const n = pts.length, K = 18, pos = [], uv = [], idx = [], faz = s => {
    const o = pos.length / 3; pos.push(centro[0], centro[1], s * fundo);
    for (let k = 1; k <= K; k++) { const u = Math.sin(k / K * Math.PI / 2), z = s * fundo * F.perfil(u); for (const [x, y] of pts) pos.push(centro[0] + (x - centro[0]) * u, centro[1] + (y - centro[1]) * u, z); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(...(s > 0 ? [o, o + 1 + i, o + 1 + j] : [o, o + 1 + j, o + 1 + i])); for (let k = 0; k < K - 1; k++) { const a = o + 1 + k * n + i, b = o + 1 + k * n + j, c = a + n, d = b + n; idx.push(...(s > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); } }
  };
  if (lados !== 'trás') faz(1); if (lados !== 'frente') faz(-1);
  for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / 4 + .5, pos[i + 1] / 4 + .5);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // na emenda entre a frente e as costas a normal aponta para fora, sem costura
  const N = g.attributes.normal, metade = 1 + K * n; for (let s = 0; s * metade < N.count; s++) for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], dx = b[1] - a[1], dy = a[0] - b[0], d = Math.hypot(dx, dy) || 1; N.setXYZ(s * metade + 1 + (K - 1) * n + i, dx / d, dy / d, 0); }
  return g;
}
const area = p => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) / 2;
function volume(pts, gordo = .16) { // infla quando o desenho permite; senão, recorta com borda arredondada
  if (area(pts) < 0) pts = [...pts].reverse(); const A = area(pts), c = pts.reduce((s, [x, y], i) => { const [a, b] = pts[(i + 1) % pts.length], k = (x * b - a * y) / (6 * A); return [s[0] + (x + a) * k, s[1] + (y + b) * k]; }, [0, 0]);
  const ve = pts.every(([x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return (x - c[0]) * (b - c[1]) - (a - c[0]) * (y - c[1]) > -1e-4; });
  if (ve) return inflado(pts, gordo, 'os dois', c);
  const s = new T.Shape(pts.map(p => new T.Vector2(...p))), b = Math.min(gordo * .4, .06), faz = e => { const g = new T.ExtrudeGeometry(s, { depth: gordo, bevelEnabled: true, bevelSize: b * .6 + e, bevelThickness: b + e, bevelSegments: 4, steps: 1 }); g.translate(0, 0, -gordo / 2); return g; }, g = faz(0); g.userData.casca = faz; return g;
}
const Q = 14; // lados do tubo
function criaTubo(n) { const g = new T.BufferGeometry(), i = []; for (let k = 0; k < n - 1; k++) for (let j = 0; j < Q; j++) { const a = k * Q + j, b = k * Q + (j + 1) % Q; i.push(a, b, a + Q, b, b + Q, a + Q); } g.setIndex(i); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * Q * 3), 3)); return g; }
function moldaTubo(g, p, r) {
  const v = g.attributes.position.array, n = p.length; for (let k = 0; k < n; k++) { const a = p[Math.max(0, k - 1)], b = p[Math.min(n - 1, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; for (let j = 0; j < Q; j++) { const u = j / Q * TAU, o = (k * Q + j) * 3; v[o] = p[k][0] + nx * Math.cos(u) * r; v[o + 1] = p[k][1] + ny * Math.cos(u) * r; v[o + 2] = (p[k][2] || 0) + Math.sin(u) * r; } }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
}
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; };

export function criaMascote3d(f) {
  const B = F.criaCorpo(f.corpo), C = F.cores(f), sola = F.chao(f, B), TR = f.traco ?? .045, raiz = new T.Group(), giro = new T.Group(), corpo = new T.Group(); raiz.add(giro); giro.add(corpo);
  const comTraco = (pai, g, m, e = TR) => { pai.add(malha(g, m)); if (TR > 0 && e > 0) pai.add(g.userData.casca ? malha(g.userData.casca(e), new T.MeshBasicMaterial({ color: C.traco, side: T.BackSide }), 0) : malha(g, traco(e, C.traco), 0)); };
  // corpo: a frente leva o rosto; as costas, só a pele
  const L = 1536, tf = tela(L, L), tc = tela(512, 512), prepara = (q, l) => q.g.setTransform(l / 4, 0, 0, -l / 4, l / 2, l / 2);
  prepara(tc, 512); R.pele(tc.g, f, B, C, false); tc.t.needsUpdate = true;
  const base = document.createElement('canvas'); base.width = base.height = L; const gb = base.getContext('2d'); gb.setTransform(L / 4, 0, 0, -L / 4, L / 2, L / 2); R.pele(gb, f, B, C, true);
  corpo.add(malha(inflado(B.pts, B.fundo, 'frente'), vinil('#ffffff', { map: tf.t })), malha(inflado(B.pts, B.fundo, 'trás'), vinil('#ffffff', { map: tc.t })));
  if (TR > 0) corpo.add(malha(inflado(B.pts, B.fundo), traco(TR, C.traco), 0));
  // peças
  const P = F.pecas(f, B).map(p => { const g = new T.Group(); g.position.set(...p.em, p.z); comTraco(g, volume(p.pts, p.gordo), vinil(F.cor(C, p.cor)), p.semTraco ? 0 : TR); corpo.add(g); return { p, g }; });
  // olhos
  const O = F.olhos(f), r = O.tamanho, olhos = O.lista.map(q => {
    const g = new T.Group(), z = B.frente(q.x, q.y); g.position.set(q.x, q.y, z - (O.tipo === 'ponto' ? .02 : r * .22)); g.rotation.y = q.x * .45; corpo.add(g);
    if (O.tipo === 'ponto') { const m = new T.Group(); m.add(malha(new T.SphereGeometry(1, 32, 24), vinil(F.contraste(C), { roughness: .2 }), 0)); m.children[0].scale.set(r * .72, r * 1.15, r * .32); const b = (x, y, k) => { const h = malha(new T.SphereGeometry(k, 16, 12), new T.MeshBasicMaterial({ color: '#fff' }), 0); h.position.set(x, y, r * .27); h.scale.z = .4; m.add(h); }; b(r * .22, r * .45, r * .2); b(-r * .2, -r * .34, r * .1); g.add(m); const arco = criaTubo(13), am = malha(arco, vinil(F.contraste(C)), 0); g.add(am); return { q, g, m, arco, am }; }
    const e = new T.Group(); e.scale.set(1, 1.08, .62); g.add(e); comTraco(e, new T.SphereGeometry(r, 40, 28), vinil(C.olho, { roughness: .25 }), .03);
    const gi = new T.Group(), A = .72, gc = new T.SphereGeometry(r * 1.015, 40, 18, 0, TAU, 0, A); gc.rotateX(Math.PI / 2); { const u = gc.attributes.uv, p = gc.attributes.position, m = r * 1.015 * Math.sin(A); for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / m / 2 + .5, p.getY(i) / m / 2 + .5); }
    const ti = tela(256, 256); gi.add(malha(gc, vinil('#ffffff', { map: ti.t, roughness: .2 }), 0)); e.add(gi);
    const palp = [1, -1].map(s => { const pg = new T.Group(), pi = new T.Group(), gl = new T.SphereGeometry(r * 1.07, 36, 16, 0, TAU, 0, Math.PI / 2), an = new T.TorusGeometry(r * 1.07, .02, 8, 48); an.rotateX(Math.PI / 2); pi.add(malha(gl, vinil(C.escuro, { side: T.DoubleSide })), malha(an, new T.MeshBasicMaterial({ color: C.traco }), 0)); if (s < 0) pi.scale.y = -1; pg.add(pi); e.add(pg); return pg; });
    const arco = criaTubo(13), am = malha(arco, vinil(C.traco), 0); g.add(am); let ult = -1;
    const iris = p => { p = Math.round(p * 40) / 40; if (p === ult) return; ult = p; const c = ti.g; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = C.traco; c.fillRect(0, 0, 256, 256); c.translate(128, 128); const d = (x, y, k, z) => { c.beginPath(); c.arc(x, y, k, 0, TAU); c.fillStyle = z; c.fill(); }; d(0, 0, 118, C.iris); c.globalAlpha = .35; d(0, 26, 92, tom(C.iris, C.traco, .45)); c.globalAlpha = 1; d(0, 0, Math.min(108, 72 * p), C.pupila); d(38, -46, 30, '#fff'); d(-36, 42, 14, '#fff'); ti.t.needsUpdate = true; };
    return { q, g, e, gi, palp, iris, arco, am };
  });
  if (O.cilios && O.tipo !== 'ponto') for (const o of olhos) for (const a of [.35, .75, 1.15]) { const s = o.q.s || 1, g = criaTubo(2); moldaTubo(g, [[s * Math.cos(a) * r, Math.sin(a) * r * 1.08, .04], [s * Math.cos(a) * r * 1.34, Math.sin(a) * r * 1.36, .02]], .026); o.e.add(malha(g, vinil(C.traco), 0)); }
  if ([].concat(f.acessorios || []).includes('oculos')) { for (const q of O.lista) { const m = malha(new T.TorusGeometry(r * 1.45, .04, 12, 48), vinil(C.traco)); m.position.set(q.x, q.y, B.frente(q.x, q.y) + r * .5); m.rotation.y = q.x * .3; corpo.add(m); } if (O.lista.length > 1) { const g = criaTubo(9), w = O.distancia - r * 1.45; moldaTubo(g, Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [u * w, O.altura + .06 * (1 - u * u), B.fundo + r * .5]; }), .035); corpo.add(malha(g, vinil(C.traco))); } }
  // bico
  const bicos = f.boca?.tipo === 'bico' ? R.bico(f, { fala: 0 }).map((b, i) => { const g = new T.Group(); comTraco(g, volume(suaviza(b.pts, 5), i ? .3 : .22), vinil(C.detalhe), .03); corpo.add(g); return g; }) : [];
  // braços e pernas
  const membro = n => { const g = criaTubo(n), G = new T.Group(); comTraco(G, g, vinil(C.membro)); corpo.add(G); return g; }, semB = f.bracos?.tipo === 'nenhum', semP = !f.pernas || f.pernas.tipo === 'nenhuma', ehAsa = f.bracos?.tipo === 'asa';
  const br = semB ? [] : [-1, 1].map(s => { if (ehAsa) { const g = new T.Group(); comTraco(g, volume(s > 0 ? F.asa : F.asa.map(([x, y]) => [-x, y]), .14), vinil(C.escuro)); corpo.add(g); return { s, g }; } const mao = new T.Group(); comTraco(mao, new T.SphereGeometry(f.bracos?.mao ?? .19, 24, 18), vinil(C.membro)); corpo.add(mao); return { s, tubo: membro(13), mao }; });
  const pn = semP ? [] : [-1, 1].map(s => { const pe = new T.Group(); comTraco(pe, new T.SphereGeometry(1, 28, 20).scale((f.pernas.pe ?? .23) * 1.12, (f.pernas.pe ?? .23) * .62, (f.pernas.pe ?? .23) * 1.35), vinil(C.pe)); corpo.add(pe); return { s, tubo: membro(9), pe }; });

  function pose(o) {
    raiz.position.set(o.x, o.y, o.z || 0); raiz.scale.set(o.s * o.sx, o.s * o.sy, o.s * o.sx); raiz.rotation.z = o.rot; giro.rotation.set(-o.olharY * .1 + (o.tomba || 0) * 2, o.vira + o.olharX * .22, 0); corpo.position.y = sola - (o.encolhe || 0) * .22;
    tf.g.setTransform(1, 0, 0, 1, 0, 0); tf.g.drawImage(base, 0, 0); prepara(tf, L); R.boca(tf.g, f, C, o); R.sobrancelhas(tf.g, f, C, o); tf.t.needsUpdate = true;
    for (const { p, g } of P) g.rotation.z = F.giroPeca(p, o);
    for (const q of olhos) {
      const fecha = o.feliz > .5 || o.abre < .1, s = o.feliz > .5 ? 1 : -1; q.am.visible = fecha; if (fecha) moldaTubo(q.arco, Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return [u * r * .85, s * r * (.26 - .48 * u * u), O.tipo === 'ponto' ? .06 : r * .3]; }), .034);
      if (q.m) { q.m.visible = !fecha; q.m.scale.y = limita(o.abre, .1, 1.3); q.m.position.set(o.olharX * .07, o.olharY * .05, 0); continue; }
      q.e.visible = !fecha; q.iris(o.pupila); q.gi.rotation.set(-o.olharY * .42, o.olharX * .5, 0); const k = 1 + .1 * Math.max(0, o.abre - 1); q.e.scale.set(k, 1.08 * k, .62);
      const a = limita(o.abre, 0, 1.2); q.palp[0].rotation.set(-mistura(-.55, 1.12, a / 1.1), 0, -o.inclina * .32 * q.q.s); q.palp[1].rotation.set(mistura(1.25, .42, o.baixo), 0, 0);
    }
    bicos.forEach((g, i) => { const b = R.bico(f, o)[i]; g.position.set(0, b.y, B.frente(0, b.y) + .02); g.rotation.x = i ? -.25 : .2; });
    for (const q of br) { const a = F.braco(f, B, q.s, o); if (q.g) { q.g.position.set(...a.pts[0], .05); q.g.rotation.z = q.s * a.giro; continue; } const z = i => .1 * Math.sin(i / 12 * Math.PI); moldaTubo(q.tubo, a.pts.map((p, i) => [...p, z(i)]), a.grosso); q.mao.position.set(...a.pts.at(-1), 0); }
    for (const q of pn) { const a = F.perna(f, B, q.s, o), [p, j, e] = a.pts, w = (o.anda || 0) * .25 * Math.sin(o.passo + (q.s > 0 ? 0 : Math.PI)); moldaTubo(q.tubo, Array.from({ length: 9 }, (_, i) => { const t = i / 8, u = 1 - t; return [u * u * p[0] + 2 * u * t * j[0] + t * t * e[0], u * u * p[1] + 2 * u * t * j[1] + t * t * e[1], t * w]; }), a.grosso); q.pe.position.set(e[0] + q.s * .03, e[1], .1 + w); }
  }
  return { raiz, pose, ...F.medidas(f, B, F.pecas(f, B)) };
}
