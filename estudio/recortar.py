# python3 recortar.py <mascote>          corta desenho.png|jpg nas peças descritas em mascotes/<mascote>/mascote.json
# python3 recortar.py <mascote> grade    folha com régua em pixels, para achar os pontos
# python3 recortar.py <mascote> conferir folha com cada peça separada
import sys, re, json, glob, os, numpy as np
from PIL import Image, ImageColor, ImageDraw, ImageFilter, ImageFont, ImageOps
m = sys.argv[1]; modo = (sys.argv[2:] or ['cortar'])[0]; D = f'mascotes/{m}/'; F = json.load(open(D + 'mascote.json', encoding='utf-8')) if os.path.exists(D + 'mascote.json') else {}
arq = next((a for e in ('png', 'jpg', 'jpeg', 'webp') for a in glob.glob(f'{D}desenho.{e}')), None) or sys.exit(f'ponha o desenho em {D}desenho.png ou .jpg')
im = ImageOps.exif_transpose(Image.open(arq)).convert('RGBA'); im.thumbnail((1400, 1400), Image.LANCZOS); W, H = im.size

def sem_fundo(im):  # tira o papel: tudo que se liga à borda e tem cor parecida com ela
    a = np.array(im)
    if (a[..., 3] < 20).mean() > .03: return im  # já é transparente
    rgb = a[..., :3].astype(np.int16); borda = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3), rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)]); cor = np.median(borda, 0)
    perto = Image.fromarray(((np.abs(rgb - cor).max(2) < F.get('tolerancia', 38)) * 255).astype(np.uint8)); p = ImageOps.expand(perto, 1, 255); ImageDraw.floodfill(p, (0, 0), 128); fundo = np.array(p)[1:-1, 1:-1] == 128
    al = Image.fromarray((~fundo * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); a[..., 3] = np.array(al); return Image.fromarray(a)
def poligono(p):
    k = Image.new('L', (W, H), 0); ImageDraw.Draw(k).polygon([tuple(q) for q in p], fill=255); return np.array(k) > 0
def completa(a, falta):  # estende a cor vizinha para dentro do buraco que outra peça tapava
    a = a.astype(np.float32); ok = (a[..., 3] > 200) & ~falta; falta = falta & ~ok; cor = a[..., :3] * ok[..., None]
    for _ in range(max(W, H)):
        if not falta.any(): break
        s = np.zeros_like(cor); n = np.zeros(ok.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): s += np.roll(cor, (dy, dx), (0, 1)); n += np.roll(ok, (dy, dx), (0, 1))
        novo = falta & (n > 0)
        if not novo.any(): break
        cor[novo] = s[novo] / n[novo][:, None]; a[novo, 3] = 255; ok |= novo; falta &= ~novo
    a[..., :3] = np.where(ok[..., None], cor, a[..., :3]); return np.clip(a, 0, 255).astype(np.uint8)
fonte = ImageFont.load_default(18)
if modo == 'grade':
    b = Image.new('RGBA', (W, H), 'white'); b.alpha_composite(im); d = ImageDraw.Draw(b)
    for k in range(0, max(W, H), 50):
        c = (255, 0, 90, 255) if k % 100 == 0 else (0, 120, 255, 90)
        if k < W: d.line([(k, 0), (k, H)], fill=c, width=1); k % 100 or d.text((k + 2, 2), str(k), fill=c, font=fonte)
        if k < H: d.line([(0, k), (W, k)], fill=c, width=1); k % 100 or d.text((2, k + 2), str(k), fill=c, font=fonte)
    b.convert('RGB').save(D + 'grade.jpg', quality=88); print(D + 'grade.jpg', W, 'x', H); sys.exit()
limpo = sem_fundo(im); A = np.array(limpo); os.makedirs(D + 'pecas', exist_ok=True); ys, xs = np.nonzero(A[..., 3] > 60)
if not len(ys): sys.exit('nada sobrou depois de tirar o fundo; diminua "tolerancia" na ficha')
F.setdefault('tipo', 'recortado'); F.setdefault('nome', m.capitalize()); F.setdefault('pecas', [{'n': 'corpo', 'papel': 'corpo'}]); F['tamanho'] = [W, H]; F.setdefault('topoY', int(ys.min())); F.setdefault('pe', [int(np.median(xs[ys > ys.max() - 12])), int(ys.max())])
P = F['pecas']; todos = np.ones((H, W), bool); masc = {q['n']: poligono(q['contorno']) if q.get('contorno') else todos for q in P}; folha = []
for q in P:
    # a peça de cima fica com os pontos; na de baixo, a parte tapada é pintada até o contorno dela
    k = masc[q['n']]; cima = np.zeros((H, W), bool)
    for r in P:
        if r is not q and r.get('contorno') and r.get('z', 0) > q.get('z', 0): cima |= masc[r['n']]
    a = A.copy(); a[..., 3] = np.where(k & ~cima, a[..., 3], 0)
    if q.get('contorno') and (k & cima).any():
        tapada = k & cima & (A[..., 3] > 60)
        if q.get('cor'): a[tapada] = [*ImageColor.getrgb(q['cor'])[:3], 255]
        else: a = completa(a, tapada)
        if q.get('traco'):  # linha de contorno só no trecho que estava tapado
            t = Image.new('L', (W, H), 0); pt = [tuple(p) for p in q['contorno']]; ImageDraw.Draw(t).line([*pt, *pt[:2]], fill=255, width=q['traco'][0] * 2, joint='curve'); a[(np.array(t) > 0) & tapada] = [*ImageColor.getrgb(q['traco'][1])[:3], 255]
    s = Image.fromarray(a); s.save(f'{D}pecas/{q["n"]}.png'); folha.append((q['n'], s))
txt = re.sub(r'\[[\s\d.,\[\]-]+\]', lambda k: re.sub(r'\s+', '', k[0]).replace(',', ', '), json.dumps(F, ensure_ascii=False, indent=1))
open(D + 'mascote.json', 'w', encoding='utf-8').write(txt)
if modo == 'conferir':
    L = 340; b = Image.new('RGB', (L * min(5, len(folha) + 1), (L + 26) * -(-(len(folha) + 1) // 5)), '#7a8a99'); d = ImageDraw.Draw(b)
    for i, (n, s) in enumerate([('inteiro', limpo), *folha]): t = s.copy(); t.thumbnail((L, L)); x, y = i % 5 * L, i // 5 * (L + 26); b.paste(t, (x, y + 26), t); d.text((x + 6, y + 3), n, fill='white', font=fonte)
    b.save(D + 'pecas.jpg', quality=88); print(D + 'pecas.jpg')
print(f'{len(folha)} peças de {W}x{H} em {D}pecas/; pé em {F["pe"]}')
