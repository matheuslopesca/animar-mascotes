// node render.cjs nome pasta [t1,t2,...]   desenha os quadros do vídeo (todos, ou só os instantes pedidos)
const fs = require('fs'), path = require('path'), os = require('os'), abre = require('./navegador.cjs'), [, , nome, dir, ts] = process.argv;
(async () => {
  fs.mkdirSync(dir, { recursive: true }); const n = await abre(), T0 = Date.now(), nome5 = k => String(k).padStart(5, '0') + '.jpg'; let L = ts ? ts.split(',').map((t, i) => [+t, nome5(i)]) : null, i = 0;
  await Promise.all(Array.from({ length: ts ? 1 : Math.max(1, Math.min(6, os.cpus().length)) }, async () => {
    const p = await n.pagina(), d = await p.evaluate(x => abreVideo(x), nome); L ??= Array.from({ length: Math.round(d * 30) }, (_, k) => [k / 30, nome5(k)]);
    while (i < L.length) { const [t, f] = L[i++]; const u = await p.evaluate(t => quadro(t), t); fs.writeFileSync(path.join(dir, f), Buffer.from(u.split(',')[1], 'base64')); }
  })); await n.fecha(); console.log(`${nome}: ${L.length} quadros em ${((Date.now() - T0) / 1000).toFixed(0)} s`);
})().catch(e => { console.error('ERRO', e.message); process.exit(1); });
