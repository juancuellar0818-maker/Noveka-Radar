import json
import os
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

import modal
from fastapi import File, Form, Header, HTTPException, UploadFile

app = modal.App("noveka-render")
REMOTION_DIR = "/root/remotion"
SECRET = modal.Secret.from_name("noveka-render")

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install(
        "ffmpeg", "curl", "ca-certificates", "fonts-liberation",
        "libnss3", "libatk-bridge2.0-0", "libgbm1", "libasound2",
        "libxkbcommon0", "libxcomposite1", "libxdamage1", "libxrandr2",
        "libpango-1.0-0", "libcairo2", "fonts-inter",
    )
    .run_commands(
        "curl -fsSL https://deb.nodesource.com/setup_20.x | bash -",
        "apt-get install -y nodejs",
    )
    .pip_install("requests", "fastapi[standard]")
    # Incluye public/lib3d (librería 3D, la genera el PC con tools/render-local) y public/sfx, public/fx.
    # No sube node_modules ni pruebas locales.
    .add_local_dir(
        "remotion", remote_path=REMOTION_DIR, copy=True,
        ignore=["node_modules", "out", "public/audio.*", "public/planos3d", "src/_prueba*"],
    )
    .run_commands(f"cd {REMOTION_DIR} && npm install")
)


def _now():
    return datetime.now(timezone.utc).isoformat()


# Tarifa publicada de Modal para funciones (modal.com/pricing, consultada 2026-12-10):
# CPU USD 0,0000131 por núcleo por segundo y memoria USD 0,00000222 por GiB por segundo.
CPU_NUCLEOS, MEM_GIB = 4, 8
USD_CPU_S, USD_GIB_S = 0.0000131, 0.00000222
# Anuncio Pro: si faltan los planos 3D del PC y aún hay tiempo antes de publicar, se espera.
MARGEN_ESPERA_MIN = 75
PLANOS_POR_ESTILO = {"hook": "gancho", "giro": "giro"}


