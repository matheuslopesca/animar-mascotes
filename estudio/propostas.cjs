// node propostas.cjs a b c d [saida.jpg]   folha com as propostas lado a lado, miniatura e silhueta
const fs = require('fs'), abre = require('./navegador.cjs'), a = process.argv.slice(2), sai = /\.jpg$/.test(a.at(-1)) ? a.pop() : 'propostas.jpg';
(async () => { const n = await abre(), p = await n.pagina(); fs.writeFileSync(sai, Buffer.from((await p.evaluate(l => folhaPropostas(l), a)).split(',')[1], 'base64')); await n.fecha(); console.log(sai); })().catch(e => { console.error(e.message); process.exit(1); });
