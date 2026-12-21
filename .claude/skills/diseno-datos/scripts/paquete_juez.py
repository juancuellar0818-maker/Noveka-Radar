# Paquete para el revisor ciego. python paquete_juez.py <ffmpeg> <videoX> <videoY> <carpeta> [t1x,t2x,.. t1y,t2y,..]
# Mismo material para los dos: 12 cuadros a 1080x1920, hojas a 360 px, y 5 tiras de 12 cuadros consecutivos en los picos de movimiento.
import sys, os, subprocess, numpy as np
from PIL import Image
ff, A, B, out = sys.argv[1:5]
def lee(p, w, h):
    b = subprocess.run([ff, '-v', 'error', '-i', p, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, h, w, 3)
for nom, p in (('X', A), ('Y', B)):
    d = f'{out}/{nom}'; os.makedirs(d, exist_ok=True); F = lee(p, 360, 640); n = len(F)
    g = F[:, ::8, ::8].astype(np.float32).mean(3); m = np.abs(np.diff(g, axis=0)).mean((1, 2))
    for i in range(12):
        t = (i + .55) / 12 * n / 30
        subprocess.run([ff, '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', p, '-frames:v', '1', '-vf', 'scale=1080:1920:flags=lanczos', '-update', '1', f'{d}/full{i + 1:02d}_{t:05.1f}s.png'])
    idx = np.linspace(5, n - 5, 36).astype(int)
    for k in range(3):
        S = Image.new('RGB', (6 * 360, 2 * 640))
        for i, f in enumerate(idx[k * 12:k * 12 + 12]): S.paste(Image.fromarray(F[f]), ((i % 6) * 360, (i // 6) * 640))
        S.save(f'{d}/hoja360_{k + 1}_{idx[k*12]/30:.0f}a{idx[k*12+11]/30:.0f}s.jpg', quality=92)
    mv = np.convolve(np.where(m > 14, 0, m), np.ones(10) / 10, 'same'); usados = []
    while len(usados) < 5:
        c = int(np.argmax(mv)); usados.append(c); mv[max(0, c - n // 12):c + n // 12] = -1
    for j, c in enumerate(sorted(usados)):
        a = max(0, min(n - 12, c - 6)); S = Image.new('RGB', (6 * 360, 2 * 640))
        for i in range(12): S.paste(Image.fromarray(F[a + i]), ((i % 6) * 360, (i // 6) * 640))
        S.save(f'{d}/tira{j + 1}_{a / 30:.1f}s.jpg', quality=92)
