# Producción mixta del Anuncio Pro: Blender (Eevee) rueda SOLO el objeto 3D protagonista de un plano
# como PNG con fondo transparente, con la misma cámara, luz, semilla y animación que three.js.
# Lo llama lib/blender.mjs con un JSON por plano (cámara y pose del sujeto cuadro a cuadro).
# Uso: blender -b --factory-startup --python protagonista.py -- <plano.json> <carpeta_salida>
#
# Todo se arma en coordenadas de three.js (Y arriba) dentro de un vacío "raiz" girado 90° en X:
# así las matrices que manda Node se usan tal cual y la cámara mira por -Z igual que en three.js.
import bpy, bmesh, sys, os, json, math, time
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SPEC = json.load(open(argv[0], encoding="utf8"))
SALIDA = os.path.abspath(argv[1])
os.makedirs(SALIDA, exist_ok=True)
W, H = SPEC["W"], SPEC["H"]
m = SPEC["modelo"]
L = SPEC.get("luz", {})


def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def mezcla_hex(a, b, k):
    ca, cb = lin(a), lin(b)
    return [ca[i] + (cb[i] - ca[i]) * k for i in range(3)] + [1]


# ── Escena ──
bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
esc.render.resolution_x, esc.render.resolution_y = W, H
esc.render.resolution_percentage = 100
esc.render.fps = 30
esc.render.film_transparent = True
esc.render.image_settings.file_format = "PNG"
esc.render.image_settings.color_mode = "RGBA"
esc.render.image_settings.compression = 15
# Khronos PBR Neutral respeta el color de marca del modelo (AgX lo lava); si no existe, AgX.
try: esc.view_settings.view_transform = "Khronos PBR Neutral"
except Exception:
    esc.view_settings.view_transform = "AgX"
    try: esc.view_settings.look = "AgX - Medium High Contrast"
    except Exception: pass
esc.view_settings.exposure = SPEC.get("exposicion", -0.15)
esc.render.engine = "BLENDER_EEVEE"
ee = esc.eevee
for k, v in (("taa_render_samples", SPEC.get("muestras", 32)), ("use_raytracing", True), ("use_shadows", True), ("shadow_ray_count", 2), ("shadow_step_count", 8)):
    try: setattr(ee, k, v)
    except Exception: pass

raiz = bpy.data.objects.new("raiz", None)
esc.collection.objects.link(raiz)
raiz.rotation_euler = (math.pi / 2, 0, 0)


def hijo(o, padre, pos=(0, 0, 0), rot=(0, 0, 0)):
    """Cuelga o de padre con posición y rotación locales de three.js (Euler XYZ de three = ZYX de Blender)."""
    o.parent = padre
    o.rotation_mode = "ZYX"
    o.location = pos
    o.rotation_euler = rot
    return o


