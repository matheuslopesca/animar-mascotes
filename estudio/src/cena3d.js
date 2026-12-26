// Cena 3D: chão, recortes em pé, luz com sombra e mascotes com volume.
import { TAU, tom } from './nucleo.js';
import { T, vinil, malha, criaMascote3d } from './mascote3d.js';
import { criaRecortado3d } from './recortado3d.js';

export async function criaCena3d(M, c, fichas, cen, vazio) {
  const W = M.largura, H = M.altura, R = new T.WebGLRenderer({ antialias: true, alpha: !!vazio, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(30, W / H, .5, 120), X = M.extra || {}; if (!vazio) cena.background = new T.Color(cen.k.fundo); else R.setClearColor(0, 0);
  cena.add(new T.HemisphereLight('#ffffff', tom(cen.k.chao, '#ffffff', .4), 1.9)); const luz = new T.DirectionalLight('#fff4e0', 2.3); luz.position.set(-4.5, 10, 9); luz.target.position.set(0, 1.4, 0); luz.castShadow = !vazio; luz.shadow.mapSize.set(2048, 2048); Object.assign(luz.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: 1, far: 32 }); luz.shadow.bias = -.0012; luz.shadow.normalBias = .035; luz.shadow.radius = 5; cena.add(luz, luz.target);
  const tras = new T.DirectionalLight('#ffffff', 1.1); tras.position.set(6, 5, -4); cena.add(tras); let raios; const andam = [];
  if (!vazio) {
    const ch = malha(new T.PlaneGeometry(120, 26), vinil(cen.k.chao, { roughness: .9 })); ch.rotation.x = -Math.PI / 2; ch.position.z = 7; cena.add(ch);
    if (cen.tipo === 'raios') { const q = document.createElement('canvas'); q.width = q.height = 1024; const g = q.getContext('2d'); g.fillStyle = cen.k.fundo; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512); g.fillStyle = cen.k.fundo2; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 800, i / 14 * TAU, (i + .5) / 14 * TAU); g.fill(); } const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; raios = new T.Mesh(new T.CircleGeometry(24, 64), new T.MeshBasicMaterial({ map: t })); raios.position.set(0, 2.4, -6.1); cena.add(raios); }
    for (const p of cen.L) { const g = new T.ExtrudeGeometry(new T.Shape(p.pts.map(q => new T.Vector2(...q))), { depth: p.semTraco ? .02 : .14, bevelEnabled: !p.semTraco, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }), m = malha(g, vinil(cen.cor(p.cor), { roughness: .85 })); m.position.z = p.z * (p.semTraco ? .999 : 1) + (p.semTraco ? .16 : 0); cena.add(m); if (p.anda) andam.push([m, p.anda]); }
  }
  const atores = {}; for (const q in M.elenco) { const { f, base } = fichas[M.elenco[q].mascote]; atores[q] = f.tipo === 'recortado' ? await criaRecortado3d(f, base) : criaMascote3d(f); cena.add(atores[q].raiz); }
  await X.monta3d?.({ T, cena, cam, atores, vinil, malha });
  const ponta = {}, v = new T.Vector3();
  return {
    atores,
    desenha(t, poses, [alt, x, y]) {
      const D = alt / 2 / Math.tan(Math.PI / 12); cam.position.set(x + Math.sin(t * .4) * alt * .02 * (vazio ? 0 : 1), y + alt * .09, D); cam.lookAt(x, y, 0); cam.updateMatrixWorld(); if (raios) raios.rotation.z = t * .05; for (const [m, k] of andam) m.position.x = Math.sin(t * k) * 1.2;
      for (const q in atores) { atores[q].pose(poses[q]); const p = poses[q]; v.set(p.x, p.y + (atores[q].altura + .25) * p.s, 0).project(cam); ponta[q] = [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
      X.anima3d?.(t, { T, cena, cam, atores }); R.render(cena, cam); c.drawImage(R.domElement, 0, 0);
    },
    ponta: q => ponta[q],
  };
}
