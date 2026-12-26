# python3 conferir.py <vídeo>   mede o MP4 pronto: tamanho, duração, volume e trechos parados.
import sys, json, re, subprocess as sp
P = f'videos/{sys.argv[1]}/out/'; M = json.load(open(P + 'tempos.json', encoding='utf-8')); a = P + 'final.mp4'
q = json.loads(sp.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration,size', '-of', 'json', a], capture_output=True, text=True, check=True).stdout); v = next(s for s in q['streams'] if s['codec_type'] == 'video'); d = float(q['format']['duration'])
r = sp.run(['ffmpeg', '-i', a, '-af', 'ebur128=peak=true', '-vf', 'freezedetect=n=0.0003:d=1.2', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); pk = float(re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS', r)[-1])
print(f'{a}: {v["width"]}x{v["height"]}, {d:.1f} s, {int(q["format"]["size"]) / 1e6:.1f} MB, {I} LUFS, pico {pk} dBFS'); ruim = []
if (v['width'], v['height']) != (M['largura'], M['altura']): ruim.append('tamanho errado')
if abs(d - M['dur']) > .2: ruim.append(f'duração difere do roteiro ({M["dur"]} s)')
if not any(s['codec_type'] == 'audio' for s in q['streams']): ruim.append('sem áudio')
if not -17 < I < -12: ruim.append('volume fora de -14 LUFS')
if pk > -.5: ruim.append('pico alto demais')
if 'freeze_start' in r: ruim.append('imagem parada em ' + ', '.join(re.findall(r'freeze_start: ([\d.]+)', r)))
print('OK' if not ruim else 'CONFERIR: ' + '; '.join(ruim))
