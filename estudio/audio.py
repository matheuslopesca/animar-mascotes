# Ferramentas de som usadas por encaixar.py e som.py. Só numpy e ffmpeg.
import subprocess as sp, wave, numpy as np
SR = 48000
def le(arq):
    r = sp.run(['ffmpeg', '-v', 'error', '-i', arq, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)
def grava(arq, x):
    x = np.clip(x, -1, 1); x = x[:, None] if x.ndim == 1 else x
    with wave.open(arq, 'wb') as w: w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
def faixa(x, a=0, z=1e9):  # deixa passar de a até z Hz, com bordas suaves
    n = len(x) * 2; F = np.fft.rfftfreq(n, 1 / SR); g = np.ones(len(F))
    if a: g *= 1 / np.sqrt(1 + (a / np.maximum(F, 1e-3)) ** 4)
    if z < SR / 2: g *= 1 / np.sqrt(1 + (F / z) ** 4)
    return np.fft.irfft(np.fft.rfft(x, n) * g, n)[:len(x)]
