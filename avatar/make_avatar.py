"""
Avatar 3D de Benjamin — généré entièrement par script Blender.

Lancer depuis le dossier du site :
    blender --background --python avatar/make_avatar.py

Produit :
    models/benjamin.glb          le modèle (squelette + animations "idle" et "wave", compression Draco)
    avatar/preview_front.png     aperçu de face
    avatar/preview_wave.png      aperçu 3/4 pendant le salut

Modifie les RÉGLAGES ci-dessous puis relance pour changer le look.
"""
import bpy
import math
import os
import random
from mathutils import Vector, Quaternion

# ------------------------------------------------------------------ RÉGLAGES
SKIN        = "#f1cdb4"   # peau
HAIR        = "#6b4529"   # cheveux châtains
HAIR_DARK   = "#472c1b"   # ombre des boucles
SUIT        = "#1d2638"   # costume bleu marine
SUIT_DARK   = "#151c2a"   # revers / plis
SHIRT       = "#f6f7f9"   # chemise blanche
SHOES       = "#93501f"   # derby marron
SOLE        = "#3a2414"   # semelle
EYES        = "#1b1e26"
MOUTH       = "#b8665a"
CURLS       = 70          # nombre de boucles sur le dessus de la tête
SEED        = 7           # change-le pour une autre coiffure

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_GLB = os.path.join(HERE, "..", "models", "benjamin.glb")
# ---------------------------------------------------------------------------

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
random.seed(SEED)


def lin(hex_color):
    h = hex_color.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


def material(name, hex_color, rough=0.55, sheen=0.0):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    m.diffuse_color = lin(hex_color)  # couleur utilisée par l'aperçu Workbench
    bsdf = m.node_tree.nodes.get("Principled BSDF") if m.node_tree else None
    if bsdf:
        bsdf.inputs["Base Color"].default_value = lin(hex_color)
        bsdf.inputs["Roughness"].default_value = rough
    return m


M = {
    "skin": material("Peau", SKIN, 0.5),
    "hair": material("Cheveux", HAIR, 0.6),
    "hair_dark": material("CheveuxOmbre", HAIR_DARK, 0.65),
    "suit": material("Costume", SUIT, 0.7),
    "suit_dark": material("CostumeRevers", SUIT_DARK, 0.6),
    "shirt": material("Chemise", SHIRT, 0.5),
    "shoes": material("Chaussures", SHOES, 0.35),
    "sole": material("Semelle", SOLE, 0.6),
    "eyes": material("Yeux", EYES, 0.2),
    "mouth": material("Bouche", MOUTH, 0.5),
}

parts = []


def only(obj):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def finish(obj, bone, mat):
    """Lisse, applique, et attache la pièce à un os (pondération rigide)."""
    obj.data.materials.append(mat)
    only(obj)
    bpy.ops.object.shade_smooth()
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    vg = obj.vertex_groups.new(name=bone)
    vg.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    parts.append(obj)
    return obj


def sphere(center, radii, bone, mat, seg=32, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=center)
    o = bpy.context.active_object
    o.scale = radii
    if rot:
        o.rotation_euler = [math.radians(a) for a in rot]
    return finish(o, bone, mat)


def align(o, direction):
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(direction.normalized())


def cylinder(p1, p2, r, bone, mat, seg=32):
    p1, p2 = Vector(p1), Vector(p2)
    d = p2 - p1
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=d.length, location=(p1 + p2) / 2)
    o = bpy.context.active_object
    align(o, d)
    return finish(o, bone, mat)


def capsule(p1, p2, r, bone, mat, r2=None):
    """Membre arrondi : cylindre (éventuellement conique) + deux sphères."""
    r2 = r2 or r
    p1, p2 = Vector(p1), Vector(p2)
    d = p2 - p1
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=r, radius2=r2, depth=d.length, location=(p1 + p2) / 2)
    o = bpy.context.active_object
    align(o, d)
    finish(o, bone, mat)
    sphere(p1, (r, r, r), bone, mat)
    sphere(p2, (r2, r2, r2), bone, mat)


def plate(points, y, thickness, bone, mat):
    """Pièce plate (chemise, revers) : polygone (x, z) extrudé vers l'avant à la profondeur y."""
    import bmesh
    me = bpy.data.meshes.new("plate")
    bm = bmesh.new()
    front = [bm.verts.new((x, y - thickness, z)) for x, z in points]
    back = [bm.verts.new((x, y, z)) for x, z in points]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    n = len(points)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front[i], back[i], back[j], front[j]))
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("plate", me)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat)
    only(o)
    vg = o.vertex_groups.new(name=bone)
    vg.add(list(range(len(me.vertices))), 1.0, "REPLACE")
    parts.append(o)
    return o