@app.function(image=image, secrets=[SECRET], cpu=4, memory=8192, timeout=1200)
def render_job(job_id: str):
    import requests

    base = os.environ["SUPABASE_URL"].rstrip("/")
    # Clave sb_secret_: se envía solo en el header apikey, no como Bearer.
    auth = {"apikey": os.environ["SUPABASE_SECRET_KEY"]}

    def get_one(table, params):
        r = requests.get(f"{base}/rest/v1/{table}", params=params, headers=auth, timeout=30)
        r.raise_for_status()
        rows = r.json()
        return rows[0] if rows else None

    def patch_job(fields):
        r = requests.patch(
            f"{base}/rest/v1/video_jobs",
            params={"id": f"eq.{job_id}"},
            headers={**auth, "Content-Type": "application/json"},
            json={**fields, "updated_at": _now()},
            timeout=30,
        )
        r.raise_for_status()

    # Reclamo atómico: solo un contenedor toma el job aunque el webhook se dispare dos veces.
    claim = requests.patch(
        f"{base}/rest/v1/video_jobs",
        params={"id": f"eq.{job_id}", "status": "eq.rendering", "render_claimed_at": "is.null"},
        headers={**auth, "Content-Type": "application/json", "Prefer": "return=representation"},
        json={"render_claimed_at": _now(), "updated_at": _now()},
        timeout=30,
    )
    claim.raise_for_status()
    claimed = claim.json()
    if not claimed:
        return {"skipped": True, "reason": "la petición no está en rendering o ya la tomó otro render"}
    job = claimed[0]

    try:
        script_row = get_one("video_scripts", {
            "job_id": f"eq.{job_id}", "order": "version.desc", "select": "script_json",
        })
        code_row = get_one("video_code", {
            "job_id": f"eq.{job_id}", "order": "version.desc", "select": "code,props_json,version",
        })
        if not script_row or not code_row:
            raise RuntimeError("Faltan guion o código para esta petición")

        script = script_row["script_json"]
        scenes = [
            {
                "scene_number": s["scene_number"],
                "from_frame": round(s["start_sec"] * 30),
                "duration_frames": round(s["end_sec"] * 30) - round(s["start_sec"] * 30),
                "voiceover_script": s["voiceover"],
                "on_screen_headline": s["on_screen_headline"],
                "highlight_keyword": s["highlight_keyword"],
            }
            for s in script["scenes"]
        ]

        has_audio = bool(job.get("audio_url"))
        # Conserva la extensión real (.mp3, .wav o .m4a) para que Chrome lo decodifique bien.
        audio_ext = Path(job["audio_url"]).suffix.lower() if has_audio else ".mp3"
        if audio_ext not in (".mp3", ".wav", ".m4a"):
            audio_ext = ".mp3"
        audio_file = f"audio{audio_ext}"
        if has_audio:
            r = requests.get(
                f"{base}/storage/v1/object/video-audio/{job['audio_url']}",
                headers=auth, timeout=120,
            )
            r.raise_for_status()
            Path(f"{REMOTION_DIR}/public/{audio_file}").write_bytes(r.content)

        Path(f"{REMOTION_DIR}/src/NovekaVideo.tsx").write_text(code_row["code"], encoding="utf-8")

        # ── Anuncio Pro: planos 3D únicos que renderizó el PC (o versión de respaldo) ──
        pj = code_row.get("props_json") or {}
        extra = {}
        brief = None
        if pj.get("plantilla") == "pro":
            brief = get_one("video_briefs", {"job_id": f"eq.{job_id}", "select": "id,metricas,scheduled_at", "limit": "1"})
            planos, faltan = _bajar_planos(base, auth, job_id, pj)
            if faltan and _puede_esperar(brief):
                # Vuelve a audio_uploaded sin gastar un intento: la revisión cada 15 min lo retoma
                # cuando el PC suba los planos o cuando se acerque la hora de publicar.
                requests.patch(
                    f"{base}/rest/v1/video_jobs", params={"id": f"eq.{job_id}"},
                    headers={**auth, "Content-Type": "application/json"},
                    json={"status": "audio_uploaded", "render_claimed_at": None,
                          "render_attempts": max(0, (job.get("render_attempts") or 1) - 1), "updated_at": _now()},
                    timeout=30,
                ).raise_for_status()
                return {"esperando_planos_3d": faltan}
            extra = {"planos3d": planos, "version": "respaldo" if faltan else "completa"}

        Path(f"{REMOTION_DIR}/out").mkdir(exist_ok=True)
        out_path = f"{REMOTION_DIR}/out/{job_id}.mp4"
        props = json.dumps({
            "hasAudio": has_audio,
            "audioFile": audio_file,
            "scenes": scenes,
            **extra,
        })

        t0 = time.time()
        res = subprocess.run(
            ["npx", "remotion", "render", "src/NovekaVideo.tsx", "NovekaVideo", out_path, f"--props={props}", "--crf=23"],
            cwd=REMOTION_DIR, capture_output=True, text=True,
        )
        if res.returncode != 0:
            raise RuntimeError((res.stderr or res.stdout)[-1500:])

        with open(out_path, "rb") as f:
            up = requests.post(
                f"{base}/storage/v1/object/video-renders/{job_id}.mp4",
                headers={**auth, "Content-Type": "video/mp4", "x-upsert": "true"},
                data=f, timeout=600,
            )
        up.raise_for_status()

        patch_job({"status": "done", "output_url": f"{job_id}.mp4", "error": None})
        seg = time.time() - t0
        costo = round(seg * (CPU_NUCLEOS * USD_CPU_S + MEM_GIB * USD_GIB_S), 4)
        if brief:
            _mezclar_metricas(base, auth, brief["id"], "render", {
                "version": extra.get("version", "normal"), "segundos_render": round(seg, 1),
                "costo_estimado_usd": costo, "mp4_mb": round(Path(out_path).stat().st_size / 2**20, 2), "en": _now(),
            })
        return {"ok": True, "output_url": f"{job_id}.mp4", "version": extra.get("version"), "segundos": round(seg, 1), "costo_usd": costo}

    except Exception as e:
        patch_job({"status": "failed", "error": str(e)[:2000]})
        return {"ok": False, "error": str(e)[:500]}


