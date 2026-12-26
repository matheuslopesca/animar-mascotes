# python3 som.py <vídeo>   trilha e efeitos próprios, feitos por síntese, mais as vozes -> out/som.wav
# "som" no roteiro: trilha (leve, calma, animada, nenhuma) ou musica (arquivo na pasta do vídeo); volume; efeitos [["nome", t, ganho]]; pausa e calmo [[a, b]].
import sys, json, os, numpy as np
from audio import SR, le, grava, faixa
P = f'videos/{sys.argv[1]}/'; M = json.load(open(P + 'out/tempos.json', encoding='utf-8')); D = M['dur']; N = int(D * SR); S = M.get('som', {}); G = np.random.default_rng(7)
mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12); T = lambda d: np.arange(int(d * SR)) / SR
def poe(b, x, t, g=1, p=0):
    i = int(max(0, t) * SR); x = x[:max(0, N - i)]
    if len(x): b[i:i + len(x), 0] += x * g * (1 - p); b[i:i + len(x), 1] += x * g * (1 + p)
fim = lambda t, d, x=.05: np.clip((d - t) / x, 0, 1)
def corda(n, d=.5): t = T(d); return sum(np.sin(2 * np.pi * hz(n) * k * t) / k ** 1.3 * np.exp(-t * (7 + 3 * k)) for k in range(1, 6)) * np.minimum(1, t / .003) * fim(t, d) * .4
def marimba(n, d=.6): t = T(d); f = hz(n); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 20)) * np.exp(-t * 7) * np.minimum(1, t / .002) * fim(t, d) * .45
def sino(n, d=1.8): t = T(d); f = hz(n); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 5)) * np.exp(-t * 2.8) * np.minimum(1, t / .004) * fim(t, d, .1) * .3
def almofada(n, d): t = T(d); return sum(np.sin(2 * np.pi * hz(n) * k * t * (1 + .001 * j)) / k ** 2 for k in (1, 2, 3) for j in (-1, 1)) * np.sin(np.pi * t / d) ** .7 * .09
def baixo(n, d=.45): t = T(d); return np.tanh(1.6 * np.sin(2 * np.pi * hz(n) * t)) * np.exp(-t * 4.5) * np.minimum(1, t / .006) * fim(t, d) * .42
def bumbo(): t = T(.35); return np.sin(2 * np.pi * (50 * t + 3 * (1 - np.exp(-t * 32)))) * np.exp(-t * 9)
def ruido(d, a, z, k): t = T(d); return faixa(G.standard_normal(len(t)), a, z) * np.exp(-t * k)
def sopro(d=.6, a=300, z=3000): t = T(d); return faixa(G.standard_normal(len(t)), a, z) * np.sin(np.pi * t / d) ** 2 * .6
def salto(f0=200, f1=760, d=.32): t = T(d); f = f0 + (f1 - f0) * (t / d) ** .6 + 25 * np.sin(2 * np.pi * 22 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * np.minimum(1, t / .004) * fim(t, d) * .5
def baque(): t = T(.45); return np.sin(2 * np.pi * (58 * t + 2.5 * (1 - np.exp(-t * 22)))) * np.exp(-t * 9) + ruido(.45, 60, 500, 24) * .6
def notas(l, x, g=.5, p=.07):
    for k, n in enumerate(l): poe(fx, sino(n), x + k * p, g, (-.35, .35)[k % 2])
def passos(x, g=1, d=1):
    for k in range(int(d * 4)): poe(fx, ruido(.05, 300, 1800, 90), x + k * .25, g, (-.2, .2)[k % 2])
def queda(x, g=.9): t = T(.42); poe(fx, np.sin(2 * np.pi * np.cumsum(1250 - 1500 * t) / SR) * fim(t, .42) * .3, x, g)
EF = {'pop': lambda x, g=.7: poe(fx, salto(320, 760, .16), x, g), 'brilho': lambda x, g=.45: notas([72, 76, 79, 84], x, g), 'salto': lambda x, g=.7: poe(fx, salto(), x, g), 'baque': lambda x, g=.8: poe(fx, baque(), x, g), 'sopro': lambda x, g=.7: poe(fx, sopro(), x, g), 'queda': queda, 'passos': passos, 'sino': lambda x, g=.6: poe(fx, sino(84), x, g), 'estalo': lambda x, g=.9: poe(fx, ruido(.1, 1200, 5000, 50), x, g), 'triste': lambda x, g=.7: (poe(fx, marimba(55), x, g), poe(fx, marimba(54), x + .25, g)), 'treme': lambda x, g=.3: [poe(fx, marimba(50, .12), x + k * .12, g, (-.2, .2)[k % 2]) for k in range(9)]}

# trilhas próprias: acordes em dó maior, cada uma com seu andamento
AC = {'leve': (108, [([60, 64, 67, 72], 36), ([57, 60, 64, 69], 33), ([53, 57, 60, 65], 41), ([55, 59, 62, 67], 43)]), 'calma': (76, [([60, 64, 67, 71], 36), ([53, 57, 60, 64], 41), ([57, 60, 64, 67], 33), ([55, 59, 62, 65], 43)]), 'animada': (126, [([60, 64, 67, 72], 36), ([55, 59, 62, 67], 43), ([57, 60, 64, 69], 33), ([53, 57, 60, 65], 41)])}
tr = S.get('trilha', 'leve'); dentro = lambda t, l: any(a <= t < b for a, b in l); tF = M.get('tFecho'); pausa = [*S.get('pausa', []), *([[tF - .4, tF]] if tF else [])]
if S.get('musica'):
    y = le(P + S['musica']); y = np.resize(y, N) if len(y) < N else y[:N]; y = y / max(1e-4, np.sqrt((y ** 2).mean())) * .07; mus += y[:, None]
elif tr != 'nenhuma':
    if tr not in AC: sys.exit(f'trilha desconhecida: {tr}. Use {", ".join(AC)} ou nenhuma')
    bpm, seq = AC[tr]; B = 60 / bpm / 2; k = 0
    while k * B < D - 1.2:
        t = k * B; c, b = seq[(k // 8) % 4] if t < D - 3 else seq[0]; s = k % 8; q = (k // 8) % 2; cal = dentro(t, S.get('calmo', []))
        if not dentro(t, pausa):
            if tr == 'calma':
                if s == 0: [poe(mus, almofada(n, B * 8.4), t, 1, (-.3, .3)[i % 2]) for i, n in enumerate(c[:3])]; poe(mus, baixo(b + 12, 1), t, .5)
                n = [0, None, 2, None, 3, None, 1, None][s]
                if n is not None: poe(mus, marimba(c[n] + 12, 1), t, .4, (-.2, .2)[s % 4 // 2])
            else:
                n = [0, 2, 1, 3, 2, 1, 3, 2][s]; poe(mus, corda(c[n]), t, .42, (-.3, .3)[k % 2])
                if s in (0, 3, 6): poe(mus, baixo(b + 12), t, .65)
                if not cal:
                    if s in (0, 4): poe(mus, bumbo(), t, .5)
                    if s in (2, 6): poe(mus, ruido(.09, 1500, 6000, 50), t, .3, .1)
                    poe(mus, ruido(.05, 6000, 14000, 80), t + B / 2, .16, .3)
                    m = ([None, 0, None, 2, None, 3, 2, None], [3, None, 2, None, 1, None, None, 2])[q][s]
                    if m is not None: poe(mus, marimba(c[m] + 12), t, .38, .15)
        k += 1
    e = B * 1.5; Z = int(e * SR); mus[Z:] += .22 * mus[:-Z, ::-1]  # eco leve
# efeitos que saem do roteiro
for e in M['elenco'].values():
    if e.get('entrada') in ('esquerda', 'direita'): passos(e.get('entra', 0), .8, .9)
    elif e.get('entrada') == 'cima': queda(e.get('entra', 0), .5); EF['baque'](e.get('entra', 0) + .28)
    elif e.get('entrada') == 'baixo': EF['salto'](e.get('entra', 0))
for f in M['falas']:
    if f.get('fecho'): continue
    if f.get('balao'): EF['pop'](f['t'] - .06, .5)
    if f.get('titulo'): EF['baque'](f['t'] - .05, .5)
    h = f.get('humor')
    if h == 'espanto': notas([79, 84], f['t'] - .05, .4, .05)
    if h == 'medo': EF['treme'](f['t'])
    if h == 'triste': EF['triste'](f['t'] - .1, .45)
    if f.get('vai') is not None: passos(f['t'], .8, 1)
for a in M['acoes']:
    t, d = a['t'], a['d']; {'pular': lambda: (EF['salto'](t + .2), EF['baque'](t + .82, .5)), 'girar': lambda: EF['sopro'](t, .8), 'cair': lambda: (queda(t), EF['baque'](t + .5)), 'andar': lambda: passos(t, .8, d), 'concordar': lambda: EF['pop'](t, .25)}.get(a['nome'], lambda: None)()
for e in S.get('efeitos', []): EF[e[0]](*e[1:])
if tF and M.get('fecho'): EF['baque'](tF, .7); EF['brilho'](tF + .1); EF['pop'](tF + .7, .6)
if os.path.exists(P + 'efeitos.py'): exec(open(P + 'efeitos.py', encoding='utf-8').read())
# mistura: a trilha abaixa quando alguém fala
voz = le(P + 'out/voz.wav')[:N]; voz = np.pad(voz, (0, N - len(voz))); m = SR // 100; e = np.repeat(np.sqrt((np.pad(voz, (0, -N % m)).reshape(-1, m) ** 2).mean(1)), m)[:N]; k = np.hanning(SR // 3); k /= k.sum(); nn = 1 << (N + len(k)).bit_length(); e = np.fft.irfft(np.fft.rfft(e, nn) * np.fft.rfft(k, nn), nn)[len(k) // 2:len(k) // 2 + N]; duck = 1 / (1 + 14 * np.maximum(0, e))
mix = mus * duck[:, None] * .34 * S.get('volume', 1) * np.clip((D - np.arange(N) / SR) / 1, 0, 1)[:, None] + fx * .42 + voz[:, None]; grava(P + 'out/som.wav', np.tanh(mix * 1.05) * .92)
f = mus * duck[:, None] * .34 + fx * .42; on = np.abs(voz) > .02
if on.any(): print(f'voz {20 * np.log10(np.sqrt((voz[on] ** 2).mean()) / max(1e-6, np.sqrt((f[on] ** 2).mean()))):.0f} dB acima do fundo')
