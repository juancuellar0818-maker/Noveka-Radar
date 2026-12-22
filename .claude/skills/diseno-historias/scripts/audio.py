# Pista de audio de una historia: música por acto (con fundidos), ambientes y un efecto por acción.
#   python audio.py <ffmpeg> <carpeta historia> <carpeta salida> <carpeta assets/audio>
# Lee historia.json (musica), efectos.json (lista de golpes con ancla) y plan.json. Escribe mezcla.wav, el MP4 final y licencias.json.
# Los sonidos "s:" se sintetizan aquí con fórmulas (son propios); los demás salen de la biblioteca con licencia (manifest.json).
import sys, json, subprocess, os, re
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
ff, dh, out, lib = sys.argv[1:5]; ff = os.path.abspath(ff)
H = json.load(open(dh + '/historia.json', encoding='utf8')); E = json.load(open(dh + '/efectos.json', encoding='utf8')); P = json.load(open(out + '/plan.json', encoding='utf8')); M = json.load(open(lib + '/manifest.json', encoding='utf8'))
N = int(P['total'] * SR); T = {t['id']: t for t in P['tomas']}; ids = {x['id']: x for x in M['musica'] + M['sfx']}; usados = {}
rng = np.random.default_rng(H.get('semilla', 1))
t_ = lambda d: np.arange(int(d * SR)) / SR
def filtro(x, a, b=None):
    s = butter(2, [a, b], 'band', fs=SR, output='sos') if a and b else butter(2, a or b, 'high' if a else 'low', fs=SR, output='sos'); return sosfilt(s, x)
ruido = lambda d: rng.standard_normal(int(d * SR))
env = lambda t, a, d: np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
def modos(d, L): t = t_(d); return sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / dd) for i, (f, a, dd) in enumerate(L))
def grave(f0, f1, d, k=0.05): t = t_(d); f = f1 + (f0 - f1) * np.exp(-t / k); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.3))
def paso(): return grave(150, 70, .14, .02) * .7 + filtro(ruido(.14), 700, 3000) * env(t_(.14), .002, .018) * .5
def toc(): return modos(.3, [(196, 1, .05), (412, .6, .03), (890, .35, .02), (1510, .2, .012)]) + filtro(ruido(.3), 900, 5000) * env(t_(.3), .001, .006)
def toc_reja(): x = toc(); r = filtro(ruido(.55), 1800, 7000) * env(t_(.55), .004, .09) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 47 * t_(.55)))) * .35; r[:len(x)] += x * 1.1; return r + modos(.55, [(523, .3, .12), (1190, .2, .1), (2040, .12, .07)])
def moneda(k=0): f = [2350, 2790, 3140][k % 3]; return modos(.5, [(f, 1, .09), (f * 1.51, .6, .07), (f * 2.63, .4, .05), (f * 3.9, .2, .03)]) * .5
def monedas():
    x = np.zeros(int(1.5 * SR))
    for i, a in enumerate([0, .07, .15, .42, .5, .58, .8, .86]): m = moneda(i) * (.9 ** i); j = int(a * SR); x[j:j + len(m)] += m
    return x
def plancha(d):
    x = filtro(ruido(d), 3200, 11000) * .16 + filtro(ruido(d), 900, 2600) * .05
    for _ in range(int(d * 34)): j = rng.integers(0, len(x) - 900); x[j:j + 900] += filtro(rng.standard_normal(900), 2500, 12000) * np.exp(-np.arange(900) / 90) * rng.uniform(.15, .8)
    return x * (0.85 + 0.15 * np.sin(2 * np.pi * .7 * t_(d)[:len(x)]))