def rbox(center, size, bevel, bone, mat, rot=None):
    """Boîte aux arêtes arrondies."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    o = bpy.context.active_object
    o.scale = size
    only(o)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if rot:
        o.rotation_euler = [math.radians(a) for a in rot]
    b = o.modifiers.new("Bevel", "BEVEL")
    b.width = bevel
    b.segments = 6
    b.limit_method = "NONE"
    return finish(o, bone, mat)


# ================================================================== TÊTE
# Le personnage regarde vers -Y (vers la caméra dans le site).
HEAD_C = Vector((0, 0, 1.665))
sphere(HEAD_C, (0.168, 0.165, 0.205), "Head", M["skin"])                        # crâne + visage
sphere((0, -0.168, 1.64), (0.018, 0.022, 0.03), "Head", M["skin"])              # nez
for s in (1, -1):
    sphere((0.168 * s, 0.01, 1.655), (0.025, 0.04, 0.052), "Head", M["skin"])   # oreilles
    sphere((0.062 * s, -0.152, 1.675), (0.019, 0.012, 0.026), "Head", M["eyes"])  # yeux
    sphere((0.064 * s, -0.153, 1.727), (0.033, 0.01, 0.008), "Head", M["hair_dark"], rot=(0, -8 * s, 0))  # sourcils
sphere((0, -0.152, 1.588), (0.03, 0.01, 0.007), "Head", M["mouth"])             # bouche

# Cheveux : une calotte courte sur les côtés + des boucles en volume sur le dessus
sphere((0, 0.02, 1.71), (0.182, 0.18, 0.17), "Head", M["hair_dark"])
for i in range(CURLS):
    # point aléatoire sur le dessus de la tête, plus dense vers l'avant
    theta = random.uniform(0, 2 * math.pi)
    phi = random.uniform(0, math.radians(68))
    nx = math.sin(phi) * math.cos(theta)
    ny = math.sin(phi) * math.sin(theta)
    nz = math.cos(phi)
    if ny > 0.75:  # peu de boucles tout à l'arrière
        continue
    pos = Vector((nx * 0.175, ny * 0.17 + 0.0, 1.73 + nz * 0.13))
    pos.z += 0.045 * (1 - abs(nx))          # plus de volume au centre
    pos.y -= 0.02 * max(0, -ny)            # la mèche tombe un peu vers l'avant
    r = random.uniform(0.034, 0.05)
    mat = M["hair"] if random.random() > 0.3 else M["hair_dark"]
    sphere(pos, (r, r, r * 0.85), "Head", mat, seg=16)
# quelques boucles qui tombent sur le front
for x, z in ((-0.07, 1.785), (0.0, 1.8), (0.065, 1.79), (0.11, 1.77), (-0.115, 1.765)):
    sphere((x, -0.145, z), (0.042, 0.035, 0.036), "Head", M["hair"], seg=16)

# ================================================================== COU / BUSTE
cylinder((0, 0, 1.40), (0, 0, 1.52), 0.055, "Neck", M["skin"])
# col de chemise
sphere((0, -0.005, 1.43), (0.075, 0.07, 0.035), "Neck", M["shirt"])

# Veste : un seul volume du haut du buste jusqu'aux hanches
rbox((0, 0, 1.14), (0.39, 0.235, 0.56), 0.065, "Chest", M["suit"])
FRONT = -0.1175  # face avant de la veste
# chemise blanche visible dans le V
plate([(-0.07, 1.385), (0.07, 1.385), (0.0, 1.17)], FRONT, 0.004, "Chest", M["shirt"])
# revers de la veste qui bordent le V
for s in (1, -1):
    plate([(0.07 * s, 1.385), (0.112 * s, 1.37), (0.018 * s, 1.155), (0.0, 1.17)], FRONT - 0.002, 0.006, "Chest", M["suit_dark"])
# boutons
for z in (1.12, 1.03):
    sphere((0, FRONT - 0.004, z), (0.011, 0.006, 0.011), "Chest", M["suit_dark"], seg=16)

# Bassin (pantalon)
rbox((0, 0.005, 0.93), (0.33, 0.21, 0.14), 0.06, "Hips", M["suit"])

# ================================================================== BRAS / JAMBES
BONES = {}  # (tête, queue, parent)
BONES["Hips"] = ((0, 0, 0.90), (0, 0, 1.00), None)
BONES["Spine"] = ((0, 0, 1.00), (0, 0, 1.18), "Hips")
BONES["Chest"] = ((0, 0, 1.18), (0, 0, 1.40), "Spine")
BONES["Neck"] = ((0, 0, 1.40), (0, 0, 1.50), "Chest")
BONES["Head"] = ((0, 0, 1.50), (0, 0, 1.86), "Neck")

for s, side in ((1, "L"), (-1, "R")):
    sh = Vector((0.19 * s, 0, 1.365))
    el = Vector((0.265 * s, 0.01, 1.10))
    wr = Vector((0.315 * s, -0.01, 0.865))
    ha = Vector((0.33 * s, -0.015, 0.77))
    BONES[f"UpperArm.{side}"] = (tuple(sh), tuple(el), "Chest")
    BONES[f"ForeArm.{side}"] = (tuple(el), tuple(wr), f"UpperArm.{side}")
    BONES[f"Hand.{side}"] = (tuple(wr), tuple(ha), f"ForeArm.{side}")

    sphere(sh + Vector((-0.012 * s, 0, -0.01)), (0.06, 0.062, 0.052), f"UpperArm.{side}", M["suit"])  # épaule
    capsule(sh, el, 0.055, f"UpperArm.{side}", M["suit"], 0.05)
    capsule(el, wr - (wr - el).normalized() * 0.03, 0.05, f"ForeArm.{side}", M["suit"], 0.046)
    cylinder(wr - (wr - el).normalized() * 0.045, wr + (wr - el).normalized() * 0.005, 0.04, f"ForeArm.{side}", M["shirt"])  # poignet de chemise
    hand_c = wr + (ha - wr) * 0.55
    sphere(hand_c, (0.036, 0.03, 0.058), f"Hand.{side}", M["skin"])
    sphere(wr + (ha - wr) * 0.35 + Vector((0, -0.03, 0)), (0.015, 0.015, 0.024), f"Hand.{side}", M["skin"])  # pouce

    hip = Vector((0.085 * s, 0, 0.90))
    knee = Vector((0.09 * s, -0.005, 0.50))
    ankle = Vector((0.09 * s, 0, 0.11))
    BONES[f"UpLeg.{side}"] = (tuple(hip), tuple(knee), "Hips")
    BONES[f"Leg.{side}"] = (tuple(knee), tuple(ankle), f"UpLeg.{side}")
    BONES[f"Foot.{side}"] = (tuple(ankle), (0.09 * s, -0.13, 0.04), f"Leg.{side}")

    capsule(hip, knee, 0.075, f"UpLeg.{side}", M["suit"], 0.062)
    capsule(knee, ankle + Vector((0, 0, 0.03)), 0.06, f"Leg.{side}", M["suit"], 0.052)
    # derby marron
    rbox((0.09 * s, -0.04, 0.06), (0.11, 0.26, 0.085), 0.04, f"Foot.{side}", M["shoes"])
    rbox((0.09 * s, -0.04, 0.016), (0.115, 0.265, 0.032), 0.012, f"Foot.{side}", M["sole"])
    rbox((0.09 * s, -0.09, 0.1), (0.05, 0.07, 0.012), 0.005, f"Foot.{side}", M["sole"], rot=(-20, 0, 0))  # laçage

# ================================================================== FUSION + SQUELETTE
only(parts[0])
for p in parts:
    p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
body = bpy.context.active_object
body.name = "Benjamin"

bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
arm = bpy.context.active_object
arm.name = "Rig"
eb = arm.data.edit_bones
for b in list(eb):
    eb.remove(b)
for name, (head, tail, parent) in BONES.items():
    b = eb.new(name)
    b.head, b.tail = head, tail
    b.roll = 0
for name, (_, _, parent) in BONES.items():
    if parent:
        eb[name].parent = eb[parent]
        eb[name].use_connect = False
bpy.ops.object.mode_set(mode="OBJECT")

mod = body.modifiers.new("Armature", "ARMATURE")
mod.object = arm
body.parent = arm

# ================================================================== ANIMATIONS
pose = arm.pose.bones
for pb in pose:
    pb.rotation_mode = "QUATERNION"


def wq(bone, axis_world, deg):
    """Rotation autour d'un axe du monde, exprimée dans l'espace local de l'os."""
    m = arm.data.bones[bone].matrix_local.to_3x3().inverted()
    return Quaternion((m @ Vector(axis_world)).normalized(), math.radians(deg))


