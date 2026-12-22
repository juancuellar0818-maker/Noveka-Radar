# Pruebas que bloquean + material de entrega. python revisar.py <ffmpeg> <video> <carpeta> [refA refB antA antB]
# Sale con código 2 si algo bloquea.
import sys, json, subprocess, re, os
import numpy as np
from PIL import Image, ImageDraw
ff, video, dv = sys.argv[1:4]; ff = os.path.abspath(ff); otros = sys.argv[4:]
import medir
cuadros = lambda p, w, h: medir.cuadros(ff, p, w, h)
mide = lambda p: medir.mide(ff, p)
m = mide(video); rj = json.load(open(dv + '/render.json')); plan = json.load(open(dv + '/plan.json', encoding='utf8')); falla = []
if rj.get('latidos', 0) < rj['cuadros'] * .98: falla.append(f"la revisión solo corrió en {rj.get('latidos', 0)} de {rj['cuadros']} cuadros")
for k, q in rj.get('qa', {}).items():
    if len(q['cuadros']) >= 6: falla.append(f"{k} · {len(q['cuadros'])} cuadros desde {min(q['cuadros'])} · {q['ej']}")
if m['vacios']: falla.append(f"cuadros vacíos: {m['vacios'][:10]}")
if m['quieto_max_s'] > 1: falla.append(f"{m['quieto_max_s']} s quieto en {m['quieto_en_s']} s")
if m['pico_dbtp'] > -1: falla.append(f"pico {m['pico_dbtp']} dBTP")
if abs(m['lufs'] + 14) > 1: falla.append(f"{m['lufs']} LUFS (meta -14)")
if plan['modo'] == 'b' and plan['marca'] > .15: falla.append('la marca pasa de 15 %')
J = dict(bloquea=falla, nuestro=m, marca=plan['marca'], render_s=rj['render_s'], voz=plan['conVoz'], otros={os.path.basename(p): {k: v for k, v in mide(p).items() if k != 'vacios'} for p in otros})
json.dump(J, open(dv + '/pruebas.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
F = cuadros(video, 180, 320)[::30]; c = 10; S = Image.new('RGB', (c * 180, -(-len(F) // c) * 320))
for i, f in enumerate(F): S.paste(Image.fromarray(f), ((i % c) * 180, (i // c) * 320))
S.save(dv + '/hoja.jpg', quality=90)
def lado(a, nom, ea, eb):
    f = "[0:v]scale=540:960,setsar=1,fps=30[a];[1:v]scale=540:960,setsar=1,fps=30[b];[a][b]hstack=shortest=1"
    subprocess.run([ff, '-v', 'error', '-y', '-i', a, '-i', video, '-filter_complex', f, '-map', '1:a', '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', f'{dv}/lado-{nom}.mp4'], check=True)
def comparada(L):
    w = 200; h = 356; n = 8; S = Image.new('RGB', (n * w, len(L) * h)); 
    for r, p in enumerate(L):
        G = cuadros(p, w, h)
        for i in range(n): S.paste(Image.fromarray(G[int((i + .4) / n * len(G))]), (i * w, r * h))
        ImageDraw.Draw(S).text((6, r * h + 6), os.path.basename(p), fill='yellow')
    S.save(dv + '/comparada.jpg', quality=90)
if otros:
    for p in otros: lado(p, os.path.splitext(os.path.basename(p))[0], '', '')
    comparada(otros[:2] + [video] + otros[2:])
print(json.dumps(J, ensure_ascii=False, indent=1)); sys.exit(2 if falla else 0)
