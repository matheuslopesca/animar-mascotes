# python3 produzir.py <vídeo> [previa]   do roteiro ao MP4. "previa" faz só uma folha de quadros, em segundos.
import sys, os, json, shutil, subprocess as sp, tempfile
os.chdir(os.path.dirname(os.path.abspath(__file__))); v = sys.argv[1]; P = f'videos/{v}/'; roda = lambda *a: sp.run(a, check=True)
for x in ('ffmpeg', 'node'):
    if not shutil.which(x): sys.exit(f'falta instalar: {x}')
try:
    roda(sys.executable, 'encaixar.py', v); M = json.load(open(P + 'out/tempos.json', encoding='utf-8')); tmp = tempfile.mkdtemp()
    if 'previa' in sys.argv[2:]:
        ts = [round(min(M['dur'] - .1, f['t'] + min(.6, f['d'] * .6)), 2) for f in M['falas']] + ([round(M['dur'] - .6, 2)]); roda('node', 'render.cjs', v, tmp, ','.join(map(str, ts))); col = min(6, len(ts)); lin = -(-len(ts) // col)
        roda('ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/%05d.jpg', '-vf', f'scale={1800 // col}:-2,tile={col}x{lin}:padding=6:color=white', '-frames:v', '1', P + 'out/folha.jpg'); print(P + 'out/folha.jpg'); shutil.rmtree(tmp); sys.exit()
    roda(sys.executable, 'som.py', v); roda('node', 'render.cjs', v, tmp); sai = P + 'out/final.mp4'
    roda('ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{tmp}/%05d.jpg', '-i', P + 'out/som.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', sai); shutil.rmtree(tmp); roda(sys.executable, 'conferir.py', v)
except sp.CalledProcessError as e: sys.exit(e.returncode)
