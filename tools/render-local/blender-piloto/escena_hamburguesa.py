# Piloto Blender: plano 3 de "comida rápida" (hamburguesa armándose), modelada desde cero con bpy.
# Uso: blender -b --factory-startup --python escena_hamburguesa.py -- <CYCLES|EEVEE> <salida_dir> [cuadros]
import bpy, sys, math, json, os, time, random
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
MOTOR, SALIDA = argv[0], os.path.abspath(argv[1])
CUADROS = int(argv[2]) if len(argv) > 2 else 61
os.makedirs(SALIDA, exist_ok=True)
random.seed(4471)

# Parámetros del plan aprobado (out/anuncio/comida-rapida/plan.json, plano 3)
R, PAN, AJONJOLI, TOSTADO = 0.916, 0.564, 32, 0.56
A = dict(ang0=-23.3, ang1=21.7, elev0=-4.2, elev1=8.6)
ACENTO = "#FF6A52"

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]

bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
esc.frame_start, esc.frame_end = 0, CUADROS - 1
esc.render.fps = 30
esc.render.resolution_x, esc.render.resolution_y = 1080, 1920
esc.render.film_transparent = True
esc.render.image_settings.color_mode = "RGBA"
esc.view_settings.view_transform = "AgX"
esc.view_settings.look = "AgX - Medium High Contrast"
if MOTOR == "CYCLES":
    esc.render.engine = "CYCLES"
    pr = bpy.context.preferences.addons["cycles"].preferences
    pr.compute_device_type = "OPTIX"; pr.get_devices()
    for d in pr.devices: d.use = d.type == "OPTIX"
    esc.cycles.device = "GPU"; esc.cycles.samples = 64
    esc.cycles.use_denoising = True; esc.cycles.denoiser = "OPTIX"
else:
    esc.render.engine = "BLENDER_EEVEE"
    try: esc.eevee.taa_render_samples = 32; esc.eevee.use_raytracing = True
    except Exception: pass

def mat(n, color, rough=0.5, sss=0.0, coat=0.0, ruido=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (0.3, 0.12, 0.06)
    if coat: b.inputs["Coat Weight"].default_value = coat
    if ruido:  # variación de tono para que no se vea plástico
        tx = nt.nodes.new("ShaderNodeTexNoise"); tx.inputs["Scale"].default_value = 18
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
        mx.inputs[6].default_value = lin(color); c2 = [v * (1 - ruido) for v in lin(color)[:3]] + [1]
        mx.inputs[7].default_value = c2
        nt.links.new(tx.outputs["Fac"], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
        bm = nt.nodes.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 0.25
        nt.links.new(tx.outputs["Fac"], bm.inputs["Height"]); nt.links.new(bm.outputs["Normal"], b.inputs["Normal"])
    return m

def suave(o, sub=2):
    s = o.modifiers.new("sub", "SUBSURF"); s.levels = s.render_levels = sub
    bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth()

capas = []  # (objeto, altura final)
def capa(o, z): o.location.z = z; capas.append((o, z))

# Pan de abajo
bpy.ops.mesh.primitive_cylinder_add(radius=R, depth=PAN * 0.45, vertices=64)
pb = bpy.context.object; bv = pb.modifiers.new("b", "BEVEL"); bv.width = 0.12; bv.segments = 6; suave(pb, 1)
pb.data.materials.append(mat("pan", "#D99A4E", 0.55, sss=0.1, ruido=0.25 * TOSTADO)); capa(pb, PAN * 0.225)
z = PAN * 0.45
# Carne
bpy.ops.mesh.primitive_cylinder_add(radius=R * 1.04, depth=0.24, vertices=64)
ca = bpy.context.object; bv = ca.modifiers.new("b", "BEVEL"); bv.width = 0.08; bv.segments = 5
d = ca.modifiers.new("d", "DISPLACE"); tx = bpy.data.textures.new("carne", "CLOUDS"); tx.noise_scale = 0.08; d.texture = tx; d.strength = 0.03
suave(ca, 1); ca.data.materials.append(mat("carne", "#4A2414", 0.75, ruido=0.5)); capa(ca, z + 0.12); z += 0.24
# Queso: plano subdividido que cae por las esquinas
bpy.ops.mesh.primitive_grid_add(x_subdivisions=24, y_subdivisions=24, size=R * 1.85)
qu = bpy.context.object
for v in qu.data.vertices:
    r = Vector((v.co.x, v.co.y)).length
    if r > R * 0.92: v.co.z -= min(0.16, (r - R * 0.92) * 0.9)
so = qu.modifiers.new("s", "SOLIDIFY"); so.thickness = 0.025; suave(qu, 1)
qu.data.materials.append(mat("queso", "#F7B500", 0.35, sss=0.2)); qu.rotation_euler.z = 0.4; capa(qu, z + 0.02); z += 0.04
# Tomate
for k in range(2):
    bpy.ops.mesh.primitive_cylinder_add(radius=R * 0.55, depth=0.07, vertices=48, location=((k - 0.5) * R * 0.75, 0.05, 0))
    to = bpy.context.object; bv = to.modifiers.new("b", "BEVEL"); bv.width = 0.02; suave(to, 1)
    to.data.materials.append(mat("tomate", "#C8321E", 0.25, sss=0.4, coat=0.5)); capa(to, z + 0.035)
z += 0.07
# Lechuga: disco ondulado
bpy.ops.mesh.primitive_circle_add(radius=R * 1.12, vertices=96, fill_type="TRIFAN")
le = bpy.context.object
for v in le.data.vertices:
    a = math.atan2(v.co.y, v.co.x); r = Vector((v.co.x, v.co.y)).length
    v.co.z = math.sin(a * 11) * 0.045 * (r / R) ** 2
so = le.modifiers.new("s", "SOLIDIFY"); so.thickness = 0.012; suave(le, 2)
le.data.materials.append(mat("lechuga", "#5FA83A", 0.45, sss=0.3)); capa(le, z + 0.02); z += 0.05
# Pan de arriba con ajonjolí
bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=64, ring_count=32)
pa = bpy.context.object; pa.scale = (1.0, 1.0, PAN * 1.25 / R)
bpy.ops.object.transform_apply(scale=True)
for v in pa.data.vertices:
    if v.co.z < 0: v.co.z *= 0.25
suave(pa, 1); m_pan = mat("pan_arriba", "#C9802F", 0.5, sss=0.1, coat=0.3, ruido=0.3 * TOSTADO); pa.data.materials.append(m_pan)
m_aj = mat("ajonjoli", "#F3E3C0", 0.5)
for i in range(AJONJOLI):
    th = random.uniform(0, 2 * math.pi); ph = random.uniform(0.15, 1.15)
    p = Vector((math.sin(ph) * math.cos(th) * R, math.sin(ph) * math.sin(th) * R, math.cos(ph) * PAN * 1.25))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.03, segments=12, ring_count=6, location=p)
    s = bpy.context.object; s.scale = (1.0, 0.55, 0.35); s.rotation_euler = (0, ph, th)
    s.data.materials.append(m_aj); s.parent = pa; s.location = p
