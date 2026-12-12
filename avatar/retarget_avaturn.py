"""Transfère des animations Mixamo sur l'avatar Avaturn -> models/benjamin-avaturn.glb

Lancer :  blender -b --python avatar/retarget_avaturn.py
Entrées : models/avaturn.glb (export Avaturn, pose en T, sans animation)
          les FBX Mixamo listés dans CLIPS (« Without Skin » ou avec skin, peu importe)

Transfert en orientation monde : pour chaque os,
  cible(f) = Src(f) · Src_repos⁻¹ · A · Cible_repos
où A aligne la direction de l'os cible au repos sur celle de l'os source au repos
(corrige une différence de pose de repos, pose en T / pose en A, sans toucher au vrillage)."""
import bpy, os
from mathutils import Quaternion

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
M = os.path.normpath(ROOT) + '/'
CLIPS = {                      # nom du clip dans le site : fichier Mixamo
    'idle':  'mixamo/Breathing Idle.fbx',
    'wave':  'mixamo/Waving.fbx',
    'talk':  'mixamo/Talking.fbx',
    'point': 'mixamo/Pointing.fbx',
    'pointR': ('mixamo/Pointing.fbx', True),   # miroir : montre vers sa gauche (la droite de l'écran)
    'hello': 'Standing Greeting.fbx',
}
FPS_OUT = 30

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=M + 'avaturn.glb')
tgt = [o for o in sc.objects if o.type == 'ARMATURE'][0]
for pb in tgt.pose.bones: pb.rotation_mode = 'QUATERNION'
tgt.animation_data_create()

def rotq(m): return m.to_3x3().normalized().to_quaternion()
def depth(b):
    d = 0
    while b.parent: b = b.parent; d += 1
    return d

Wt = tgt.matrix_world; WtQ = rotq(Wt); WtQi = WtQ.inverted()
tbones = sorted(tgt.data.bones, key=depth)
T_rest = {b.name: WtQ @ rotq(b.matrix_local) for b in tbones}
ht = tgt.data.bones['Hips']; Pt_rest = Wt @ ht.head_local
FINGERS = ('Middle', 'Ring', 'Pinky')
made = []

def swap(n):
    return n.replace('Left', '#').replace('Right', 'Left').replace('#', 'Right')

def mirror_q(q):           # symétrie par rapport au plan YZ (x -> -x), repère monde
    return Quaternion((q.w, q.x, -q.y, -q.z))

def retarget(name, path, mirror=False):
    before = set(bpy.data.objects); acts_before = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=M + path, automatic_bone_orientation=False)
    src_objs = [o for o in bpy.data.objects if o not in before]
    src = [o for o in src_objs if o.type == 'ARMATURE'][0]
    a_src = src.animation_data.action
    f0, f1 = int(a_src.frame_range[0]), int(a_src.frame_range[1])
    fps_in = sc.render.fps
    step = max(1, round(fps_in / FPS_OUT))
    Ws = src.matrix_world; WsQ = rotq(Ws)
    smap = {b.name: 'mixamorig:' + b.name for b in tbones if ('mixamorig:' + b.name) in src.data.bones}
    S_rest, A = {}, {}
    for b in tbones:
        if b.name not in smap: continue
        sb = src.data.bones[smap[b.name]]
        S_rest[b.name] = mirror_q(WsQ @ rotq(src.data.bones[swap(sb.name)].matrix_local)) if mirror else WsQ @ rotq(sb.matrix_local)
        ds = (Ws.to_3x3() @ (sb.tail_local - sb.head_local)).normalized()
        dt = (Wt.to_3x3() @ (b.tail_local - b.head_local)).normalized()
        A[b.name] = dt.rotation_difference(ds)
    hs = src.data.bones['mixamorig:Hips']; Ps_rest = Ws @ hs.head_local
    ratio = Pt_rest.z / Ps_rest.z

    frames = list(range(f0, f1 + 1, step))
    src_rot, src_hips = [], []
    tgt.animation_data.action = None
    for f in frames:
        sc.frame_set(f)
        if mirror:
            src_rot.append({n: mirror_q(WsQ @ rotq(src.pose.bones[swap(s)].matrix)) for n, s in smap.items()})
            h = Ws @ src.pose.bones['mixamorig:Hips'].head
            src_hips.append(h.copy() * 0 + type(h)((2 * Ps_rest.x - h.x, h.y, h.z)))
        else:
            src_rot.append({n: WsQ @ rotq(src.pose.bones[s].matrix) for n, s in smap.items()})
            src_hips.append(Ws @ src.pose.bones['mixamorig:Hips'].head)

    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    tgt.animation_data.action = act
    for i in range(len(frames)):
        posed, basis = {}, {}
        for b in tbones:
            rest_arm = rotq(b.matrix_local)
            chain = (posed[b.parent.name] @ rotq(b.parent.matrix_local).inverted() @ rest_arm) if b.parent else rest_arm
            if b.name in smap:
                want = WtQi @ (src_rot[i][b.name] @ S_rest[b.name].inverted() @ A[b.name] @ T_rest[b.name])
            else:
                q = Quaternion()
                for fg in FINGERS:
                    if fg in b.name: q = basis.get(b.name.replace(fg, 'Index'), Quaternion())
                want = chain @ q
            basis[b.name] = chain.inverted() @ want
            posed[b.name] = want
        for b in tbones:
            pb = tgt.pose.bones[b.name]
            pb.rotation_quaternion = basis[b.name]
            pb.keyframe_insert('rotation_quaternion', frame=i + 1)
        hp = Pt_rest + (src_hips[i] - Ps_rest) * ratio
        rest = ht.matrix_local
        tgt.pose.bones['Hips'].location = rest.to_3x3().inverted() @ (Wt.inverted() @ hp - rest.translation)
        tgt.pose.bones['Hips'].keyframe_insert('location', frame=i + 1)
    tgt.animation_data.action = None
    for o in src_objs: bpy.data.objects.remove(o)
    for a in set(bpy.data.actions) - acts_before - {act}: bpy.data.actions.remove(a)
    made.append(act)
    print(f'CLIP {name}: {len(frames)} images, {len(frames) / FPS_OUT:.1f} s, {len(smap)}/{len(tbones)} os')

for name, spec in CLIPS.items():
    path, mirror = spec if isinstance(spec, tuple) else (spec, False)
    if os.path.exists(M + path): retarget(name, path, mirror)
    else: print('absent :', path)

# les actions rejoignent la piste NLA de l'armature pour être toutes exportées
sc.render.fps = FPS_OUT
for act in made:
    tr = tgt.animation_data.nla_tracks.new(); tr.name = act.name
    tr.strips.new(act.name, 1, act); tr.mute = True

for img in bpy.data.images:
    w, h = img.size[:]
    if max(w, h) > 2048: img.scale(w * 2048 // max(w, h), h * 2048 // max(w, h))
for o in sc.objects: o.select_set(o is tgt or o.parent is tgt)
bpy.ops.export_scene.gltf(
    filepath=M + 'benjamin-avaturn.glb', export_format='GLB', use_selection=True,
    export_image_format='AUTO', export_jpeg_quality=85,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
    export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True,
    export_optimize_animation_size=True)
print('size', os.path.getsize(M + 'benjamin-avaturn.glb') // 1024, 'Ko')
