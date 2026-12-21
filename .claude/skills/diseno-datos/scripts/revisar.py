# Pruebas que bloquean + material para el revisor. python revisar.py <ffmpeg> <video> <carpeta> [referencia]
# Sale con código 2 si algo bloquea.
import sys, json, subprocess, re, os
import numpy as np
from PIL import Image, ImageDraw
ff, video, dv, ref = sys.argv[1], sys.argv[2], sys.argv[3], (sys.argv[4] if len(sys.argv) > 4 else '')
def cuadros(p, w, h, extra=''):
    b = subprocess.run([ff, '-v', 'error', '-i', p, '-vf', f'{extra}scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, h, w, 3)
def movimiento(p):
    g = cuadros(p, 48, 85).astype(np.float32).mean(3); d = np.abs(np.diff(g, axis=0)).mean((1, 2)); q = d < 0.12
    racha = m = 0; donde = 0
    for i, x in enumerate(q):
        racha = racha + 1 if x else 0
        if racha > m: m, donde = racha, i
    cortes = [i + 1 for i in range(len(d)) if d[i] > 14 and d[i] > 3 * np.median(d[max(0, i - 8):i + 9])]
    vac = [i for i in range(len(g)) if g[i][20:62].std() < 5]
    return dict(mediana=round(float(np.median(d)), 3), continuidad_03=round(float((d >= .3).mean()), 3), quieto_max_s=round(m / 30, 2), quieto_en_s=round(donde / 30, 2), cortes=cortes, vacios=vac, cuadros=len(g))
def audio(p, cortes):
    e = subprocess.run([ff, '-hide_banner', '-nostats', '-i', p, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; e = e[e.rfind('Summary:'):]
    g = lambda r: float(re.search(r, e).group(1))
    x = np.frombuffer(subprocess.run([ff, '-v', 'error', '-i', p, '-ac', '1', '-ar', '22050', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    import librosa
    on = librosa.onset.onset_detect(y=x, sr=22050, units='time', delta=.06); bpm, bt = librosa.beat.beat_track(y=x, sr=22050, units='time')
    cerca = lambda L, u: round(float(np.mean([np.min(np.abs(L - c / 30)) < u for c in cortes])), 2) if len(cortes) and len(L) else None
    r = [20 * np.log10(np.sqrt(np.mean(x[i:i + 2205] ** 2)) + 1e-9) for i in range(0, len(x) - 2205, 2205)]
    return dict(lufs=g(r'I:\s+(-?[\d.]+)'), lra=g(r'LRA:\s+(-?[\d.]+)'), pico_dbtp=g(r'Peak:\s+(-?[\d.]+)'), bpm=round(float(np.atleast_1d(bpm)[0]), 1), ataques_por_s=round(len(on) / (len(x) / 22050), 2), cortes_en_pulso_70ms=cerca(bt, .07), cortes_con_golpe_100ms=cerca(on, .1), rms_p10_50_90=[round(float(np.percentile(r, q)), 1) for q in (10, 50, 90)], silencios_s=round(sum(q < -50 for q in r) * .1, 1))
m = movimiento(video); a = audio(video, m['cortes']); rj = json.load(open(dv + '/render.json')); plan = json.load(open(dv + '/plan.json', encoding='utf8'))
falla = []
if rj.get('latidos', 0) < rj['cuadros'] * .98: falla.append(f"la revisión de texto solo corrió en {rj.get('latidos', 0)} de {rj['cuadros']} cuadros")
for k, q in rj.get('qa', {}).items():
    if len(q['cuadros']) >= 3: falla.append(f"{k} · {len(q['cuadros'])} cuadros desde {min(q['cuadros'])} · {q['ej']}")
if m['vacios']: falla.append(f"cuadros vacíos: {m['vacios'][:10]}")
if m['quieto_max_s'] > 1.2: falla.append(f"{m['quieto_max_s']} s sin movimiento en {m['quieto_en_s']} s")
if a['pico_dbtp'] > -1: falla.append(f"pico {a['pico_dbtp']} dBTP")
J = dict(bloquea=falla, movimiento={k: v for k, v in m.items() if k != 'vacios'}, audio=a, render_s=rj['render_s'], total_s=round(rj['total_s'], 2), voz=plan['conVoz'])
if os.path.exists(dv + '/stems/voz.wav'):
    lu = lambda f: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run([ff, '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
    J['audio']['voz_sobre_musica_lu'] = round(lu(dv + '/stems/voz.wav') - lu(dv + '/stems/musica.wav'), 1)
json.dump(J, open(dv + '/pruebas.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
# hoja de contacto: 1 cuadro por segundo
def hoja(p, salida, cada=30, w=216, col=11):
    F = cuadros(p, w, w * 16 // 9, f"select='not(mod(n\\,{cada}))',setpts=N/30/TB,") if False else cuadros(p, w, w * 16 // 9)[::cada]
    h = w * 16 // 9; S = Image.new('RGB', (col * w, -(-len(F) // col) * h))
    for i, f in enumerate(F): S.paste(Image.fromarray(f), ((i % col) * w, (i // col) * h))
    S.save(salida, quality=90)
hoja(video, dv + '/hoja.jpg')
if ref: subprocess.run([ff, '-v', 'error', '-y', '-i', ref, '-i', video, '-filter_complex', '[0:v]scale=720:1280,setsar=1[a];[1:v]scale=720:1280,setsar=1[b];[a][b]hstack=shortest=1', '-map', '1:a', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', dv + '/lado-a-lado.mp4'], check=True)
print(json.dumps(J, ensure_ascii=False, indent=1)); sys.exit(2 if falla else 0)