def vacio(nombre, padre, pos=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new(nombre, None)
    esc.collection.objects.link(e)
    return hijo(e, padre, pos, rot)


def objeto_malla(nombre, verts, caras):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(verts, [], caras)
    me.update()
    o = bpy.data.objects.new(nombre, me)
    esc.collection.objects.link(o)
    return o


def activo(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)


def suavizar(o, ang=35, aplicar=True):
    activo(o)
    if aplicar:
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
    except Exception: bpy.ops.object.shade_smooth()


def caja_redonda(nombre, sx, sy, sz, radio, seg=3):
    """RoundedBoxGeometry de three.js: caja con bisel."""
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = nombre
    o.scale = (sx, sy, sz)
    activo(o); bpy.ops.object.transform_apply(scale=True)
    bv = o.modifiers.new("b", "BEVEL"); bv.width = min(radio, min(sx, sy, sz) * 0.49); bv.segments = seg
    suavizar(o)
    return o


def material(nombre, color, rough=0.5, metal=0.0, coat=0.0, sheen=0.0, aniso=0.0, ruido=0.0, trans=0.0, ior=1.5, emisivo=0.0):
    mt = bpy.data.materials.new(nombre); mt.use_nodes = True
    nt = mt.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat: b.inputs["Coat Weight"].default_value = coat
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Tint"].default_value = mezcla_hex(color, "#FFFFFF", 0.3)
    if aniso:
        try: b.inputs["Anisotropic"].default_value = aniso
        except Exception: pass
    if trans:
        b.inputs["Transmission Weight"].default_value = trans
        b.inputs["IOR"].default_value = ior
        try: mt.surface_render_method = "DITHERED"; mt.use_raytrace_refraction = True
        except Exception: pass
    if emisivo:
        b.inputs["Emission Color"].default_value = lin(color)
        b.inputs["Emission Strength"].default_value = emisivo
    if ruido:  # rugosidad con ruido fino (como el roughnessMap de three.js)
        tx = nt.nodes.new("ShaderNodeTexNoise"); tx.inputs["Scale"].default_value = 60
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["To Min"].default_value = max(0, rough - ruido); mr.inputs["To Max"].default_value = min(1, rough + ruido)
        nt.links.new(tx.outputs["Fac"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], b.inputs["Roughness"])
    return mt


def poner(o, mt):
    o.data.materials.clear(); o.data.materials.append(mt)
    return o


def mat4(e):
    """Matrix4 de three.js (elements en columnas) → Matrix de Blender."""
    return Matrix([[e[0], e[4], e[8], e[12]], [e[1], e[5], e[9], e[13]], [e[2], e[6], e[10], e[14]], [e[3], e[7], e[11], e[15]]])


# ── Sujetos (mismas medidas y jerarquía que src/anuncio/modelos3d.tsx) ──
sujeto = vacio("sujeto", raiz)
animar = None

if SPEC["sujeto"] == "tazon-tinte":
    R, A, e = m["radio"], m["alto"], 0.045
    perfil = [(0.0001, 0), (R * 0.55, 0), (R * 0.58, A * 0.06)]
    perfil += [(R * (0.6 + 0.4 * math.sin(i / 16 * math.pi / 2)), A * (0.06 + 0.94 * i / 16)) for i in range(17)]
    perfil += [(R - e / 2 + math.cos(i / 8 * math.pi) * e / 2, A + math.sin(i / 8 * math.pi) * e / 2) for i in range(9)]
    perfil += [((R - e) * (0.6 + 0.4 * math.sin(i / 16 * math.pi / 2)), A * (0.1 + 0.9 * i / 16)) for i in range(16, -1, -1)]
    perfil += [(0.0001, A * 0.1)]
    SEG = 96
    verts = [(r * math.sin(2 * math.pi * s / SEG), y, r * math.cos(2 * math.pi * s / SEG)) for s in range(SEG) for (r, y) in perfil]
    np_ = len(perfil)
    caras = [(s * np_ + j, s * np_ + j + 1, ((s + 1) % SEG) * np_ + j + 1, ((s + 1) % SEG) * np_ + j) for s in range(SEG) for j in range(np_ - 1)]
    tazon = hijo(objeto_malla("tazon", verts, caras), sujeto)
    bm = bmesh.new(); bm.from_mesh(tazon.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(tazon.data); bm.free()
    suavizar(tazon, 50, aplicar=False)
    cer = m.get("material") == "ceramica"
    poner(tazon, material("tazon", m["colorTazon"], 0.28 if cer else 0.45, coat=0.8 if cer else 0.2, ruido=0.08))

    # Superficie de la mezcla con remolino en relieve (misma fórmula; anillos para que se vea el relieve).
    nivelY = A * (0.1 + 0.9 * m["nivel"])
    rs = (R - e) * (0.6 + 0.4 * math.sin(m["nivel"] * math.pi / 2)) * 0.99
    giro = SPEC["extra"]["giro"]
    ANI, SG = 28, 96
    verts = [(0, 0, 0)]
    for a_ in range(1, ANI + 1):
        d = rs * a_ / ANI
        for s in range(SG):
            ang = 2 * math.pi * s / SG
            z = 0.025 * math.sin(ang * 2 + d * giro * 6) * min(1, d / R) * (1 - min(1, d / R) * 0.6)
            verts.append((d * math.cos(ang), d * math.sin(ang), z))
    caras = [(0, 1 + s, 1 + (s + 1) % SG) for s in range(SG)]
    for a_ in range(ANI - 1):
        b0, b1 = 1 + a_ * SG, 1 + (a_ + 1) * SG
        caras += [(b0 + s, b1 + s, b1 + (s + 1) % SG, b0 + (s + 1) % SG) for s in range(SG)]
    sup = hijo(objeto_malla("mezcla", verts, caras), sujeto, (0, nivelY, 0), (-math.pi / 2, 0, 0))
    suavizar(sup, 80, aplicar=False)
    poner(sup, material("mezcla", m["colorTinte"], 0.42, coat=0.25, sheen=0.12))

    brocha = vacio("brocha", sujeto)
    poner(hijo(caja_redonda("cerdas", 0.3, 0.2, 0.09, 0.025), brocha, (0, -0.02, 0)), material("cerdas", "#1B1B1F", 0.8, ruido=0.15))
    bpy.ops.mesh.primitive_cube_add(size=1); punta = bpy.context.object; punta.scale = (0.29, 0.06, 0.092)
    poner(hijo(punta, brocha, (0, -0.09, 0)), material("punta", m["colorTinte"], 0.4))
    ML = m["mangoLargo"]
    poner(hijo(caja_redonda("mango", ML, 0.09, 0.045, 0.02), brocha, (ML / 2 + 0.08, 0.04, 0)), material("mango", m["colorMango"], 0.35, coat=0.5))

    def animar(an):
        k = an["mezcla"]; ang = -0.9 + 1.5 * k
        sup.rotation_euler = (-math.pi / 2, 0, k * 1.2)
        brocha.location = (math.cos(ang) * R * 0.35, nivelY + 0.06, math.sin(ang) * R * 0.35)
        brocha.rotation_euler = (0, -ang, 0.95 - 0.15 * math.sin(k * math.pi))

elif SPEC["sujeto"] == "tijeras":
    Lg = m["largo"]
    acero = material("acero", m["acero"], m["pulido"], metal=1.0, aniso=0.6, ruido=0.06)
    anillo_m = material("anillo", m["colorAnillo"], 0.25 if m["anilloMetal"] else 0.4, metal=1.0 if m["anilloMetal"] else 0.0, coat=0 if m["anilloMetal"] else 0.6)
    peine_m = material("peine", m["colorPeine"], 0.38, coat=0.4)

    def pieza_plana(nombre, contorno, grosor, bisel):
        """Shape extruida con bisel (ExtrudeGeometry de three.js), centrada en Z."""
        verts = [(x, y, -grosor / 2) for x, y in contorno] + [(x, y, grosor / 2) for x, y in contorno]
        n = len(contorno)
        caras = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        o = objeto_malla(nombre, verts, caras)
        bv = o.modifiers.new("b", "BEVEL"); bv.width = bisel; bv.segments = 3; bv.limit_method = "ANGLE"
        suavizar(o, 40)
        return o

    contorno_hoja = [(0, -0.05), (Lg * 0.62, -0.012)]
    for i in range(1, 9):  # quadraticCurveTo(L*0.64, 0, L*0.62, 0.008)
        s = i / 8; p0, c, p1 = (Lg * 0.62, -0.012), (Lg * 0.64, 0), (Lg * 0.62, 0.008)
        contorno_hoja.append(((1 - s) ** 2 * p0[0] + 2 * (1 - s) * s * c[0] + s * s * p1[0], (1 - s) ** 2 * p0[1] + 2 * (1 - s) * s * c[1] + s * s * p1[1]))
    contorno_hoja += [(0, 0.06), (-0.04, 0.0)]
    contorno_brazo = [(0, -0.03), (-Lg * 0.2, -0.05), (-Lg * 0.2, 0.0), (0, 0.03)]

    eje = vacio("eje", sujeto, rot=(0, 0, 0.18))
    mitades = []
    for signo in (1, -1):
        g = vacio(f"mitad{signo}", eje, (0, 0, signo * 0.012))
        poner(hijo(pieza_plana(f"hoja{signo}", contorno_hoja, 0.024, 0.006), g), acero)
        poner(hijo(pieza_plana(f"brazo{signo}", contorno_brazo, 0.028, 0.006), g), acero)
        bpy.ops.mesh.primitive_torus_add(major_radius=m["anillo"], minor_radius=0.018, major_segments=48, minor_segments=16)
        an = bpy.context.object; an.scale = (1, m["ovalo"], 1); activo(an); bpy.ops.object.transform_apply(scale=True); suavizar(an, 80, aplicar=False)
        poner(hijo(an, g, (-Lg * 0.2 - m["anillo"] * 0.85, signo * -0.04, 0)), anillo_m)
        mitades.append((g, signo))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.05, vertices=32)
    tor = bpy.context.object; suavizar(tor, 40, aplicar=False); poner(hijo(tor, eje), acero)

    pg = vacio("peine", sujeto, (0.15, -0.42, -0.25), (0.12, 0.25, -0.08))
    PL = m["peineLargo"]
    poner(hijo(caja_redonda("peine_lomo", PL, 0.12, 0.025, 0.012), pg), peine_m)
    for i in range(round(PL / 0.034)):
        poner(hijo(caja_redonda(f"diente{i}", 0.012, 0.16, 0.022, 0.005, 2), pg, (-PL / 2 + 0.03 + i * 0.034, -0.12, 0)), peine_m)

    def animar(an):
        a = math.radians(m["aperturaMax"]) * an["abre"]
        for g, signo in mitades: g.rotation_euler = (0, 0, signo * a / 2)
elif SPEC.get("piezas"):
    # Receta declarativa (src/anuncio/piezas.js): grupos y piezas con la malla exacta de three.js.
    PZ = SPEC["piezas"]
    grupos_b = {}
    for g in PZ["grupos"]:  # los padres vienen antes que los hijos
        e = vacio("g_" + g["id"], grupos_b.get(g["padre"], sujeto), tuple(g["pos"]), tuple(g["rot"]))
        e.scale = tuple(g["esc"])
        grupos_b[g["id"]] = e
    cache_mat = {}
    for x in PZ["partes"]:
        mm = x["mat"]
        clave = json.dumps(mm, sort_keys=True)
        if clave not in cache_mat:
            cache_mat[clave] = material("m%d" % len(cache_mat), mm["color"], mm.get("rough", 0.5), mm.get("metal", 0.0), mm.get("coat", 0.0), mm.get("sheen", 0.0), mm.get("aniso", 0.0), mm.get("ruido", 0.0), mm.get("trans", 0.0), mm.get("ior", 1.5), mm.get("emisivo", 0.0))
        v, ix = x["malla"]["v"], x["malla"]["i"]
        verts = [(v[k], v[k + 1], v[k + 2]) for k in range(0, len(v), 3)]
        caras = [(ix[k], ix[k + 1], ix[k + 2]) for k in range(0, len(ix), 3)]
        o = objeto_malla(x["id"], verts, caras)
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(o.data); bm.free()
        hijo(o, grupos_b.get(x["g"], sujeto), tuple(x["pos"]), tuple(x["rot"]))
        o.scale = tuple(x["esc"])
        suavizar(o, 40, aplicar=False)
        poner(o, cache_mat[clave])

    def animar(an):
        for gid, tr in an["grupos"].items():
            e = grupos_b[gid]
            e.location = tuple(tr["pos"]); e.rotation_euler = tuple(tr["rot"]); e.scale = tuple(tr["esc"])
else:
    raise SystemExit(f"sujeto sin modelo Blender: {SPEC['sujeto']}")

# ── Luz (la misma receta de Escena3D.tsx: llave, softboxes del entorno, contraluz, cielo) ──
lado = L.get("lado", 1)
TEMP = SPEC["temp"]
ACENTO = SPEC["acento"]


def luz(nombre, tipo, pos, energia, color, mira=(0, 0, 0), **kw):
    dt = bpy.data.lights.new(nombre, tipo); dt.energy = energia; dt.color = color[:3]
    for k, v in kw.items(): setattr(dt, k, v)
    o = bpy.data.objects.new(nombre, dt); esc.collection.objects.link(o)
    o.parent = raiz; o.location = pos
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (Vector(mira) - Vector(pos)).to_track_quat("-Z", "Y")
    return o


E = SPEC.get("energias", {})
llave = luz("llave", "SUN", SPEC["cuadros"][0]["llave"], E.get("llave", 2.6), lin(TEMP), angle=math.radians(4))
luz("techo", "AREA", (0, 5, 1), E.get("techo", 200), lin(TEMP), shape="RECTANGLE", size=8, size_y=3)
luz("lateral", "AREA", (-5 * lado, 1, 2), E.get("lateral", 200), lin(TEMP), shape="RECTANGLE", size=4, size_y=6)
luz("acento", "AREA", (5 * lado, 1, -3), E.get("acento", 260), lin(ACENTO), shape="RECTANGLE", size=2, size_y=6)
luz("frente", "AREA", (0, 0, 6), E.get("frente", 40), lin("#FFFFFF"), shape="DISK", size=3)
luz("contraluz", "SPOT", (-2.8 * lado, 2.2, -3.2), L.get("rimFuerza", 3) * E.get("rim", 110), mezcla_hex(ACENTO, "#FFFFFF", 0.45), spot_size=1.1, spot_blend=0.8)
w = bpy.data.worlds.new("cielo"); esc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = mezcla_hex(SPEC["fondo"], TEMP, 0.35)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = E.get("cielo", 0.35)

# ── Cámara (FOV vertical 30°, lente desplazado como setViewOffset de three.js) ──
cd = bpy.data.cameras.new("cam")
cd.sensor_fit = "VERTICAL"
cd.angle_y = math.radians(SPEC["fov"])
cd.clip_start, cd.clip_end = 0.05, 80
cd.shift_x = SPEC["offset"][0] / H
cd.shift_y = -SPEC["offset"][1] / H
cam = bpy.data.objects.new("cam", cd); esc.collection.objects.link(cam); esc.camera = cam
cam.parent = raiz

# ── Cuadro a cuadro ──
t0 = time.time()
cuadros = SPEC["cuadros"]
solo = SPEC.get("solo")  # lista de índices para pruebas
for i, c in enumerate(cuadros):
    if solo is not None and i not in solo: continue
    cam.matrix_basis = mat4(c["cam"])
    sujeto.matrix_basis = mat4(c["obj"])
    llave.location = c["llave"]
    llave.rotation_quaternion = (Vector((0, 0, 0)) - Vector(c["llave"])).to_track_quat("-Z", "Y")
    animar(c["anim"])
    esc.render.filepath = os.path.join(SALIDA, f"f_{i:04d}.png")
    bpy.ops.render.render(write_still=True)
    if i % 15 == 0: print(f"CUADRO {i + 1}/{len(cuadros)} {time.time() - t0:.1f}s", flush=True)
dt = time.time() - t0
json.dump({"cuadros": len(cuadros), "segundos": round(dt, 1), "s_por_cuadro": round(dt / max(1, len(cuadros)), 3)}, open(os.path.join(SALIDA, "tiempo.json"), "w"))
print("LISTO", round(dt, 1), "s", flush=True)
