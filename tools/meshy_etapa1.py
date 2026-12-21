"""Etapa 1: FBX do Meshy (2 soldados numa malha só) -> malhas leves com esqueleto e textura.

Uso: python3 -I tools/meshy_etapa1.py modelo.fbx pasta_saida azul|verm
Precisa de `pip install bpy numpy`. Rode uma vez por personagem e depois a etapa 2.
"""
import bpy, sys, os, numpy as np
from mathutils import Vector

FBX, OUT, WHO = sys.argv[1:4]
H = 1.9                       # altura do boneco no jogo
TEX = 1024
LODS = {'hi': 5000, 'lo': 1500}
# articulações (metros no jogo: x lado, y altura, z frente); os braços e pernas espelham em x
J = dict(hip=(.17, .70, 0), knee=(.21, .36, .02), foot=(.22, .0, .02), sho=(.29, 1.26, -.09), elb=(.36, .90, -.09), hand=(.40, .60, -.07))

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=FBX)
src = next(o for o in bpy.data.objects if o.type == 'MESH')
bpy.context.view_layer.objects.active = src
src.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

# separa pelo lado: azul em x<0, vermelho em x>0
import bmesh
bm = bmesh.new(); bm.from_mesh(src.data)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co.x > 0) == (WHO == 'azul')], context='VERTS')
bm.to_mesh(src.data); bm.free()
co = np.empty(len(src.data.vertices) * 3, 'f'); src.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
lo, hi = co.min(0), co.max(0)
feet = co[co[:, 2] < lo[2] + .1]
head = co[co[:, 2] > hi[2] - .35]
cx, cy, s = (head[:, 0].min() + head[:, 0].max()) / 2, (feet[:, 1].min() + feet[:, 1].max()) / 2, H / (hi[2] - lo[2])
co = (co - [cx, cy, lo[2]]) * s
src.data.vertices.foreach_set('co', co.astype('f').ravel()); src.data.update()
print('tamanho', co.min(0), co.max(0))

def low(name, tris, base):
    o = base.copy(); o.data = base.data.copy(); o.name = name
    bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(o.data.polygons)
    bpy.ops.object.modifier_apply(modifier='d')
    return o

a = low('hi', LODS['hi'], src)
while a.data.uv_layers: a.data.uv_layers.remove(a.data.uv_layers[0])
a.data.uv_layers.new(name='uv')
for p in a.data.polygons: p.use_smooth = True
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')

# esqueleto e pesos automáticos
def b(p, sx=1): return Vector((p[0] * sx, -p[2], p[1]))
arm = bpy.data.objects.new('arm', bpy.data.armatures.new('arm')); bpy.context.collection.objects.link(arm)
bpy.ops.object.select_all(action='DESELECT'); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
def bone(n, h, t):
    e = arm.data.edit_bones.new(n); e.head, e.tail = h, t
bone('pl', b((0, .72, 0)), b((0, 1.25, -.03)))
bone('head', b((0, 1.4, -.02)), b((0, 1.85, 0)))
for sx, i in ((-1, '1'), (1, '2')):
    bone('l' + i, b(J['hip'], sx), b(J['knee'], sx)); bone('k' + i, b(J['knee'], sx), b(J['foot'], sx))
for sx, n in ((1, 'r'), (-1, 'l')):
    bone(n + 'a', b(J['sho'], sx), b(J['elb'], sx)); bone(n + 'e', b(J['elb'], sx), b(J['hand'], sx))
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT'); a.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
a.modifiers.clear()

# assa cor, posição e sombra de contato do modelo original na textura nova
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.use_denoising = False
mat = src.data.materials[0]; nt = mat.node_tree
bc = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].links[0].from_socket
em = nt.nodes.new('ShaderNodeEmission'); out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
nt.links.new(em.outputs[0], out.inputs['Surface'])
geo = nt.nodes.new('ShaderNodeNewGeometry')
lm = bpy.data.materials.new('low'); lm.use_nodes = True; a.data.materials.clear(); a.data.materials.append(lm)
node = lm.node_tree.nodes.new('ShaderNodeTexImage'); lm.node_tree.nodes.active = node
w = bpy.data.worlds.new('w'); sc.world = w
bpy.ops.object.select_all(action='DESELECT'); src.select_set(True); a.select_set(True); bpy.context.view_layer.objects.active = a
for n, sock, typ, smp in (('cor', bc, 'EMIT', 4), ('pos', geo.outputs['Position'], 'EMIT', 1), ('ao', None, 'AO', 24)):
    if sock: nt.links.new(sock, em.inputs[0])
    img = bpy.data.images.new(n, TEX, TEX, float_buffer=n == 'pos'); img.colorspace_settings.name = 'Non-Color' if n != 'cor' else 'sRGB'
    node.image = img; sc.cycles.samples = smp
    bpy.ops.object.bake(type=typ, use_selected_to_active=True, cage_extrusion=.03, max_ray_distance=.08, margin=6)
    px = np.empty(TEX * TEX * 4, 'f'); img.pixels.foreach_get(px)
    np.save(f'{OUT}/{WHO}_{n}.npy', px.reshape(TEX, TEX, 4)[::-1, :, :3].astype('f2'))

# exporta (LOD baixo herda UV e pesos do alto)
def dump(o):
    m = o.data; m.calc_loop_triangles(); names = [g.name for g in o.vertex_groups]
    W = np.zeros((len(m.vertices), len(names)), 'f')
    for v in m.vertices:
        for g in v.groups: W[v.index, g.group] = g.weight
    t = np.array([l for q in m.loop_triangles for l in q.loops])
    vi = np.array([l.vertex_index for l in m.loops])[t]
    np.savez(f'{OUT}/{WHO}_{o.name}.npz', p=np.array([v.co[:] for v in m.vertices], 'f')[vi], n=np.array([c.vector[:] for c in m.corner_normals], 'f')[t],
             uv=np.array([u.uv[:] for u in m.uv_layers[0].data], 'f')[t], w=W[vi], names=names)
    print(o.name, len(t) // 3, 'sem peso:', int((W.sum(1) < .01).sum()))
b2 = low('lo', LODS['lo'], a)
dump(a); dump(b2)
