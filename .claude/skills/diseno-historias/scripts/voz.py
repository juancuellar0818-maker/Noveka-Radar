# Reparte UNA toma de voz por las tomas del video, sin estirar el audio: solo cambia los silencios entre frases.
#   python voz.py <ffmpeg> <historia> <carpeta voz>   (carpeta: original.mp3 y palabras.txt "inicio fin|inicio fin|...")
# Escribe voz.wav y voz.json. El silencio de cada toma es su "aire" en historia.json; plan.mjs usa la misma cuenta.
import sys, json, subprocess, os
import numpy as np
SR = 44100; ff, dh, dv = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
H = json.load(open(dh + '/historia.json', encoding='utf8')); W = [tuple(map(float, x.split())) for x in open(dv + '/palabras.txt').read().strip().split('|')]
x = np.frombuffer(subprocess.run([ff, '-v', 'error', '-i', dv + '/original.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
# texto.txt: lo que dice la toma. El guion puede quitar frases (no agregar): se salta lo que sobra.
O = open(dv + '/texto.txt', encoding='utf8').read().split(); assert len(O) == len(W), 'texto.txt y palabras.txt no cuadran'
y = np.zeros(int(90 * SR), np.float32); t = 0.; i = 0; J = []
for k, e in enumerate(H['tomas']):
    P = e['texto'].split()
    while i + len(P) <= len(O) and O[i:i + len(P)] != P: i += 1
    assert O[i:i + len(P)] == P, 'la voz no dice: ' + e['texto']
    w = W[i:i + len(P)]; s = t + e.get('antes', .12 if k else .02); d = s - w[0][0]
    a = max(0, w[0][0] - .05, (W[i - 1][1] + w[0][0]) / 2 if i else 0); b = w[-1][1] + .2; b = min(b, (w[-1][1] + W[i + len(P)][0]) / 2) if i + len(P) < len(W) else len(x) / SR
    q = x[int(a * SR):int(b * SR)].copy(); f = int(.008 * SR); q[:f] *= np.linspace(0, 1, f); q[-f:] *= np.linspace(1, 0, f); j = max(0, int((a + d) * SR)); y[j:j + len(q)] += q
    J += [dict(w=p, start=round(u + d, 3), end=round(v + d, 3)) for p, (u, v) in zip(P, w)]; t = w[-1][1] + d + .14 + e.get('aire', .3); i += len(P)
y = y[:int(t * SR)]; subprocess.run([ff, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', dv + '/voz.wav'], input=y.tobytes(), check=True)
json.dump(dict(words=J), open(dv + '/voz.json', 'w', encoding='utf8'), ensure_ascii=False); print(f'voz repartida: {t:.1f} s')
