import json
import os
import subprocess
from datetime import datetime, timezone
from pathlib import Path

import modal
from fastapi import Header, HTTPException

app = modal.App("noveka-render")
REMOTION_DIR = "/root/remotion"
SECRET = modal.Secret.from_name("noveka-render")

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install(
        "ffmpeg", "curl", "ca-certificates", "fonts-liberation",
        "libnss3", "libatk-bridge2.0-0", "libgbm1", "libasound2",
        "libxkbcommon0", "libxcomposite1", "libxdamage1", "libxrandr2",
        "libpango-1.0-0", "libcairo2",
    )
    .run_commands(
        "curl -fsSL https://deb.nodesource.com/setup_20.x | bash -",
        "apt-get install -y nodejs",
    )
    .pip_install("requests", "fastapi[standard]")
    .add_local_dir("remotion", remote_path=REMOTION_DIR, copy=True)
    .run_commands(f"cd {REMOTION_DIR} && npm install")
)


def _now():
    return datetime.now(timezone.utc).isoformat()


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
            "job_id": f"eq.{job_id}", "order": "version.desc", "select": "code",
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

        Path(f"{REMOTION_DIR}/out").mkdir(exist_ok=True)
        out_path = f"{REMOTION_DIR}/out/{job_id}.mp4"
        props = json.dumps({
            "hasAudio": has_audio,
            "audioFile": audio_file,
            "scenes": scenes,
        })

        res = subprocess.run(
            ["npx", "remotion", "render", "src/NovekaVideo.tsx", "NovekaVideo", out_path, f"--props={props}"],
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
        return {"ok": True, "output_url": f"{job_id}.mp4"}

    except Exception as e:
        patch_job({"status": "failed", "error": str(e)[:2000]})
        return {"ok": False, "error": str(e)[:500]}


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
