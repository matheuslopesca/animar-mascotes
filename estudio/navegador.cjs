// Serve a pasta do estúdio e abre a página no Chromium. Usado pelos outros programas.
const http = require('http'), fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch { try { pw = require('playwright-core'); } catch { console.error('Falta o playwright. Rode: npm install && npx playwright install chromium'); process.exit(1); } }
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
module.exports = async () => {
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(__dirname) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.on('listening', r)); const abertos = [];
  return {
    async pagina() {
      const b = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); abertos.push(b);
      p.on('pageerror', e => { console.error('ERRO', e.message); process.exitCode = 1; }); p.on('console', m => m.type() === 'error' && !/favicon|404/.test(m.text()) && console.error(m.text()));
      await p.goto(`http://127.0.0.1:${srv.address().port}/pagina.html`); await p.waitForFunction('window.pronto', null, { timeout: 60000 }); return p;
    },
    async fecha() { await Promise.all(abertos.map(b => b.close())); srv.close(); },
  };
};
