// Porta de entrada: monta um vídeo, um laço (figurinha), a folha de modelo ou a folha de propostas.
import { criaAtuacao, criaCamera } from './atuacao.js';
import { criaCenario } from './cenario.js';
import { criaTextos } from './textos.js';
import { criaCena2d } from './cena2d.js';

const lê = async u => { const r = await fetch(u); if (!r.ok) throw Error(`não achei ${u}`); return r.json(); };
const ficha = async n => ({ f: await lê(`mascotes/${n}/mascote.json`), base: `mascotes/${n}/` });
const tela = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; document.body.replaceChildren(cv); return [cv, cv.getContext('2d')]; };
const fontes = () => Promise.all([600, 800].map(p => document.fonts.load(`${p} 60px Baloo`, 'ATÁabcç')));
const cena = async (M, c, fichas, cen, vazio) => M.modo === '3d' ? (await import('./cena3d.js')).criaCena3d(M, c, fichas, cen, vazio) : criaCena2d(M, c, fichas, cen);

window.abreVideo = async nome => {
  const base = `videos/${nome}/`, M = await lê(base + 'out/tempos.json'), [cv, c] = tela(M.largura, M.altura), fichas = {}; await fontes();
  for (const q in M.elenco) fichas[M.elenco[q].mascote] ??= await ficha(M.elenco[q].mascote); M.extra = M.temExtra ? await import(`../${base}extra.js`) : null;
  const palco = await cena(M, c, fichas, criaCenario(M.cenario)), at = criaAtuacao(M), camera = criaCamera(M, at, palco.atores), textos = criaTextos(M, c); let logo; if (M.fecho?.logo) { logo = new Image(); logo.src = base + M.fecho.logo; await logo.decode(); }
  window.quadro = t => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; palco.desenha(t, Object.fromEntries(at.quem.map(q => [q, at.pose(t, q)])), camera(t)); c.setTransform(1, 0, 0, 1, 0, 0); M.extra?.porCima?.(c, t); textos(t, palco.ponta, logo); return cv.toDataURL('image/jpeg', .93); };
  return M.dur;
};
// laço de 2 s com fundo transparente
window.abreLaco = async (mascote, acao, modo, lado = 512, humor) => {
  const M = { modo, largura: lado, altura: lado, fps: 30, dur: 2, falas: [], env: {}, elenco: { a: { mascote, x: 0, escala: 1, humor } }, acoes: [{ quem: 'a', nome: acao, t: 0, d: 2, laco: 1 }] }, [cv, c] = tela(lado, lado), fichas = { [mascote]: await ficha(mascote) }, palco = await cena(M, c, fichas, criaCenario({}), true), a = palco.atores.a, at = criaAtuacao(M), folga = acao === 'pular' ? 1 : .55, h = Math.max(a.altura + folga + .35, a.meia * 2 + .5);
  window.quadro = t => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lado, lado); palco.desenha(t, { a: at.pose(t, 'a') }, [h, 0, h / 2 - .22], true); return cv.toDataURL('image/png'); }; return 2;
};
const rotulo = (c, s, x, y, tam = 30) => { c.font = `600 ${tam}px Baloo`; c.textAlign = 'center'; c.fillStyle = '#2b1d3a'; c.fillText(s, x, y); };
async function cel(f, o, lado, modo, camy) { // um quadro solto de um mascote, em qualquer humor, ação e ângulo
  const M = { modo, largura: lado, altura: lado, fps: 30, dur: 9, falas: [], env: { a: Array(300).fill(o.fala || 0) }, elenco: { a: { mascote: 'x', x: 0, escala: 1, humor: o.humor, vira: o.vira } }, acoes: o.acao ? [{ quem: 'a', nome: o.acao, t: 0, d: 2, laco: 1 }] : [] }, q = document.createElement('canvas'); q.width = q.height = lado; const c = q.getContext('2d'), palco = await cena(M, c, { x: f }, criaCenario({}), true), a = palco.atores.a, h = Math.max(a.altura + 1.25, a.meia * 2 + .5); palco.desenha(o.t || .3, { a: criaAtuacao(M).pose(o.t || .3, 'a') }, [h, 0, h / 2 - .2], true); return q;
}
window.folhaPropostas = async nomes => {
  await fontes(); const L = 520, n = nomes.length, col = Math.min(4, n), lin = Math.ceil(n / col), [cv, c] = tela(L * col, (L + 150) * lin); c.fillStyle = '#f6f3ee'; c.fillRect(0, 0, cv.width, cv.height);
  for (const [i, m] of nomes.entries()) { const f = await ficha(m), x = i % col * L, y = Math.floor(i / col) * (L + 150), q = await cel(f, { humor: 'alegre' }, L, '2d'); c.drawImage(q, x, y); rotulo(c, `${i + 1}. ${f.f.nome}`, x + L / 2 - 60, y + L + 45, 40); c.drawImage(q, x + L - 170, y + L - 5, 64, 64); const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'); g.drawImage(q, 0, 0, 64, 64); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2b1d3a'; g.fillRect(0, 0, 64, 64); c.drawImage(s, x + L - 96, y + L - 5); if (f.f.frase) { c.font = '600 25px Baloo'; c.fillStyle = '#6b6075'; c.fillText(f.f.frase.slice(0, 46), x + L / 2, y + L + 95); } }
  return cv.toDataURL('image/jpeg', .92);
};
window.folhaModelo = async m => {
  await fontes(); const f = await ficha(m), L = 360, [cv, c] = tela(L * 6, (L + 50) * 5 + 90); c.fillStyle = '#f6f3ee'; c.fillRect(0, 0, cv.width, cv.height); rotulo(c, f.f.nome + (f.f.frase ? ': ' + f.f.frase : ''), cv.width / 2, 62, 46);
  const A = [['normal', {}], ['alegre', { humor: 'alegre' }], ['rindo', { humor: 'rindo' }], ['espanto', { humor: 'espanto' }], ['desconfiado', { humor: 'desconfiado' }], ['convencido', { humor: 'convencido' }], ['bravo', { humor: 'bravo' }], ['triste', { humor: 'triste' }], ['medo', { humor: 'medo' }], ['sono', { humor: 'sono' }], ['falando', { fala: .8 }], ['acenar', { acao: 'acenar', humor: 'alegre', t: .15 }], ['pular', { acao: 'pular', t: .5, humor: 'alegre' }], ['dançar', { acao: 'dancar', t: .25, humor: 'alegre' }], ['andar', { acao: 'andar', t: .13 }], ['pensar', { acao: 'pensar' }], ['rir', { acao: 'rir', t: .2 }], ['dormir', { acao: 'dormir' }]].map(q => [...q, '2d']).concat([['3D frente', {}], ['3D três quartos', { vira: .7 }], ['3D perfil', { vira: 1.45 }], ['3D costas', { vira: 3.14 }], ['3D falando', { fala: .8, humor: 'alegre' }], ['3D acenar', { acao: 'acenar', t: .15, humor: 'alegre' }], ['3D espanto', { humor: 'espanto' }], ['3D bravo', { humor: 'bravo' }], ['3D triste', { humor: 'triste' }], ['3D rir', { acao: 'rir', t: .2 }], ['3D pular', { acao: 'pular', t: .5 }], ['3D sono', { humor: 'sono' }]].map(q => [...q, '3d']));
  for (const [i, [n, o, modo]] of A.entries()) { const x = i % 6 * L, y = 90 + Math.floor(i / 6) * (L + 50); c.drawImage(await cel(f, o, L, modo), x, y); rotulo(c, n, x + L / 2, y + L + 22, 28); }
  return cv.toDataURL('image/jpeg', .92);
};
window.pronto = 1;
