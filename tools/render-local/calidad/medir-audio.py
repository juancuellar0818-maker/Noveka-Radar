"""Medición objetiva del audio de un video de Noveka (no opina: mide).

Uso:
  python -I calidad/medir-audio.py <config.json> <salida.json>

config.json (todo opcional salvo "video"):
  {"id", "video", "voz": ruta voz (como sonó en el video, desde t=0),
   "musica": wav, "vol_musica": 0.12, "sidechain": true,
   "bpm": 90, "cortes": [s...], "sfx": [s...]}

Mide:
  - volumen integrado (LUFS), rango (LRA), pico real (dBTP) del video final (ebur128 de ffmpeg)
  - clipping (muestras >= -0,1 dBFS), silencios (< -50 dBFS por >= 0,3 s)
  - relación voz/música en LU (stems reconstruidos con el mismo filtro de la mezcla, antes de normalizar)
  - bandas donde la música tapa la voz (dB de voz sobre música por banda, mientras habla)
  - efectos por segundo y capas simultáneas
  - sincronía: efectos contra cortes y cortes contra el pulso de la música
  - compatibilidad mono (correlación L/R y pérdida de volumen al sumar a mono)
Usa el ffmpeg del proyecto (ffmpeg-static) y numpy/soundfile/librosa (gratis, locales).
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np
import soundfile as sf

AQUI = os.path.dirname(os.path.abspath(__file__))
FFMPEG = os.path.join(AQUI, "..", "node_modules", "ffmpeg-static", "ffmpeg.exe")
if not os.path.exists(FFMPEG):
    FFMPEG = os.path.join(AQUI, "..", "node_modules", "ffmpeg-static", "ffmpeg")
SR = 48000
TMP = tempfile.mkdtemp(prefix="medir-audio-")


def ff(args):
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", *args], capture_output=True, text=True, encoding="utf8", errors="replace")
    if r.returncode != 0:
        raise RuntimeError(r.stderr[-1500:])
    return r.stderr


def a_wav(src, nombre, filtro=None, canales=2):
    out = os.path.join(TMP, nombre + ".wav")
    args = ["-y", "-i", src]
    if filtro:
        args += ["-af", filtro]
    ff(args + ["-ac", str(canales), "-ar", str(SR), "-c:a", "pcm_f32le", out])
    return out


def ebur(src):
    log = ff(["-i", src, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"])
    s = log[log.rfind("Summary:"):]
    g = lambda pat: float(re.search(pat, s).group(1)) if re.search(pat, s) else None
    return {"lufs": g(r"I:\s+(-?[\d.]+) LUFS"), "lra": g(r"LRA:\s+(-?[\d.]+) LU"), "pico_dbtp": g(r"Peak:\s+(-?[\d.]+) dBFS")}


def lufs_arr(x, nombre):
    p = os.path.join(TMP, nombre + "-seg.wav")
    sf.write(p, x, SR, subtype="FLOAT")
    return ebur(p)["lufs"]


def rms_db(x, win=0.4, hop=0.1):
    w, h = int(win * SR), int(hop * SR)
    if x.ndim > 1:
        x = x.mean(axis=1)
    n = max(1, (len(x) - w) // h + 1)
    v = np.array([np.sqrt(np.mean(x[i * h:i * h + w] ** 2) + 1e-12) for i in range(n)])
    return 20 * np.log10(v), h


def bandas(voz, mus, activo, hop):
    """dB de la voz por encima de la música en cada banda, solo en tramos con voz."""
    bordes = [(125, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000)]
    v = voz.mean(axis=1) if voz.ndim > 1 else voz
    m = mus.mean(axis=1) if mus.ndim > 1 else mus
    idx = np.concatenate([np.arange(i * hop, min(len(v), i * hop + hop)) for i in np.where(activo)[0]]) if activo.any() else np.arange(len(v))
    idx = idx[idx < min(len(v), len(m))]
    def espectro(x):
        n = 8192
        segs = [x[idx[i:i + n]] for i in range(0, len(idx) - n, n)]
        if not segs:
            return None, None
        P = np.mean([np.abs(np.fft.rfft(s * np.hanning(n))) ** 2 for s in segs], axis=0)
        return P, np.fft.rfftfreq(n, 1 / SR)
    Pv, f = espectro(v)
    Pm, _ = espectro(m)
    if Pv is None:
        return {}
    res = {}
    for a, b in bordes:
        k = (f >= a) & (f < b)
        res[f"{a}-{b} Hz"] = round(10 * np.log10((Pv[k].sum() + 1e-12) / (Pm[k].sum() + 1e-12)), 1)
    return res


def main(cfg_path, out_path):
    cfg = json.load(open(cfg_path, encoding="utf8"))
    video = cfg["video"]
    r = {"id": cfg.get("id", os.path.basename(video)), "video": video}

    # 1. Mezcla final
    r.update(ebur(video))
    mix_wav = a_wav(video, "mix")
    mix, _ = sf.read(mix_wav, dtype="float32")
    dur = len(mix) / SR
    r["duracion_s"] = round(dur, 2)
    r["clipping_muestras"] = int((np.abs(mix) >= 10 ** (-0.1 / 20)).sum())
    # silencios
    log = ff(["-i", video, "-af", "silencedetect=noise=-50dB:d=0.3", "-f", "null", "-"])
    ini = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    r["silencios"] = [[round(max(0, a), 2), round(b, 2)] for a, b in zip(ini, fin + [dur] * (len(ini) - len(fin)))]
    # mono
    if mix.ndim > 1 and mix.shape[1] == 2:
        L, R = mix[:, 0], mix[:, 1]
        corr = float(np.corrcoef(L, R)[0, 1]) if L.std() > 0 and R.std() > 0 else 1.0
        mono = ((L + R) / 2)[:, None].repeat(2, axis=1)
        r["mono"] = {"correlacion_lr": round(corr, 3), "perdida_al_sumar_db": round(r["lufs"] - lufs_arr(mono, "mono"), 2)}

    # 2. Stems reconstruidos (mismo filtro que lib/mezcla.mjs, antes de loudnorm)
    voz_p, mus_p = cfg.get("voz"), cfg.get("musica")
    voz = mus = None
    if cfg.get("stem_musica"):  # stems que dejó la mezcla v2 (ya con su procesamiento, antes del máster)
        mus, _ = sf.read(cfg["stem_musica"], dtype="float32")
        mus = mus[:len(mix)]
        if cfg.get("stem_voz"):
            voz, _ = sf.read(cfg["stem_voz"], dtype="float32")
            voz = voz[:len(mix)]
    elif voz_p and os.path.exists(voz_p):
        voz, _ = sf.read(a_wav(voz_p, "voz", f"apad=whole_dur={dur:.3f},atrim=0:{dur:.3f}", 2), dtype="float32")
        voz = voz[:len(mix)]
    if mus is None and mus_p and os.path.exists(mus_p):
        vm = cfg.get("vol_musica", 0.12)
        if voz is not None and cfg.get("sidechain", True):
            out = os.path.join(TMP, "mus-duck.wav")
            ff(["-y", "-i", voz_p, "-stream_loop", "-1", "-i", mus_p, "-filter_complex",
                f"[0:a]apad=whole_dur={dur:.3f},aformat=channel_layouts=stereo,aresample={SR}[g];[1:a]aresample={SR},volume={vm}[m];[m][g]sidechaincompress=threshold=0.02:ratio=12:attack=10:release=450:makeup=1[o]",
                "-map", "[o]", "-t", f"{dur:.3f}", "-c:a", "pcm_f32le", out])
            mus, _ = sf.read(out, dtype="float32")
        else:
            mus, _ = sf.read(a_wav(mus_p, "mus", f"volume={vm}"), dtype="float32")
        mus = mus[:len(mix)]
    if voz is not None and mus is not None:
        dv, hop = rms_db(voz)
        activo = dv > (dv.max() - 30)
        n = min(len(voz), len(mus))
        sel = np.concatenate([np.arange(i * hop, i * hop + hop) for i in np.where(activo)[0]])
        sel = sel[sel < n]
        lv, lm = lufs_arr(voz[sel], "v-act"), lufs_arr(mus[sel], "m-act")
        r["voz_sobre_musica_lu"] = round(lv - lm, 1) if lv is not None and lm is not None else None
        dm, _ = rms_db(mus)
        k = min(len(dm), len(activo))
        sin_voz = ~activo[:k]
        r["ducking_db"] = round(float(np.median(dm[:k][sin_voz]) - np.median(dm[:k][activo[:k]])), 1) if sin_voz.any() and activo.any() else None
        r["bandas_voz_sobre_musica_db"] = bandas(voz[:n], mus[:n], activo, hop)
        r["voz_lufs_pre"] = lv
        # aire muerto: voz callada más de 0,8 s mientras el video sigue
        huecos, cur = [], None
        for i, a in enumerate(activo):
            t = i * hop / SR
            if not a and cur is None:
                cur = t
            if a and cur is not None:
                if t - cur >= 0.8:
                    huecos.append([round(cur, 2), round(t, 2)])
                cur = None
        r["voz_huecos_s"] = huecos

    # 3. Efectos y sincronía
    cortes, sfx = cfg.get("cortes", []), cfg.get("sfx", [])
    if sfx:
        r["sfx_total"] = len(sfx)
        r["sfx_por_segundo"] = round(len(sfx) / dur, 2)
        s = sorted(sfx)
        r["sfx_capas_max"] = max(sum(1 for y in s if x <= y < x + 0.6) for x in s)
        sync = sorted(cfg.get("sfx_sync") or s)
        if cortes and sync:
            off = [min((abs(x - c), x - c) for c in cortes)[1] for x in sync]
            r["sfx_vs_corte_ms"] = {"mediana": round(1000 * float(np.median(off)), 0), "max_abs": round(1000 * float(np.max(np.abs(off))), 0)}
    if cortes and cfg.get("bpm"):
        beat = 60 / cfg["bpm"]
        dif = [abs(((c + beat / 2) % beat) - beat / 2) for c in cortes]
        r["cortes_en_pulso"] = {"bpm": cfg["bpm"], "pct_a_70ms": round(100 * float(np.mean([d <= 0.07 for d in dif])), 0),
                                "desfase_mediano_ms": round(1000 * float(np.median(dif)), 0)}
    if mus_p and os.path.exists(mus_p) and cfg.get("detectar_tempo", True):
        try:
            import librosa
            y, sr = librosa.load(mus_p, sr=22050, mono=True, duration=30)
            tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
            r["tempo_detectado_bpm"] = round(float(np.atleast_1d(tempo)[0]), 1)
        except Exception as e:  # librosa es opcional
            r["tempo_detectado_bpm"] = f"sin librosa: {e.__class__.__name__}"

    json.dump(r, open(out_path, "w", encoding="utf8"), ensure_ascii=False, indent=2)
    print(json.dumps(r, ensure_ascii=False))


if __name__ == "__main__":
    import shutil
    try:
        main(sys.argv[1], sys.argv[2])
    finally:
        shutil.rmtree(TMP, ignore_errors=True)
