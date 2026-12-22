# Mediciones de imagen y audio de un video (las mismas para las referencias y para el nuestro).
import subprocess, re
import numpy as np
def cuadros(ff, p, w, h):
    b = subprocess.run([ff, '-v', 'error', '-i', p, '-vf', f'fps=30,scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, h, w, 3)
def mide(ff, p, solo_cortes=False):
    F = cuadros(ff, p, 216, 384).astype(np.float32); g = F.mean(3); d = np.abs(np.diff(g, axis=0)).mean((1, 2)); racha = m = donde = 0
    for i, x in enumerate(d < .25):
        racha = racha + 1 if x else 0
        if racha > m: m, donde = racha, i
    # un gesto rápido dura 3 o 4 cuadros y no es corte: se pide un salto grande y se unen los que están a menos de 6 cuadros
    crudos = [i + 1 for i in range(len(d)) if d[i] > 28 and d[i] > 2.6 * np.median(d[max(0, i - 8):i + 9])]
    cortes = [c for k, c in enumerate(crudos) if k == 0 or c - crudos[k - 1] > 6]
    if solo_cortes: return cortes
    q = np.diff([0] + cortes + [len(g)]) / 30; mx, mn = F.max(3), F.min(3)
    e = subprocess.run([ff, '-hide_banner', '-nostats', '-i', p, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode('utf8', 'ignore'); e = e[e.rfind('Summary:'):]; k = lambda r: float(re.search(r, e).group(1))
    x = np.frombuffer(subprocess.run([ff, '-v', 'error', '-i', p, '-ac', '1', '-ar', '22050', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    import librosa; on = librosa.onset.onset_detect(y=x, sr=22050, units='time', delta=.06)
    return dict(duracion_s=round(len(g) / 30, 1), movimiento_mediano=round(float(np.median(d)), 2), quieto_max_s=round(m / 30, 2), quieto_en_s=round(donde / 30, 1), cortes=len(cortes), plano_mediano_s=round(float(np.median(q)), 2), plano_max_s=round(float(q.max()), 2), saturacion=round(float(((mx - mn) / np.maximum(mx, 1)).mean() * 100)), brillo=round(float(mx.mean() / 2.55)), vacios=[i for i in range(len(g)) if g[i][90:280].std() < 9],
        lufs=k(r'I:\s+(-?[\d.]+)'), lra=k(r'LRA:\s+(-?[\d.]+)'), pico_dbtp=k(r'Peak:\s+(-?[\d.]+)'), ataques_por_s=round(len(on) * 22050 / len(x), 2), cortes_con_golpe=round(float(np.mean([np.min(np.abs(on - c / 30)) < .12 for c in cortes])), 2) if cortes and len(on) else None)