def _bajar_planos(base, auth, job_id, pj):
    """Baja de video-renders/planos3d/<job>/ los planos que pide el video. Devuelve (props, faltantes)."""
    import requests

    estilos = [e.get("estilo") for e in pj.get("escenas_seg", [])]
    pedidos = [PLANOS_POR_ESTILO[e] for e in estilos if e in PLANOS_POR_ESTILO]
    Path(f"{REMOTION_DIR}/public/planos3d").mkdir(parents=True, exist_ok=True)
    planos, faltan = {}, []
    for pid in pedidos:
        r = requests.get(f"{base}/storage/v1/object/video-renders/planos3d/{job_id}/{pid}.mp4", headers=auth, timeout=120)
        if r.status_code == 200 and r.content[4:8] == b"ftyp":
            Path(f"{REMOTION_DIR}/public/planos3d/{pid}.mp4").write_bytes(r.content)
            planos[pid] = f"planos3d/{pid}.mp4"
        else:
            faltan.append(pid)
    return planos, faltan


def _puede_esperar(brief):
    """Se espera a los planos del PC solo si hay hora de publicación y falta más de MARGEN_ESPERA_MIN."""
    if not brief or not brief.get("scheduled_at"):
        return False
    r3 = (brief.get("metricas") or {}).get("render3d") or {}
    if r3.get("estado") == "fallo":
        return False
    cuando = datetime.fromisoformat(brief["scheduled_at"].replace("Z", "+00:00"))
    return (cuando - datetime.now(timezone.utc)).total_seconds() > MARGEN_ESPERA_MIN * 60


def _mezclar_metricas(base, auth, brief_id, clave, datos):
    """Escribe metricas[clave] sin borrar lo demás que tenga el jsonb."""
    import requests

    r = requests.get(f"{base}/rest/v1/video_briefs", params={"id": f"eq.{brief_id}", "select": "metricas"}, headers=auth, timeout=30)
    r.raise_for_status()
    actual = (r.json() or [{}])[0].get("metricas") or {}
    actual[clave] = {**(actual.get(clave) or {}), **datos}
    requests.patch(
        f"{base}/rest/v1/video_briefs", params={"id": f"eq.{brief_id}"},
        headers={**auth, "Content-Type": "application/json", "Prefer": "return=minimal"},
        json={"metricas": actual}, timeout=30,
    ).raise_for_status()


@app.function(image=image, secrets=[SECRET], schedule=modal.Period(minutes=15), timeout=120)
def revisar_anuncios_pro():
    """Cada 15 min: los Anuncio Pro en audio_uploaded se componen cuando el PC ya subió los planos 3D
    o cuando se acerca la hora de publicar (entonces sale la versión de respaldo). Cuesta centavos al mes."""
    import requests

    base = os.environ["SUPABASE_URL"].rstrip("/")
    auth = {"apikey": os.environ["SUPABASE_SECRET_KEY"]}
    jobs = requests.get(f"{base}/rest/v1/video_jobs", params={"status": "eq.audio_uploaded", "select": "id,render_attempts", "limit": "50"}, headers=auth, timeout=30).json()
    lanzados = []
    for j in jobs:
        code = requests.get(f"{base}/rest/v1/video_code", params={"job_id": f"eq.{j['id']}", "order": "version.desc", "select": "props_json", "limit": "1"}, headers=auth, timeout=30).json()
        pj = (code[0].get("props_json") if code else None) or {}
        if pj.get("plantilla") != "pro" or j["render_attempts"] >= 3:
            continue
        brief = (requests.get(f"{base}/rest/v1/video_briefs", params={"job_id": f"eq.{j['id']}", "select": "id,metricas,scheduled_at", "limit": "1"}, headers=auth, timeout=30).json() or [None])[0]
        listos = ((brief or {}).get("metricas") or {}).get("render3d", {}).get("estado") == "listo"
        if not listos:
            estilos = [e.get("estilo") for e in pj.get("escenas_seg", [])]
            pedidos = [PLANOS_POR_ESTILO[e] for e in estilos if e in PLANOS_POR_ESTILO]
            lista = requests.post(f"{base}/storage/v1/object/list/video-renders", headers={**auth, "Content-Type": "application/json"}, json={"prefix": f"planos3d/{j['id']}/", "limit": 10}, timeout=30).json()
            nombres = {o.get("name") for o in (lista if isinstance(lista, list) else [])}
            listos = all(f"{p}.mp4" in nombres for p in pedidos)
        if not listos and _puede_esperar(brief):
            continue
        tomado = requests.patch(
            f"{base}/rest/v1/video_jobs",
            params={"id": f"eq.{j['id']}", "status": "eq.audio_uploaded", "render_attempts": f"eq.{j['render_attempts']}"},
            headers={**auth, "Content-Type": "application/json", "Prefer": "return=representation"},
            json={"status": "rendering", "error": None, "render_started_at": _now(), "render_claimed_at": None,
                  "render_attempts": j["render_attempts"] + 1, "updated_at": _now()},
            timeout=30,
        ).json()
        if tomado:
            render_job.spawn(j["id"])
            lanzados.append(j["id"])
    return {"lanzados": lanzados}