def reset():
    for pb in pose:
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.location = (0, 0, 0)


def key(bone, frame, q=None, loc=None):
    pb = pose[bone]
    if q is not None:
        pb.rotation_quaternion = q
        pb.keyframe_insert("rotation_quaternion", frame=frame)
    if loc is not None:
        pb.location = loc
        pb.keyframe_insert("location", frame=frame)


arm.animation_data_create()
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)

# --- idle : respiration, léger balancement, en boucle (90 images = 3 s)
idle = bpy.data.actions.new("idle")
idle.use_fake_user = True
arm.animation_data.action = idle
reset()
for f, chest, head_z, head_x, arms, bob in (
    (1, 0, 0, 0, 0, 0),
    (31, 1.8, 4, -1.5, 2.5, -0.004),
    (61, 0.6, -3, 1, 1, -0.002),
    (91, 0, 0, 0, 0, 0),
):
    key("Chest", f, wq("Chest", X, -chest))
    key("Head", f, wq("Head", Z, head_z) @ wq("Head", X, head_x))
    key("UpperArm.L", f, wq("UpperArm.L", Y, -arms))
    key("UpperArm.R", f, wq("UpperArm.R", Y, arms))
    key("Hips", f, loc=(0, bob, 0))

# --- wave : coucou de la main droite (60 images = 2 s), commence et finit au repos
wave = bpy.data.actions.new("wave")
wave.use_fake_user = True
arm.animation_data.action = wave
reset()
arm_up = {1: 0, 12: 128, 48: 128, 60: 0}
fore = {1: 0, 12: 25, 18: 48, 24: 12, 30: 48, 36: 12, 42: 45, 48: 20, 60: 0}
tilt = {1: 0, 14: 6, 46: 6, 60: 0}
for f, a in arm_up.items():
    key("UpperArm.R", f, wq("UpperArm.R", Y, a) @ wq("UpperArm.R", X, -12 if a else 0))
