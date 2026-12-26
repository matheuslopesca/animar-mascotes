# python3 encaixar.py <vídeo>   põe as falas em ordem no tempo, corta as gravações e mede o volume para mexer a boca.
# Lê videos/<vídeo>/roteiro.json e, se houver, voz/. Escreve out/tempos.json e out/voz.wav.
import json, sys, os, re, glob, numpy as np
from audio import SR, le, grava, faixa
if len(sys.argv) < 2: sys.exit(__doc__ or 'uso: python3 encaixar.py <vídeo>')
P = f'videos/{sys.argv[1]}/'; R = json.load(open(P + 'roteiro.json', encoding='utf-8')); os.makedirs(P + 'out', exist_ok=True); F = R['falas']; avisos = []
limpa = lambda s: re.sub(r'\[.*?\]\s*', '', s).replace('*', '')
FORMATO = {'vertical': (1080, 1920), 'quadrado': (1080, 1080), 'retrato': (1080, 1350), 'deitado': (1920, 1080)}
formato = R.get('formato', 'vertical'); larg, alt = FORMATO[formato] if isinstance(formato, str) else formato
E = R.get('elenco') or sys.exit('roteiro sem "elenco"'); n = len(E)
for k, (q, e) in enumerate(E.items()):
    if not os.path.exists(f'mascotes/{e["mascote"]}/mascote.json'): sys.exit(f'não achei mascotes/{e["mascote"]}/mascote.json')
    e.setdefault('escala', 1 if n < 3 else .85); e.setdefault('x', 0 if n == 1 else round((k - (n - 1) / 2) * 3.1, 2))
for i, f in enumerate(F):
    if f.get('quem') is None and n == 1: f['quem'] = next(iter(E))
    if f['quem'] not in E: sys.exit(f'fala {i + 1}: "{f["quem"]}" não está no elenco')