capa(pa, z + 0.02)

# Animación: cada capa cae desde arriba en orden, con curva expo-out (como en three.js)
N = len(capas)
def expo(t): return 1 if t >= 1 else 1 - 2 ** (-10 * t)
for i, (o, zf) in enumerate(capas):
    for f in range(CUADROS):
        t = f / (CUADROS * 0.97); ini = i / (N + 2); k = expo(max(0, (t - ini) / 0.32))
        o.location.z = zf + (1 - k) * 2.6
        o.keyframe_insert("location", frame=f)
        o.hide_render = k <= 0.001; o.keyframe_insert("hide_render", frame=f)

bpy.ops.mesh.primitive_plane_add(size=14)
su = bpy.context.object; su.is_shadow_catcher = True
if MOTOR != "CYCLES": su.hide_render = True

def luz(n, loc, e, color, tam):
    dt = bpy.data.lights.new(n, "AREA"); dt.energy = e; dt.color = lin(color)[:3]; dt.size = tam
    o = bpy.data.objects.new(n, dt); esc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0.6)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
luz("llave", (-2.6, -2.4, 3.0), 260, "#FFE0B8", 2.5)
luz("contorno", (1.8, 2.6, 2.2), 380, ACENTO, 1.4)
luz("relleno", (2.6, -2.2, 0.9), 40, "#FFD7C8", 3)
w = bpy.data.worlds.new("m"); esc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.03, 0.012, 0.01, 1)

cd = bpy.data.cameras.new("cam"); cd.lens = 55; cam = bpy.data.objects.new("cam", cd)
esc.collection.objects.link(cam); esc.camera = cam
DIST, OBJ = 7.4, Vector((0, 0, 1.15))  # objetivo alto: la hamburguesa queda en la mitad de abajo (layout sujeto-abajo)
for f in range(CUADROS):
    t = expo(f / (CUADROS - 1))
    ang = math.radians(A["ang0"] + (A["ang1"] - A["ang0"]) * t)
    el = math.radians(8 + A["elev0"] + (A["elev1"] - A["elev0"]) * t)
    cam.location = OBJ + Vector((math.sin(ang) * math.cos(el), -math.cos(ang) * math.cos(el), math.sin(el))) * DIST
    cam.rotation_euler = (OBJ - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)

esc.render.filepath = os.path.join(SALIDA, "f_")
t0 = time.time(); bpy.ops.render.render(animation=True); dt = time.time() - t0
json.dump({"motor": MOTOR, "cuadros": CUADROS, "segundos": round(dt, 1), "s_por_cuadro": round(dt / CUADROS, 2)},
          open(os.path.join(SALIDA, "tiempo.json"), "w"))
print("LISTO", MOTOR, round(dt, 1), "s")
