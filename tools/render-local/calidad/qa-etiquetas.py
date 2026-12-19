"""QA de etiquetas 3D: cada punto de ancla debe caer dentro de la parte que nombra.
Entrada: carpeta con pares cuadro-<f>-punto.png / cuadro-<f>-limpio.png y esperado.json
({texto: {"codigo": int, "regla": "tono"|"presente"|"oscuro"|"claro", "tono": [h0, h1]}}).
Salida: JSON con cada etiqueta vista, el color muestreado alrededor del ancla y si pasa."""
import sys, json, glob, os, colorsys
import numpy as np
from PIL import Image

carpeta = sys.argv[1]
esperado = json.load(open(os.path.join(carpeta, "esperado.json"), encoding="utf8"))
por_codigo = {v["codigo"]: k for k, v in esperado.items()}
res = []
for fp in sorted(glob.glob(os.path.join(carpeta, "cuadro-*-punto.png"))):
    f = int(os.path.basename(fp).split("-")[1])
    a = np.asarray(Image.open(fp).convert("RGB")).astype(int)
    b = np.asarray(Image.open(fp.replace("-punto", "-limpio")).convert("RGB")).astype(float)
    # Calibración: la tira de arriba trae cada código tal como el navegador lo pintó (perfil de color incluido).
    codigos = sorted(por_codigo)
    calib = {c: a[16, 18 + i * 24].astype(float) for i, c in enumerate(codigos)}
    m = (a[..., 0] > 150) & (a[..., 1] < 90) & (a[..., 2] > 25)
    m[:40, :] = False
    ys, xs = np.nonzero(m)
    vistos = {}
    for y, x in zip(ys, xs):
        px = a[y, x].astype(float)
        mejor = min(codigos, key=lambda c: np.abs(calib[c] - px).sum())
        if np.abs(calib[mejor] - px).sum() <= 12: vistos.setdefault(mejor, []).append((x, y))
    for cod, pts in vistos.items():
        if len(pts) < 12: continue
        x, y = np.mean([p[0] for p in pts]), np.mean([p[1] for p in pts])
        x0, y0 = int(max(0, x - 6)), int(max(0, y - 6))
        r, g, bb = (b[y0:y0 + 13, x0:x0 + 13].reshape(-1, 3).mean(0) / 255).tolist()
        h, l, s = colorsys.rgb_to_hls(r, g, bb)
        h *= 360; texto = por_codigo[cod]; e = esperado[texto]; regla = e.get("regla", "presente")
        fondo = np.median(b[::40, ::40].reshape(-1, 3), 0) / 255
        dist_fondo = float(np.abs(np.array([r, g, bb]) - fondo).sum())
        def en_tono(hh, ss, ll):
            h0, h1 = e["tono"]; return (h0 <= hh <= h1 if h0 <= h1 else (hh >= h0 or hh <= h1)) and ss > 0.12 and ll > 0.06
        if regla == "tono":
            ok = en_tono(h, s, l)
            if not ok and l > 0.85:   # luz sobreexpuesta (núcleo de un rayo): se mira el halo alrededor, de 8 a 18 px
                yy, xx = np.mgrid[-18:19, -18:19]; anillo = (np.hypot(yy, xx) >= 8) & (np.hypot(yy, xx) <= 18)
                cy, cx = int(y), int(x); blk = b[max(0, cy - 18):cy + 19, max(0, cx - 18):cx + 19]
                if blk.shape[:2] == anillo.shape:
                    r2, g2, b2 = (blk[anillo].mean(0) / 255).tolist(); h2, l2, s2 = colorsys.rgb_to_hls(r2, g2, b2); ok = en_tono(h2 * 360, s2, l2)
        elif regla == "oscuro": ok = l < 0.22
        elif regla == "claro": ok = l > 0.55
        else: ok = dist_fondo > 0.12 or l > 0.18
        res.append({"cuadro": f, "etiqueta": texto, "ancla_px": [round(x), round(y)], "muestra_rgb": [round(r * 255), round(g * 255), round(bb * 255)], "tono": round(h), "luz": round(l, 2), "sat": round(s, 2), "regla": regla, "ok": bool(ok)})
faltan = [k for k in esperado if k not in {r["etiqueta"] for r in res}]
out = {"ok": all(r["ok"] for r in res) and not faltan, "revisadas": len(res), "fallas": [r for r in res if not r["ok"]], "sin_muestra": faltan, "detalle": res}
json.dump(out, open(os.path.join(carpeta, "qa-etiquetas.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(json.dumps({k: out[k] for k in ["ok", "revisadas", "fallas", "sin_muestra"]}, ensure_ascii=False))
