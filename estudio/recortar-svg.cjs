// node recortar-svg.cjs mascote mapa [grupo]   folha com cada desenho do SVG isolado e numerado (mascotes/<mascote>/mapa.jpg)
// node recortar-svg.cjs mascote                corta desenho.svg nas peças da ficha: cada peça tem "desenhos": "0-4,7/2"
const fs = require('fs'), abre = require('./navegador.cjs'), [, , m, modo, g = ''] = process.argv, D = `mascotes/${m}/`;
(async () => {
  const n = await abre(), p = await n.pagina(), svg = fs.readFileSync(D + 'desenho.svg', 'utf8').replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[\s\S]*?>|<metadata[\s\S]*?<\/metadata>|<script[\s\S]*?<\/script>/g, '');
  const [W, H] = await p.evaluate(s => { document.body.innerHTML = s; const v = document.querySelector('svg'), b = v.viewBox.baseVal, w = b?.width || v.width.baseVal.value || 800, h = b?.height || v.height.baseVal.value || 800; if (!b?.width) v.setAttribute('viewBox', `0 0 ${w} ${h}`); const k = 1100 / Math.max(w, h); v.setAttribute('width', Math.round(w * k)); v.setAttribute('height', Math.round(h * k)); v.style.display = 'block';
    const des = e => [...e.children].filter(q => !/^(defs|style|title|desc|metadata|clipPath|mask|linearGradient|radialGradient)$/i.test(q.tagName)); let G = v; while (des(G).length === 1 && des(G)[0].tagName === 'g') G = des(G)[0]; // desce até o grupo com os desenhos
    window.filhos = des; window.acha = s => String(s).split(',').flatMap(q => { const c = q.trim().split('/'), u = c.pop(); let e = G; for (const i of c) e = des(e)[+i]; const [a, z] = u.split('-').map(Number); return des(e).slice(a, (z ?? a) + 1); }); window.raiz = G;
    window.mostra = l => { const S = new Set(l), todos = G.querySelectorAll('*'); todos.forEach(e => { e.style.visibility = 'hidden'; }); for (const e of S) { e.style.visibility = 'visible'; e.querySelectorAll('*').forEach(f => { f.style.visibility = 'visible'; }); } }; return [Math.round(w * k), Math.round(h * k)]; }, svg);
  await p.setViewportSize({ width: W, height: H });
  if (modo === 'mapa') {
    const L = await p.evaluate(g => { let e = raiz; if (g) for (const i of g.split('/')) e = filhos(e)[+i]; return filhos(e).map((f, i) => [(g ? g + '/' : '') + i, f.tagName, filhos(f).length]); }, g), F = [];
    F.push(['inteiro', (await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64')]); for (const [id, t, k] of L.slice(0, 150)) { await p.evaluate(id => mostra(acha(id)), id); F.push([id + (k ? ` (${t} ${k})` : ''), (await p.screenshot({ type: 'jpeg', quality: 60 })).toString('base64')]); }
    const w = await n.pagina(); await w.setViewportSize({ width: 1800, height: 400 }); await w.setContent(`<body style="margin:0;background:#889;display:flex;flex-wrap:wrap;gap:4px;font:700 15px sans-serif">${F.map(([a, b]) => `<div style="background:#fff;width:174px">${a}<br><img width=174 src="data:image/jpeg;base64,${b}"></div>`).join('')}`); await w.screenshot({ path: D + 'mapa.jpg', fullPage: true, type: 'jpeg', quality: 80 }); console.log(D + 'mapa.jpg', L.length, 'desenhos');
  } else {
    const F = fs.existsSync(D + 'mascote.json') ? JSON.parse(fs.readFileSync(D + 'mascote.json')) : {}; F.tipo = 'recortado'; F.nome ??= m; F.pecas ??= [{ n: 'corpo', papel: 'corpo', desenhos: '0-9999' }]; F.tamanho = [W, H]; fs.mkdirSync(D + 'pecas', { recursive: true });
    const sem = await p.evaluate(P => { const S = new Set(P.flatMap(q => acha(q.desenhos))); return filhos(raiz).map((e, i) => S.has(e) || [...e.querySelectorAll('*')].some(f => S.has(f)) ? null : i).filter(i => i !== null); }, F.pecas);
    for (const q of F.pecas) { await p.evaluate(s => mostra(acha(s)), q.desenhos); await p.screenshot({ path: `${D}pecas/${q.n}.png`, omitBackground: true }); }
    const b = await p.evaluate(P => { const r = P.flatMap(q => acha(q.desenhos)).map(e => e.getBoundingClientRect()).filter(q => q.width); return [Math.min(...r.map(q => q.top)), Math.max(...r.map(q => q.bottom)), (Math.min(...r.map(q => q.left)) + Math.max(...r.map(q => q.right))) / 2]; }, F.pecas); F.topoY ??= Math.max(0, Math.round(b[0])); F.pe ??= [Math.round(b[2]), Math.min(H, Math.round(b[1]))];
    fs.writeFileSync(D + 'mascote.json', JSON.stringify(F, null, 1)); console.log(F.pecas.length, 'peças em', D + 'pecas/', sem.length ? '| SEM DONO: ' + sem.join(',') : '| nada de fora');
  } await n.fecha();
})().catch(e => { console.error('ERRO', e.message); process.exit(1); });
