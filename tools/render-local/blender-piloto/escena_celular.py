# Piloto Blender: plano 1 de "celulares" (celular que cambia a azul), modelado desde cero con bpy.
# Uso: blender -b --factory-startup --python escena_celular.py -- <motor CYCLES|EEVEE> <salida_dir> [cuadros]
import bpy, sys, math, json, os, time
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
MOTOR, SALIDA = argv[0], os.path.abspath(argv[1])
CUADROS = int(argv[2]) if len(argv) > 2 else 85
os.makedirs(SALIDA, exist_ok=True)

# Parámetros tomados del plan del anuncio aprobado (out/anuncio/celulares/plan.json, plano 1)
M = dict(ancho=0.772, alto=1.5, grosor=0.088, radio=0.096, lentes=4, colorIni="#5A3A44", colorFin="#2F6BFF")
A = dict(ang0=-19.1, ang1=16.8, elev0=9.3, elev1=16.4)
ACENTO = "#FFC15A"
CHAT = len(argv) > 3 and argv[3] == "chat"
if CHAT:  # plano 7 de comida rápida: celular con la respuesta del asistente en pantalla
    M.update(ancho=0.70, grosor=0.108, radio=0.105, lentes=3, colorIni="#2B2B30", colorFin="#2B2B30")
    A = dict(ang0=-26.3, ang1=17.6, elev0=1.8, elev1=8.5)
    ACENTO = "#FF6A52"

def hex2lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]

bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
esc.frame_start, esc.frame_end = 0, CUADROS - 1
esc.render.fps = 30
esc.render.resolution_x, esc.render.resolution_y = 1080, 1920
esc.render.film_transparent = True
esc.render.image_settings.file_format = "PNG"
esc.render.image_settings.color_mode = "RGBA"
esc.view_settings.view_transform = "AgX"
esc.view_settings.look = "AgX - Medium High Contrast"

if MOTOR == "CYCLES":
    esc.render.engine = "CYCLES"
    pr = bpy.context.preferences.addons["cycles"].preferences
    pr.compute_device_type = "OPTIX"; pr.get_devices()
    for d in pr.devices: d.use = d.type == "OPTIX"
    esc.cycles.device = "GPU"
    esc.cycles.samples = 64
    esc.cycles.use_denoising = True
    esc.cycles.denoiser = "OPTIX"
    esc.cycles.max_bounces = 6
else:
    esc.render.engine = "BLENDER_EEVEE"
    try:
        esc.eevee.taa_render_samples = 32
        esc.eevee.use_raytracing = True
    except Exception: pass