@app.function(image=image, secrets=[SECRET])
@modal.fastapi_endpoint(method="POST")
async def ingest(
    job_id: str = Form(...),
    audio: UploadFile = File(...),
    x_ingest_token: str = Header(default=""),
):
    """Recibe el audio de la sesión de Claude Code, lo guarda en Storage y lanza el render.

    La sesión no tiene llave de Supabase: solo INGEST_TOKEN, que únicamente permite este paso.
    El video debe tener guion y código ya guardados en Supabase.
    """
    import hmac
    import uuid

    import requests

    if not hmac.compare_digest(x_ingest_token, os.environ.get("INGEST_TOKEN", "\0")):
        raise HTTPException(status_code=401, detail="unauthorized")
    try:
        job_id = str(uuid.UUID(job_id))
    except ValueError:
        raise HTTPException(status_code=400, detail="job_id inválido")

    data = await audio.read()
    if not data or len(data) > 25 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="audio vacío o mayor a 25 MB")
    if not (data[:3] == b"ID3" or data[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2")):
        raise HTTPException(status_code=400, detail="el audio debe ser un mp3")

    base = os.environ["SUPABASE_URL"].rstrip("/")
    auth = {"apikey": os.environ["SUPABASE_SECRET_KEY"]}
    jid = {"job_id": f"eq.{job_id}", "select": "id", "limit": "1"}

    def exists(table):
        r = requests.get(f"{base}/rest/v1/{table}", params=jid, headers=auth, timeout=30)
        r.raise_for_status()
        return bool(r.json())

    r = requests.get(
        f"{base}/rest/v1/video_jobs",
        params={"id": f"eq.{job_id}", "select": "status,render_attempts"},
        headers=auth, timeout=30,
    )
    r.raise_for_status()
    rows = r.json()
    if not rows:
        raise HTTPException(status_code=404, detail="no existe ese job")
    job = rows[0]
    if job["status"] not in ("script_ready", "code_ready", "audio_uploaded", "failed"):
        raise HTTPException(status_code=409, detail=f"estado {job['status']} no admite audio")
    if job["render_attempts"] >= 3:
        raise HTTPException(status_code=409, detail="superó 3 intentos de render")
    if not (exists("video_scripts") and exists("video_code")):
        raise HTTPException(status_code=409, detail="faltan guion o código")

    path = f"{job_id}/audio.mp3"
    up = requests.post(
        f"{base}/storage/v1/object/video-audio/{path}",
        headers={**auth, "Content-Type": "audio/mpeg", "x-upsert": "true"},
        data=data, timeout=120,
    )
    up.raise_for_status()

    # Pasa directo a rendering con el mismo filtro de intentos que start_video_render.
    claim = requests.patch(
        f"{base}/rest/v1/video_jobs",
        params={"id": f"eq.{job_id}", "render_attempts": f"eq.{job['render_attempts']}"},
        headers={**auth, "Content-Type": "application/json", "Prefer": "return=representation"},
        json={
            "audio_url": path, "status": "rendering", "error": None,
            "render_started_at": _now(), "render_claimed_at": None,
            "render_attempts": job["render_attempts"] + 1, "updated_at": _now(),
        },
        timeout=30,
    )
    claim.raise_for_status()
    if not claim.json():
        raise HTTPException(status_code=409, detail="otro proceso tomó el job")
    render_job.spawn(job_id)
    return {"accepted": True, "job_id": job_id, "audio_url": path}


@app.function(image=image, secrets=[SECRET])
@modal.fastapi_endpoint(method="POST")
async def start(body: dict, x_render_token: str = Header(default="")):
    if x_render_token != os.environ["RENDER_TOKEN"]:
        raise HTTPException(status_code=401, detail="unauthorized")
    job_id = body.get("job_id")
    if not job_id:
        raise HTTPException(status_code=400, detail="falta job_id")
    render_job.spawn(job_id)
    return {"accepted": True, "job_id": job_id}


# ───────────── Prueba de composición (no toca Supabase) ─────────────
# Mide tiempo y costo real de componer un Anuncio Pro en Modal. Corre en una app efímera:
#   python -m modal run render_app.py::prueba_componer --codigo <archivo.tsx> --audio <audio.mp3> --planos <carpeta> --salida <out.mp4>
# (sin --planos sale la versión de respaldo). No despliega nada ni cambia el render de producción.
@app.function(image=image, cpu=CPU_NUCLEOS, memory=MEM_GIB * 1024, timeout=1800)
def componer_prueba(code: str, audio: bytes, planos: dict):
    Path(f"{REMOTION_DIR}/src/NovekaVideo.tsx").write_text(code, encoding="utf-8")
    Path(f"{REMOTION_DIR}/public/audio.mp3").write_bytes(audio)
    Path(f"{REMOTION_DIR}/public/planos3d").mkdir(parents=True, exist_ok=True)
    rutas = {}
    for pid, data in planos.items():
        Path(f"{REMOTION_DIR}/public/planos3d/{pid}.mp4").write_bytes(data)
        rutas[pid] = f"planos3d/{pid}.mp4"
    props = json.dumps({"hasAudio": True, "audioFile": "audio.mp3", "scenes": [], "planos3d": rutas, "version": "completa" if rutas else "respaldo"})
    Path(f"{REMOTION_DIR}/out").mkdir(exist_ok=True)
    t0 = time.time()
    res = subprocess.run(["npx", "remotion", "render", "src/NovekaVideo.tsx", "NovekaVideo", "out/prueba.mp4", f"--props={props}", "--crf=23"], cwd=REMOTION_DIR, capture_output=True, text=True)
    seg = time.time() - t0
    if res.returncode != 0:
        return {"ok": False, "error": (res.stderr or res.stdout)[-2000:]}
    mp4 = Path(f"{REMOTION_DIR}/out/prueba.mp4").read_bytes()
    return {"ok": True, "segundos_render": round(seg, 1), "costo_estimado_usd": round(seg * (CPU_NUCLEOS * USD_CPU_S + MEM_GIB * USD_GIB_S), 4), "mp4": mp4}


@app.local_entrypoint()
def prueba(codigo: str, audio: str, salida: str, planos: str = ""):
    planos_b = {}
    if planos:
        for f in Path(planos).glob("*.mp4"):
            planos_b[f.stem] = f.read_bytes()
    r = componer_prueba.remote(Path(codigo).read_text(encoding="utf-8"), Path(audio).read_bytes(), planos_b)
    if not r["ok"]:
        print("ERROR:", r["error"])
        return
    Path(salida).write_bytes(r.pop("mp4"))
    r["mp4_mb"] = round(Path(salida).stat().st_size / 2**20, 2)
    print(json.dumps(r))
