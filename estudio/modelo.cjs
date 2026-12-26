// node modelo.cjs nome [saida.jpg]   folha de modelo: humores e ações em 2D, ângulos e humores em 3D
const fs = require('fs'), abre = require('./navegador.cjs'), [, , m, sai = `mascotes/${m}/folha.jpg`] = process.argv;
(async () => { const n = await abre(), p = await n.pagina(); fs.writeFileSync(sai, Buffer.from((await p.evaluate(m => folhaModelo(m), m)).split(',')[1], 'base64')); await n.fecha(); console.log(sai); })().catch(e => { console.error(e.message); process.exit(1); });