def mat(nombre, color, rough=0.4, metal=0.0, emis=None, fuerza=0.0, coat=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hex2lin(color) if isinstance(color, str) else color
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat: b.inputs["Coat Weight"].default_value = coat
    if emis:
        b.inputs["Emission Color"].default_value = hex2lin(emis)
        b.inputs["Emission Strength"].default_value = fuerza
    return m, b

def caja(nombre, dims, loc, radio, segs=6):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = nombre; o.scale = dims
    bpy.ops.object.transform_apply(scale=True)
    bv = o.modifiers.new("bisel", "BEVEL"); bv.width = radio; bv.segments = segs; bv.limit_method = "NONE"
    bpy.ops.object.shade_smooth()
    return o

celular = bpy.data.objects.new("celular", None); esc.collection.objects.link(celular)

# Cuerpo: dorso de color que cambia
cuerpo = caja("cuerpo", (M["ancho"], M["alto"], M["grosor"]), (0, 0, 0), M["radio"], 10)
m_dorso, b_dorso = mat("dorso", M["colorIni"], 0.32, 0.0, coat=0.6)
cuerpo.data.materials.append(m_dorso); cuerpo.parent = celular
# Marco metálico
marco = caja("marco", (M["ancho"] + 0.012, M["alto"] + 0.012, M["grosor"] * 0.62), (0, 0, 0), M["radio"] + 0.006, 10)
m_marco, _ = mat("marco", "#C9CCD2", 0.18, 1.0); marco.data.materials.append(m_marco); marco.parent = celular
# Pantalla (cara frontal, -Y local de la cámara verá el dorso; la pantalla va en +Z)
pant = caja("pantalla", (M["ancho"] - 0.03, M["alto"] - 0.03, 0.004), (0, 0, M["grosor"] / 2 + 0.001), M["radio"] - 0.02, 6)
m_pant, _ = mat("pantalla", "#05070B", 0.08, 0.0, emis="#1D2A44", fuerza=0.6, coat=1.0)
pant.data.materials.append(m_pant); pant.parent = celular
# Módulo de cámaras en el dorso (-Z)
mod = caja("modulo", (0.32, 0.32, 0.03), (-M["ancho"] / 2 + 0.22, M["alto"] / 2 - 0.22, -M["grosor"] / 2 - 0.012), 0.07, 8)
mod.data.materials.append(m_dorso); mod.parent = celular
m_lente, _ = mat("lente", "#0A0C10", 0.05, 0.0, coat=1.0)
m_aro, _ = mat("aro", "#B8BCC4", 0.2, 1.0)
for i in range(M["lentes"]):
    x = -M["ancho"] / 2 + 0.15 + (i % 2) * 0.14; y = M["alto"] / 2 - 0.15 - (i // 2) * 0.14
    bpy.ops.mesh.primitive_cylinder_add(radius=0.052, depth=0.02, location=(x, y, -M["grosor"] / 2 - 0.035), vertices=48)
    aro = bpy.context.object; aro.data.materials.append(m_aro); aro.parent = celular; bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(radius=0.038, depth=0.022, location=(x, y, -M["grosor"] / 2 - 0.037), vertices=48)
    le = bpy.context.object; le.data.materials.append(m_lente); le.parent = celular; bpy.ops.object.shade_smooth()
# Botones laterales
for j, (y, l) in enumerate([(0.32, 0.22), (0.05, 0.12), (-0.1, 0.12)]):
    lado = 1 if j == 0 else -1
    b = caja(f"boton{j}", (0.012, l, 0.03), (lado * (M["ancho"] / 2 + 0.008), y, 0), 0.005, 3)
    b.data.materials.append(m_marco); b.parent = celular

celular.rotation_euler = (math.radians(90), 0, math.radians(180))  # dorso hacia la cámara, cámaras arriba
burbujas = []
if CHAT:
    celular.rotation_euler = (math.radians(90), 0, 0)  # pantalla hacia la cámara
    m_pant.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.25
    zc = M["grosor"] / 2 + 0.006
    def burbuja(texto, y, derecha, color, ctexto):
        g = bpy.data.objects.new("burbuja", None); esc.collection.objects.link(g); g.parent = celular
        g.location = ((0.08 if derecha else -0.08), y, zc)
        b = caja("fondo", (0.58, 0.17, 0.006), (0, 0, 0), 0.06, 6); b.parent = g; b.location = (0, 0, 0)
        mb, _ = mat("b" + texto[:4], color, 0.3, 0.0, emis=color, fuerza=0.35); b.data.materials.append(mb)
        cu = bpy.data.curves.new("t", "FONT"); cu.body = texto; cu.size = 0.052; cu.align_x = "LEFT"; cu.align_y = "CENTER"
        cu.space_line = 0.95
        t = bpy.data.objects.new("t", cu); esc.collection.objects.link(t); t.parent = g; t.location = (-0.26, 0, 0.005)
        mt, _ = mat("t" + texto[:4], ctexto, 0.4, 0.0, emis=ctexto, fuerza=1.2); cu.materials.append(mt)
        burbujas.append(g); return g
    hd = caja("cabecera", (M["ancho"] - 0.05, 0.16, 0.004), (0, M["alto"] / 2 - 0.13, zc), 0.03, 4); hd.parent = celular
    mh, _ = mat("cab", "#14161C", 0.4, 0.0, emis="#14161C", fuerza=0.3); hd.data.materials.append(mh)
    cu = bpy.data.curves.new("t", "FONT"); cu.body = "Asistente"; cu.size = 0.06
    tt = bpy.data.objects.new("titulo", cu); esc.collection.objects.link(tt); tt.parent = celular
    tt.location = (-0.27, M["alto"] / 2 - 0.15, zc + 0.004)
    mtt, _ = mat("tt", "#F8FAFC", 0.4, 0.0, emis="#F8FAFC", fuerza=1.0); cu.materials.append(mtt)
    burbuja("¿Tienen mesa para 4?", 0.28, False, "#2A2D36", "#F8FAFC")
    burbuja("Sí, a las 7:30 hay mesa" + chr(10) + "para 4. ¿Te la aparto?", 0.02, True, ACENTO, "#1B0A0B")  # de pie, mostrando el dorso
celular.location = (0, 0, 0.75)

# Suelo de sombra (solo atrapa sombras, el fondo es transparente)
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, 0))
suelo = bpy.context.object; suelo.is_shadow_catcher = True
if MOTOR != "CYCLES": suelo.hide_render = True  # Eevee no tiene atrapa-sombras
m_suelo, _ = mat("suelo", "#221B12", 0.6); suelo.data.materials.append(m_suelo)

