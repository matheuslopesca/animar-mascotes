// node figurinha.cjs mascote acao [2d|3d] [lado] [humor] [saida]   laço de 2 s com fundo transparente: WebP, GIF e WebM
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), abre = require('./navegador.cjs');
const [, , m, acao = 'acenar', modo = '2d', lado = '512', humor = 'alegre', sai = `mascotes/${m}/figurinhas`] = process.argv;
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fig-')), n = await abre(), p = await n.pagina(); await p.evaluate(a => abreLaco(...a), [m, acao, modo, +lado, humor]);
  for (let k = 0; k < 60; k++) fs.writeFileSync(`${tmp}/${String(k).padStart(3, '0')}.png`, Buffer.from((await p.evaluate(t => quadro(t), k / 30)).split(',')[1], 'base64')); await n.fecha();
  fs.mkdirSync(sai, { recursive: true }); const b = `${sai}/${m}-${acao}-${modo}`, ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${tmp}/%03d.png`, ...a]);
  ff(['-vf', 'fps=20', '-c:v', 'libwebp_anim', '-loop', '0', '-q:v', '70', b + '.webp']);
  ff(['-vf', 'fps=20,split[a][b];[a]palettegen=reserve_transparent=1[p];[b][p]paletteuse=alpha_threshold=128', '-loop', '0', b + '.gif']);
  ff(['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '32', b + '.webm']); fs.rmSync(tmp, { recursive: true });
  for (const e of ['webp', 'gif', 'webm']) console.log(`${b}.${e}`, Math.round(fs.statSync(`${b}.${e}`).size / 1024) + ' KB');
})().catch(e => { console.error('ERRO', e.message); process.exit(1); });