def siseo(): t = t_(1.0); return filtro(ruido(1.0), 2600, 12000) * env(t, .02, .3) * .9
def reja(d, sube):
    t = t_(d); r = 16 + 14 * (t / d if sube else 1 - t / d); ph = np.cumsum(r) / SR; g = np.exp(-(ph % 1) * 5)
    x = filtro(ruido(d), 700, 6500) * g * .8 + modos(d, [(310, .1, 9), (742, .08, 9), (1630, .05, 9)]) * g; x = x[:len(t)] * np.minimum(1, t / .05); f = golpe(.55); y = np.zeros(len(x) + len(f) // 2); y[:len(x)] = x; y[-len(f):] += f * (0.5 if sube else 1.1); return y
def golpe(d=.5): return grave(170, 44, d, .03) + filtro(ruido(d), 250, 2200) * env(t_(d), .002, .035) * .6
def plop(): t = t_(.35); return grave(230, 80, .35, .03) * .9 + filtro(ruido(.35), 500, 2600) * env(t, .003, .03) * .5
def papel():
    x = np.zeros(int(.4 * SR))
    for a, g in ((0, 1), (.06, .5), (.17, .8)): b = filtro(ruido(.09), 1800, 9000) * env(t_(.09), .002, .02) * g; j = int(a * SR); x[j:j + len(b)] += b
    return x
def desliza(): t = t_(.5); return filtro(ruido(.5), 500, 3800) * np.sin(np.pi * np.minimum(1, t / .42)) ** 2 * .55
def filo(): t = t_(.9); return modos(.9, [(3100, .5, .25), (4720, .4, .2), (6980, .3, .15)]) * np.minimum(1, t / .08) + filtro(ruido(.9), 5000, 14000) * np.sin(np.pi * np.minimum(1, t / .25)) * .3
def tajo(): x = golpe(.6); s = filtro(ruido(.6), 2200, 9000) * env(t_(.6), .004, .03); return x * 1.2 + s
def bus(): t = t_(1.6); e = np.exp(-((t - .5) / .38) ** 2); f = 92 - 16 * np.tanh((t - .5) * 5); m = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); return (filtro(m, None, 500) * .5 + filtro(ruido(1.6), 150, 2600) * .5) * e
def clic_luz(): return modos(.12, [(1300, .6, .01), (2600, .5, .008), (240, .8, .02)]) + filtro(ruido(.12), 2000) * env(t_(.12), .001, .004)
def boing(a=380, b=760): t = t_(.28); f = a + (b - a) * (t / .28) ** .6 + 40 * np.sin(2 * np.pi * 28 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, .008, .1) * .6
def triste():
    x = np.zeros(int(1.2 * SR))
    for i, f in enumerate((392, 349, 311)): t = t_(.42); n = (np.sin(2 * np.pi * f * t + .25 * np.sin(2 * np.pi * 5 * t)) + .3 * np.sin(4 * np.pi * f * t)) * env(t, .02, .16); j = int(i * .24 * SR); x[j:j + len(n)] += n[:len(x) - j]
    return x * .45
def campana(L=(1046, 1318, 1568)):
    x = np.zeros(int(1.6 * SR))
    for i, f in enumerate(L): n = modos(1.2, [(f, 1, .32), (f * 2.76, .35, .12), (f * 5.4, .12, .05)]); j = int(i * .085 * SR); x[j:j + len(n)] += n[:len(x) - j]
    return x * .35
def mordida():
    x = np.zeros(int(.5 * SR))
    for a in (0, .035, .07, .22, .26): b = filtro(ruido(.04), 900, 6000) * env(t_(.04), .001, .009); j = int(a * SR); x[j:j + len(b)] += b * rng.uniform(.5, 1)
    return x
