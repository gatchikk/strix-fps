"""FBX de uma arma do Meshy -> modelos/arma_NOME.bin (malhas leves) e modelos/arma_NOME.jpg (textura).

Uso: python3 -I tools/meshy_arma.py arma.fbx modelos NOME COMPRIMENTO [+x|-x] [semskin]
Ex.: python3 -I tools/meshy_arma.py pistola.fbx modelos pistola .4 -x
COMPRIMENTO em metros no jogo; o último valor é o lado para onde o cano aponta no arquivo.
Com `semskin` a máscara sai vazia e a cor não é ajustada (usado no braço com luva).
Precisa de `pip install bpy numpy pillow`. Depois ligue o arquivo à arma em ARM (js/models.js).

A textura tem duas metades: em cima a cor, embaixo a máscara da skin (branco = parte que a skin pinta).
A máscara é a parte cinza claro do modelo; a cor é ajustada para o cinza médio dessa parte valer .66.

Formato do .bin: uint32 com o tamanho do cabeçalho, cabeçalho JSON (múltiplo de 4) e, para cada malha,
pos int16x4 (metros*16000), normal int8x4, uv uint16x2 e índice uint16. Eixos do jogo: cano em -z, y para cima.
"""
import bpy, sys, os, json, numpy as np
from PIL import Image

FBX, OUT, NAME, LEN = sys.argv[1:5]
DIR = 1 if (sys.argv[5] if len(sys.argv) > 5 else '-x') == '+x' else -1
SKIN = 'semskin' not in sys.argv
TEX = 1024
LODS = {'hi': 4000, 'lo': 600}      # hi: primeira pessoa; lo: na mão dos soldados e no chão

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=FBX)
src = next(o for o in bpy.data.objects if o.type == 'MESH')

def only(*os_):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_: o.select_set(True)
    bpy.context.view_layer.objects.active = os_[-1]

only(src)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

def low(name, tris, base):
    o = base.copy(); o.data = base.data.copy(); o.name = name
    bpy.context.collection.objects.link(o); only(o)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(o.data.polygons)
    bpy.ops.object.modifier_apply(modifier='d')
    return o

a = low('hi', LODS['hi'], src)
while a.data.uv_layers: a.data.uv_layers.remove(a.data.uv_layers[0])
a.data.uv_layers.new(name='uv')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.shade_smooth_by_angle(angle=.6)

# assa a cor e a sombra de contato do original na textura nova
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.use_denoising = False
mat = src.data.materials[0]; nt = mat.node_tree
bc = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].links[0].from_socket
em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(bc, em.inputs[0])
nt.links.new(em.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Surface'])
lm = bpy.data.materials.new('low'); lm.use_nodes = True; a.data.materials.clear(); a.data.materials.append(lm)
node = lm.node_tree.nodes.new('ShaderNodeTexImage'); lm.node_tree.nodes.active = node
sc.world = bpy.data.worlds.new('w')
size = max(src.dimensions); tex = {}
only(src, a)
for n, typ, smp in (('cor', 'EMIT', 4), ('ao', 'AO', 24)):
    img = bpy.data.images.new(n, TEX, TEX); img.colorspace_settings.name = 'sRGB' if n == 'cor' else 'Non-Color'
    node.image = img; sc.cycles.samples = smp
    bpy.ops.object.bake(type=typ, use_selected_to_active=True, cage_extrusion=size * .012, max_ray_distance=size * .03, margin=8)
    px = np.empty(TEX * TEX * 4, 'f'); img.pixels.foreach_get(px); tex[n] = px.reshape(TEX, TEX, 4)[::-1, :, :3]

ss = lambda lo, hi, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1))
c = tex['cor']; lum = c @ np.array([.3, .59, .11], 'f'); sat = (c.max(-1) - c.min(-1)) / (c.max(-1) + 1e-4)
mask = ss(.28, .42, lum) * (1 - ss(.22, .34, sat)) * SKIN
ref = float(np.median(lum[mask > .9])) if SKIN else .66; print('parte da skin: %.0f%%, cinza médio %.2f' % (100 * (mask > .5).mean(), ref))
c = c * (1 + (mask * (.66 / ref - 1)))[..., None] * (.6 + .4 * ss(0, .8, tex['ao'][..., :1]))
im = np.concatenate([c.clip(0, 1), np.repeat(mask[..., None], 3, 2)])
Image.fromarray((im * 255).astype('u1')).save(f'{OUT}/arma_{NAME}.jpg', quality=82)

# exporta (a malha simples herda a UV da outra)
b = low('lo', LODS['lo'], a)
co = np.array([v.co[:] for v in a.data.vertices], 'f'); lo_, hi_ = co.min(0), co.max(0)
cen, s = (lo_ + hi_) / 2, float(LEN) / (hi_[0] - lo_[0])
axes = lambda v: np.stack([-DIR * v[:, 1], v[:, 2], -DIR * v[:, 0]], 1)
head, blob = {}, b''
for o in (a, b):
    m = o.data; m.calc_loop_triangles()
    t = np.array([l for q in m.loop_triangles for l in q.loops]); vi = np.array([l.vertex_index for l in m.loops])[t]
    P = axes((np.array([v.co[:] for v in m.vertices], 'f') - cen) * s)[vi]; N = axes(np.array([x.vector[:] for x in m.corner_normals], 'f')[t])
    U = np.array([u.uv[:] for u in m.uv_layers[0].data], 'f')[t]
    rec = np.zeros(len(P), dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('u', '<u2', 2)])
    rec['p'][:, :3] = np.round(P * 16000); rec['n'][:, :3] = np.round(N * 127); rec['u'] = np.round(U.clip(0, 1) * 65535)
    un, ix = np.unique(rec, return_inverse=True); ix = ix.ravel().astype('<u2'); assert len(un) < 65536
    head[o.name] = dict(o=len(blob), v=len(un), i=len(ix))
    blob += b''.join(un[f].tobytes() for f in 'pnu') + ix.tobytes(); blob += b'\0' * (-len(blob) % 4)
    print(o.name, len(un), 'vértices', len(ix) // 3, 'triângulos', 'tamanho', P.min(0), P.max(0))
h = json.dumps(head).encode(); h += b' ' * (-len(h) % 4)
open(f'{OUT}/arma_{NAME}.bin', 'wb').write(np.uint32(len(h)).tobytes() + h + blob)