# Luces: llave cálida al lado -1 (izquierda), contorno fuerte atrás, relleno suave
def luz(nombre, tipo, loc, energia, color, tam=1.0, apunta=Vector((0, 0, 0.75))):
    d = bpy.data.lights.new(nombre, tipo); d.energy = energia; d.color = hex2lin(color)[:3]
    if tipo == "AREA": d.size = tam
    o = bpy.data.objects.new(nombre, d); esc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (apunta - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
luz("llave", "AREA", (-2.2, -2.4, 2.2), 180, "#FFE2B8", 2.2)
luz("contorno", "AREA", (1.6, 2.2, 1.9), 650, ACENTO, 1.2)
luz("relleno", "AREA", (2.5, -2.0, 0.8), 30, "#C8D4FF", 3.0)
w = bpy.data.worlds.new("mundo"); esc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.02, 0.018, 0.015, 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6

# Cámara: órbita y elevación según el plan, curva cúbica entrada-salida
cd = bpy.data.cameras.new("cam"); cd.lens = 50; cam = bpy.data.objects.new("cam", cd)
esc.collection.objects.link(cam); esc.camera = cam
def ease(t): return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2
DIST, OBJ = 4.6, Vector((0, 0, 0.38))
for f in range(CUADROS):
    t = ease(f / (CUADROS - 1))
    ang = math.radians(A["ang0"] + (A["ang1"] - A["ang0"]) * t)
    el = math.radians(A["elev0"] + (A["elev1"] - A["elev0"]) * t)
    cam.location = OBJ + Vector((math.sin(ang) * math.cos(el), -math.cos(ang) * math.cos(el), math.sin(el))) * DIST
    cam.rotation_euler = (OBJ - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
    # Color del dorso: cambia a azul entre 35 % y 75 % del plano
    k = min(1, max(0, (f / (CUADROS - 1) - 0.35) / 0.4)); k = ease(k)
    ci, cf = hex2lin(M["colorIni"]), hex2lin(M["colorFin"])
    b_dorso.inputs["Base Color"].default_value = [ci[i] + (cf[i] - ci[i]) * k for i in range(3)] + [1]
    b_dorso.inputs["Base Color"].keyframe_insert("default_value", frame=f)
    for i, g in enumerate(burbujas):  # cada burbuja aparece con un pequeño rebote
        u = min(1, max(0, (f / (CUADROS - 1) - (0.15 + 0.3 * i)) / 0.18))
        e = 0 if u <= 0 else 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2
        g.scale = (max(e, 0.001),) * 3; g.keyframe_insert("scale", frame=f)

esc.render.filepath = os.path.join(SALIDA, "f_")
t0 = time.time()
bpy.ops.render.render(animation=True)
dt = time.time() - t0
json.dump({"motor": MOTOR, "cuadros": CUADROS, "segundos": round(dt, 1), "s_por_cuadro": round(dt / CUADROS, 2)},
          open(os.path.join(SALIDA, "tiempo.json"), "w"))
print("LISTO", MOTOR, round(dt, 1), "s")