# voz de bichinho: sílabas sintetizadas, uma por vogal do texto. Não diz palavras; dispensa conta e licença.
def bichinho(texto, tom):
    sil = re.findall(r'[^aeiouáéíóúâêôãõà\s]*[aeiouáéíóúâêôãõà]+|\s+|[,.!?…]', texto.lower()) or ['a']; out = []; perg = texto.strip().endswith('?'); tot = max(1, sum(bool(re.search(r'[a-zà-ú]', s)) for s in sil)); k = 0
    FORM = {'a': (850, 1450), 'e': (520, 2100), 'i': (330, 2600), 'o': (520, 950), 'u': (360, 800)}; base = {'á': 'a', 'â': 'a', 'ã': 'a', 'à': 'a', 'é': 'e', 'ê': 'e', 'í': 'i', 'ó': 'o', 'ô': 'o', 'õ': 'o', 'ú': 'u'}
    for s in sil:
        if s.isspace(): out.append(np.zeros(int(.03 * SR))); continue
        if s in ',.!?…': out.append(np.zeros(int(.12 * SR))); continue
        v = [c for c in s if c in 'aeiou' or c in base]; v = v[0]; a, b = FORM[base.get(v, v)]; k += 1; u = k / tot; d = .115; t = np.arange(int(d * SR)) / SR
        f0 = tom * (1 + .10 * np.sin(k * 2.4) + (.35 * max(0, u - .7) / .3 if perg else -.12 * u)) * (1 + .05 * np.sin(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(f0) / SR; esc = 1 + (tom - 200) / 1400
        x = sum(np.sin(h * ph) / h ** .6 * (np.exp(-((h * f0 - a * esc) / 260) ** 2) + .55 * np.exp(-((h * f0 - b * esc) / 380) ** 2) + .05) for h in range(1, 13)); x *= np.minimum(1, t / .012) * np.clip((d - t) / .035, 0, 1); out.append(x)
    return np.concatenate(out)

for q, e in E.items():
    L = [(i, f) for i, f in enumerate(F) if f['quem'] == q]; todas = next(iter(glob.glob(f'{P}voz/{q}.*')), None); seg = None
    if todas and L:  # uma gravação só, com pausas entre as falas
        y = le(todas); m = SR // 100; r = np.sqrt((y[:len(y) // m * m].reshape(-1, m) ** 2).mean(1)); on = np.flatnonzero(r > max(.008, r.max() * .035)); seg = e.get('cortes')
        if not seg:
            g = np.diff(on); cort = sorted(np.argsort(-g)[:len(L) - 1]); seg = []; a = 0
            for k in [*cort, len(on) - 1]: seg.append([on[a] / 100, (on[k] + 1) / 100]); a = k + 1
            s = sorted(g, reverse=True)
            if len(L) > 1 and len(s) >= len(L) and s[len(L) - 2] < s[len(L) - 1] * 1.25 + 5: avisos.append(f'{q}: pausas parecidas; confira os cortes e, se errados, preencha "cortes" no elenco')
        if len(seg) != len(L): sys.exit(f'{q}: {len(seg)} cortes para {len(L)} falas')
    for k, (i, f) in enumerate(L):
        solto = next(iter(glob.glob(f'{P}voz/{i + 1:02d}.*')), None)  # ou um arquivo por fala: voz/01.mp3, voz/02.mp3...
        if solto:
            y1 = le(solto); on = np.flatnonzero(np.abs(y1) > max(.008, np.abs(y1).max() * .03)); f['_a'] = y1[max(0, on[0] - SR // 20):on[-1] + SR // 10]
        elif seg: a, b = seg[k]; f['_a'] = y[int(max(0, a - .05) * SR):int((b + .1) * SR)]
        elif e.get('voz', 'bichinho') == 'bichinho': f['_a'] = bichinho(limpa(f['diz']), e.get('tom', 330)); f['sintese'] = True
        else: f['_a'] = None  # "muda": só legenda e boca
        f['d'] = round(len(f['_a']) / SR, 2) if f['_a'] is not None else round(.3 + .07 * len(limpa(f['diz'])), 2)
        minimo = .5 + .045 * len(limpa(f['diz']))  # tempo de ler a legenda
        f['_ler'] = max(0, minimo - f['d']) if f['_a'] is None or f.get('sintese') else 0

# linha do tempo: "antes" muda a pausa, "t" fixa o instante
entra = max([e.get('entra', 0) + .8 for e in E.values() if e.get('entrada')] or [0]); cur = max(0, entra - .25); tF = None
for i, f in enumerate(F):
    pausa = f.get('antes', .25)
    if f.get('fecho') and tF is None: tF = round(cur + .35, 2); cur = tF; pausa = f.get('antes', .5)
    f['t'] = round(f.get('t', cur + pausa), 2)
    if i and f['t'] < cur - .02: avisos.append(f'fala {i + 1} começa antes de a anterior acabar')
    cur = f['t'] + f['d'] + f['_ler']
if tF is None and R.get('fecho'): tF = round(cur + .4, 2)
dur = round(max(cur + .9, (tF or 0) + (3.4 if R.get('fecho') else 0), R.get('duracao', 0)), 1); maximo = R.get('maximo', 60)
if dur > maximo: avisos.append(f'{dur} s passa do máximo de {maximo} s: encurte falas ou pausas')
# ações: as da fala ("acao") e as soltas da lista "acoes", com t em segundos ou na fala número tal
DUR = {'pular': 1, 'girar': 1.1, 'cair': 2.2}; acoes = []
for f in F:
    for a in [f['acao']] if isinstance(f.get('acao'), str) else f.get('acao', []): d = DUR.get(a, max(1.2, f['d'] + .3)); acoes.append({'quem': f['quem'], 'nome': a, 't': f['t'], 'd': round(d, 2)})
for a in R.get('acoes', []):
    b = F[a['fala'] - 1] if 'fala' in a else None; acoes.append({'quem': a['quem'], 'nome': a['nome'], 't': round(a.get('t', 0) + (b['t'] if b else 0), 2), 'd': a.get('d', DUR.get(a['nome'], 2))})
VALE = 'acenar pular dancar girar rir tremer concordar negar pensar apontar dormir cair andar parado'.split()
for a in acoes:
    if a['nome'] not in VALE: sys.exit(f'ação desconhecida: {a["nome"]}. Use {", ".join(VALE)}')
HUM = 'normal alegre rindo espanto desconfiado convencido bravo triste medo sono intimo'.split()
for f in F:
    if f.get('humor', 'normal') not in HUM: sys.exit(f'humor desconhecido: {f["humor"]}. Use {", ".join(HUM)}')

N = int(dur * SR); tudo = np.zeros(N); env = {}
for q in E:
    o = np.zeros(N)
    for f in F:
        if f['quem'] != q: continue
        i = int(f['t'] * SR); v = f['_a']
        if v is None: t = np.arange(int(f['d'] * SR)) / SR; v = .2 * np.abs(np.sin(t * 13)) * np.sin(2 * np.pi * 200 * t); v = v[:N - i]; o[i:i + len(v)] += v; continue
        v = faixa(v, 90) if not f.get('sintese') else v; z = np.abs(v) > np.abs(v).max() * .08; v = v * (.17 / max(1e-4, np.sqrt((v[z] ** 2).mean()))); v = np.tanh(v * 1.1) / 1.1 * (.62 if f.get('sintese') else 1); m = min(len(v) // 2, SR // 60); v[:m] *= np.linspace(0, 1, m); v[-m:] *= np.linspace(1, 0, m); v = v[:N - i]; o[i:i + len(v)] += v; tudo[i:i + len(v)] += v
    m = SR // 30; r = np.array([np.sqrt((o[i:i + m] ** 2).mean()) for i in range(0, N - m + 1, m)]); r = np.convolve(r, [.25, .5, .25], 'same'); env[q] = [round(float(min(1, x)), 3) for x in r / max(1e-6, np.percentile(r[r > .01], 90) if (r > .01).any() else 1)]
grava(P + 'out/voz.wav', tudo)
for f in F: f.pop('_a'); f.pop('_ler')
json.dump({**{k: v for k, v in R.items() if k not in ('falas', 'elenco', 'acoes')}, 'modo': R.get('modo', '2d'), 'largura': larg, 'altura': alt, 'fps': 30, 'dur': dur, 'tFecho': tF, 'elenco': E, 'falas': F, 'acoes': acoes, 'env': env, 'temExtra': os.path.exists(P + 'extra.js')}, open(P + 'out/tempos.json', 'w', encoding='utf-8'), ensure_ascii=False)
for i, f in enumerate(F): print(f'{i + 1:2d}  {f["t"]:6.2f}-{f["t"] + f["d"]:5.2f}  {f["quem"]:10} {limpa(f["diz"])}')
print(f'duração {dur} s | fecho {tF} | {larg}x{alt} | {R.get("modo", "2d")}')
for a in avisos: print('AVISO', a)