def corazon(): x = np.zeros(int(.6 * SR)); a = grave(90, 48, .25, .03); x[:len(a)] += a; j = int(.2 * SR); x[j:j + len(a)] += a * .7; return x
def ladrido(): t = t_(.2); f = 520 * np.exp(-((t - .06) / .09) ** 2) + 240; s = np.cumsum(f) / SR; return filtro((2 * (s % 1) - 1) * env(t, .012, .06), 350, 2600) * .8
SINT = {k: v for k, v in globals().items() if callable(v) and k not in ('filtro',)}
def lee(p, desde=0, dur=None):
    a = [ff, '-v', 'error'] + (['-ss', str(desde)] if desde else []) + (['-t', str(dur)] if dur else []) + ['-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def rms(x): y = np.abs(x); return np.sqrt(np.mean(x[y > y.max() * .02] ** 2)) + 1e-9
mus = np.zeros((N, 2)); amb = np.zeros((N, 2)); fx = np.zeros((N, 2)); g = lambda db: 10 ** (db / 20)
def cuadro(e): t = T[e['toma']]; q = e.get('en', 0); return t['ini'] + (t['a'][q] if isinstance(q, str) else q) + e.get('mas', 0)
# música por acto: cada pista entra en un golpe fuerte y se funde con la siguiente
A = H['musica']; ini = [cuadro({'toma': m['desde'], 'en': m.get('en', 0), 'mas': m.get('mas', 0)}) / 30 for m in A] + [P['total']]
for i, m in enumerate(A):
    r = ids[m['id']]; usados[m['id']] = r; a, b = ini[i], ini[i + 1] - m.get('silencio', 0); fin = m.get('funde', .45); x = lee(f"{lib}/{r['archivo']}", m.get('segundo', 0), b - a + fin); x *= g(-20 + m.get('db', 0)) / rms(x)
    n = len(x); e = np.ones(n); k = int(m.get('entra', .05) * SR); e[:k] = np.linspace(0, 1, k); k = int(min(fin if i < len(A) - 1 else 1.6, n / SR) * SR); e[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)); j = int(a * SR); q = min(n, N - j); mus[j:j + q] += (x * e[:, None])[:q]
