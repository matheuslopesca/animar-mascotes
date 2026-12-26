// Desenho pronto em 3D: cada peça vira um recorte de papel grosso, empilhado em profundidade, com as mesmas juntas do 2D.
import { T } from './mascote3d.js';
import { TAU } from './nucleo.js';
import { giroPapel, carregaPecas, levaRosto, rostoImagem } from './recortado2d.js';

export async function criaRecortado3d(f, base) {
  const img = await carregaPecas(f, base), [W, H] = f.tamanho, u = (f.alturaCena || 2.9) / (f.pe[1] - (f.topoY || 0)), raiz = new T.Group(), giro = new T.Group(), leva = levaRosto(f), G = {}, malhas = [], esp = f.espessura ?? .16; raiz.add(giro);
  const X = x => (x - f.pe[0]) * u, Y = y => (f.pe[1] - y) * u, borda = new T.Color(f.borda || '#2b1d3a'); let rosto;
  const monta = q => {
    if (G[q.n]) return G[q.n]; const [px, py] = q.pivo || f.pe, pai = f.pecas.find(p => p.n === q.pai), gp = pai ? monta(pai).g : giro, [ax, ay] = pai ? pai.pivo || f.pe : f.pe, g = new T.Group(); g.position.set((px - ax) * u, (ay - py) * u, ((q.z || 0) - (pai?.z || 0)) * .07); gp.add(g);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img[q.n], 0, 0, W, H); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (q.n === leva) rosto = { c, t, i: img[q.n] };
    const n = 9; for (let i = 0; i < n; i++) { // camadas do miolo escuras, frente e verso desenhados
      const cara = i === n - 1 || i === 0, m = cara ? new T.MeshStandardMaterial({ map: t, alphaTest: .5, roughness: .7, side: T.DoubleSide }) : new T.MeshBasicMaterial({ map: t, alphaTest: .5, side: T.DoubleSide }); if (!cara) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', `#include <alphatest_fragment>\ndiffuseColor.rgb=vec3(${borda.r.toFixed(4)},${borda.g.toFixed(4)},${borda.b.toFixed(4)});`); }; m.customProgramCacheKey = () => 'miolo' + borda.getHexString(); }
      const geo = new T.PlaneGeometry(W * u, H * u, 1, 24); geo.translate((W / 2 - px) * u, (py - H / 2) * u, 0); const x = new T.Mesh(geo, m); x.position.z = (i / (n - 1) - .5) * esp; x.castShadow = cara; x.receiveShadow = cara; g.add(x); malhas.push({ geo, px, py, orig: Float32Array.from(geo.attributes.position.array) });
    }
    return G[q.n] = { g, q };
  };
  f.pecas.forEach(monta); const alt = f.pe[1] * u;
  function pose(o) {
    raiz.position.set(o.x, o.y, o.z || 0); raiz.scale.set(o.s * o.sx, o.s * o.sy, o.s); raiz.rotation.z = o.rot; giro.rotation.y = o.vira * .8 + o.olharX * .2;
    for (const n in G) G[n].g.rotation.z = giroPapel(G[n].q, o);
    const d = (.02 * Math.sin(Math.PI * o.t) + .035 * o.fala * Math.sin(TAU * 2 * o.t) - (o.inercia || 0) * .35) * alt * (f.dobra ?? 1); for (const m of malhas) { const p = m.geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.max(0, m.orig[i * 3 + 1] + Y(m.py)) / alt; p.setX(i, m.orig[i * 3] + d * k * k); } p.needsUpdate = true; }
    if (rosto && (f.boca || f.olhos)) { const c = rosto.c.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(rosto.i, 0, 0, W, H); rostoImagem(c, f, o); rosto.t.needsUpdate = true; }
  }
  return { raiz, pose, altura: f.alturaCena || 2.9, meia: Math.max(f.pe[0], W - f.pe[0]) * u };
}