for f, a in fore.items():
    key("ForeArm.R", f, wq("ForeArm.R", Y, a))
    key("Hand.R", f, wq("Hand.R", Y, a * 0.3))
for f, a in tilt.items():
    key("Head", f, wq("Head", Y, a))
    key("Chest", f, wq("Chest", Y, -a * 0.4))

arm.animation_data.action = idle
scene.frame_start, scene.frame_end = 1, 91

# ================================================================== APERÇUS
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 700, 900

cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 70
cam = bpy.data.objects.new("Cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam


def shot(loc, target, path, action, frame):
    arm.animation_data.action = action
    scene.frame_set(frame)
    cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


shot((0, -6.2, 1.0), (0, 0, 0.95), os.path.join(HERE, "preview_front.png"), idle, 1)
shot((2.6, -5.6, 1.3), (0, 0, 1.0), os.path.join(HERE, "preview_wave.png"), wave, 24)
# ---- Portrait éclairé (Eevee) pour l'image d'aperçu de partage (og-image)
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = eng
        break
    except TypeError:
        pass
scene.render.resolution_x, scene.render.resolution_y = 900, 1100
scene.view_settings.view_transform = "AgX"
world = bpy.data.worlds.new("W")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.82, 0.84, 0.9, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.35
scene.world = world


def light(name, kind, loc, energy, size, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, kind)
    d.energy, d.color = energy, color
    if kind == "AREA":
        d.size = size
    o = bpy.data.objects.new(name, d)
    o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.2)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(o)


light("Key", "AREA", (2.5, -3.2, 2.6), 380, 2.5, (1, 0.96, 0.92))
light("Fill", "AREA", (-3, -2.5, 1.4), 120, 3, (0.85, 0.9, 1))
light("Rim", "AREA", (-1.5, 3, 2.8), 450, 2, (0.55, 0.62, 1))
cam_data.lens = 85
shot((1.5, -4.6, 1.5), (0.1, 0, 1.3), os.path.join(HERE, "portrait.png"), wave, 24)

arm.animation_data.action = idle
scene.frame_set(1)

# ================================================================== EXPORT
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
only(body)
arm.select_set(True)
opts = dict(
    filepath=os.path.abspath(OUT_GLB),
    export_format="GLB",
    use_selection=True,
    export_animations=True,
    export_animation_mode="ACTIONS",
    export_skins=True,
    export_yup=True,
)
try:
    bpy.ops.export_scene.gltf(**opts, export_draco_mesh_compression_enable=True)
except Exception as err:  # Draco indisponible : export sans compression
    print("Draco indisponible, export simple :", err)
    bpy.ops.export_scene.gltf(**opts)
print("OK ->", os.path.abspath(OUT_GLB))
