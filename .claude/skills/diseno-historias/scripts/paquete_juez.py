# Paquete para el revisor ciego. python paquete_juez.py <ffmpeg> <carpeta salida> <orden, p. ej. 2,0,1> <video0> <video1> ...
# El mismo material para todos, con nombres A, B, C en el orden dado: 12 cuadros a 1080x1920, hojas con 1 cuadro por segundo,
# 5 tiras de 12 cuadros consecutivos en los picos de movimiento y 3 en puntos fijos (20, 50 y 80 %), y mediciones.json.
import sys, os, json, subprocess, numpy as np
from PIL import Image, ImageDraw
from importlib import util
ff, out, orden = os.path.abspath(sys.argv[1]), sys.argv[2], [int(x) for x in sys.argv[3].split(',')]; V = [sys.argv[4:][i] for i in orden]
def lee(p, w, h):
    b = subprocess.run([ff, '-v', 'error', '-i', p, '-vf', f'fps=30,scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, h, w, 3)
def hoja(L, col, w, h, et, sal):
    S = Image.new('RGB', (col * w, -(-len(L) // col) * h)); d = ImageDraw.Draw(S)
    for i, f in enumerate(L): x, y = (i % col) * w, (i // col) * h; S.paste(Image.fromarray(f), (x, y)); d.text((x + 6, y + 6), et[i], fill='yellow')
    S.save(sal, quality=92)
for nom, p in zip('ABCDEF', V):
    d = f'{out}/{nom}'; os.makedirs(d, exist_ok=True); F = lee(p, 270, 480); n = len(F)
    for i in range(12):
        t = (i + .55) / 12 * n / 30
        subprocess.run([ff, '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', p, '-frames:v', '1', '-vf', 'scale=1080:1920:flags=lanczos', '-update', '1', '-q:v', '3', f'{d}/grande{i + 1:02d}_{t:05.1f}s.jpg'])
    idx = list(range(8, n, 30))
    for k in range(0, len(idx), 20): L = idx[k:k + 20]; hoja([F[i] for i in L], 7, 270, 480, [f'{i / 30:.1f}s' for i in L], f'{d}/hoja_{L[0] / 30:02.0f}a{L[-1] / 30:02.0f}s.jpg')
    hoja([F[i] for i in range(0, 48, 4)], 6, 270, 480, [f'{i / 30:.2f}s' for i in range(0, 48, 4)], f'{d}/gancho_primeros_1.6s.jpg')
    m = np.abs(np.diff(F[:, ::8, ::8].astype(np.float32).mean(3), axis=0)).mean((1, 2)); mv = np.convolve(np.where(m > 14, 0, m), np.ones(10) / 10, 'same'); u = []
    while len(u) < 5: c = int(np.argmax(mv)); u.append(c); mv[max(0, c - n // 12):c + n // 12] = -1
    for j, c in enumerate(sorted(u) + [int(n * q) for q in (.2, .5, .8)]):
        a = max(0, min(n - 12, c - 6)); hoja([F[a + i] for i in range(12)], 6, 270, 480, [f'{(a + i) / 30:.2f}s' for i in range(12)], f"{d}/tira{j + 1}_{'pico' if j < 5 else 'fija'}_{a / 30:04.1f}s.jpg")
sp = util.spec_from_file_location('m', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'medir.py')); M = util.module_from_spec(sp); sp.loader.exec_module(M)
json.dump({n: M.mide(ff, p) for n, p in zip('ABCDEF', V)}, open(out + '/mediciones.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