sala = rng.standard_normal((int(.5 * SR), 2)) * np.exp(-np.arange(int(.5 * SR)) / SR / .11)[:, None]; sala /= np.sqrt((sala ** 2).sum(0))
for e in E['golpes']:
    n = e['s']
    if n.startswith('s:'): x = SINT[n[2:]](*e.get('args', [])); x = np.stack([x, x], 1)
    else: r = ids[n]; usados[n] = r; x = lee(f"{lib}/{r['archivo']}", e.get('segundo', 0), e.get('dur'))
    x = x / (np.abs(x).max() + 1e-9) * g(-7 + e.get('db', 0)); p = e.get('pan', 0); x = x * [min(1, 1 - p), min(1, 1 + p)]
    if e.get('dur'): k = int(.12 * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    if e.get('sala', .12): x = np.vstack([x, np.zeros((int(.4 * SR), 2))]); x += np.stack([fftconvolve(x[:, c], sala[:, c])[:len(x)] for c in (0, 1)], 1) * e.get('sala', .12)
    j = int(cuadro(e) / 30 * SR); q = min(len(x), N - j)
    if q > 0: fx[j:j + q] += x[:q]
# todo corte cae con un golpe: a los que no tienen efecto en 3 cuadros se les pone uno suave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import medir
gs = [cuadro(e) for e in E['golpes'] if e.get('db', 0) > -5]; cs = medir.mide(ff, f"{out}/{H['id']}-mudo.mp4", True); nc = 0
for i, c in enumerate(cs):
    if min([abs(c - q) for q in gs] or [99]) <= 3: continue
    x = golpe(.3)[:int(.3 * SR)] * .55; w = filtro(ruido(.3), 600, 5200) * env(t_(.3), .012, .05) * .8; x = x + w[:len(x)]; x = x / np.abs(x).max() * g(-4); j = int(c / 30 * SR); q = min(len(x), N - j); fx[j:j + q] += np.stack([x, x], 1)[:q]; nc += 1
for e in E['ambientes']:
    a, b = T[e['de']]['ini'] / 30, T[e['a']]['fin'] / 30; a += e.get('mas', 0) / 30; d = b - a
    if e['s'].startswith('s:'): x = SINT[e['s'][2:]](d); x = np.stack([x, np.roll(x, 311)], 1)
    else: r = ids[e['s']]; usados[e['s']] = r; x = lee(f"{lib}/{r['archivo']}", 0, d); x = np.vstack([x] * (int(d * SR) // max(1, len(x)) + 1))[:int(d * SR)]
    x = x * g(-32 + e.get('db', 0)) / rms(x); k = int(.2 * SR); x[:k] *= np.linspace(0, 1, k)[:, None]; x[-k:] *= np.linspace(1, 0, k)[:, None]; j = int(a * SR); q = min(len(x), N - j); amb[j:j + q] += x[:q]
# la música cede un poco cuando golpea un efecto
s = np.abs(fx).max(1); w = int(.012 * SR); s = np.convolve(s, np.ones(w) / w, 'same'); c = np.zeros(N); v = 0.; al, re_ = np.exp(-1 / (.008 * SR)), np.exp(-1 / (.18 * SR)); paso_ = 32
sb = s[::paso_]; cb = np.zeros(len(sb)); a1, r1 = al ** paso_, re_ ** paso_
for i, z in enumerate(sb): k = a1 if z > v else r1; v = k * v + (1 - k) * z; cb[i] = v
c = np.interp(np.arange(N), np.arange(len(sb)) * paso_, cb); mus *= (1 / (1 + 1.5 * c))[:, None]
# voz: pulida, por delante de todo; música y efectos ceden mientras habla
os.makedirs(out + '/stems', exist_ok=True); voz = np.zeros((N, 2)); fv = out + '/voz/voz.wav'
if P['conVoz']:
    fl = 'highpass=f=80,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=2'
    v0 = np.frombuffer(subprocess.run([ff, '-v', 'error', '-i', fv, '-af', fl, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)[:N]
    v0 = v0 * g(-15) / rms(v0); voz[:len(v0)] = v0[:, None]; w = int(.09 * SR); h = np.convolve((np.abs(voz[:, 0]) > g(-38)).astype(float), np.ones(2 * w) / w, 'same').clip(0, 1); h = np.convolve(h, np.hanning(w) / np.hanning(w).sum(), 'same')
    mus *= g(-15 * h)[:, None]; amb *= g(-6 * h)[:, None]; fx *= g(-6 * h)[:, None]
mz = mus + amb + fx + voz
def escribe(p, x): subprocess.run([ff, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', p], input=np.clip(x, -1, 1).astype(np.float32).tobytes(), check=True)
def mide(x):
    e = subprocess.run([ff, '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode('utf8', 'ignore'); e = e[e.rfind('Summary:'):]; return [float(re.search(q, e).group(1)) for q in (r'I:\s+(-?[\d.]+)', r'LRA:\s+(-?[\d.]+)', r'Peak:\s+(-?[\d.]+)')]
def limita(x, techo=.80):
    p = np.abs(x).max(1); w = int(.004 * SR); q = p.reshape(-1) ; from_ = np.maximum.reduce([np.roll(q, k) for k in range(-w, w + 1, 8)]); gn = np.minimum(1, techo / np.maximum(from_, 1e-6)); gn = np.convolve(gn, np.ones(w) / w, 'same'); y = x * gn[:, None]; return np.clip(y, -techo - .02, techo + .02)
for _ in range(4): I = mide(mz)[0]; mz = limita(mz * g(-14.2 - I))
escribe(out + '/mezcla.wav', mz)
if P['conVoz']: escribe(out + '/stems/voz.wav', voz); z = h > .9; print('voz sobre música:', round(20 * np.log10(np.sqrt(np.mean(voz[z] ** 2)) / np.sqrt(np.mean(mus[z] ** 2))), 1), 'dB | voz sobre todo lo demás:', round(20 * np.log10(np.sqrt(np.mean(voz[z] ** 2)) / np.sqrt(np.mean((mus + amb + fx)[z] ** 2))), 1), 'dB')
for k, x in (('musica', mus), ('efectos', fx), ('ambiente', amb)): escribe(f'{out}/stems/{k}.wav', x)
fin = f"{out}/{H['id']}.mp4"; subprocess.run([ff, '-v', 'error', '-y', '-i', f"{out}/{H['id']}-mudo.mp4", '-i', out + '/mezcla.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', fin], check=True)
json.dump([{k: r.get(k) for k in ('id', 'titulo', 'creador', 'licencia', 'atribucion', 'url')} for r in usados.values()] + [{'id': 'sintetizados', 'creador': 'Noveka (scripts/audio.py)', 'licencia': 'propia'}], open(out + '/licencias.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('LUFS, LRA, pico:', mide(mz), '|', len(E['golpes']), 'efectos y', nc, 'golpes de corte'); print(fin)
