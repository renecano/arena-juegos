"""Taller de ilustraciones con Blender (pip install bpy). Materiales de juguete, luz de estudio y ayudas de modelado.
Uso: python3 tools/render/<escena>.py [calidad 1-100] [salida]"""
import bpy, math, random, sys
from mathutils import Vector, Matrix, noise

def rgb(h, a=1):
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return (*[f((h >> s & 255) / 255) for s in (16, 8, 0)], a)

def empieza(w, h, muestras=64, transparente=False, vista='Khronos PBR Neutral', aspecto='None', expo=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = muestras; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 6; s.cycles.transparent_max_bounces = 6; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100; s.render.film_transparent = transparente; s.view_settings.view_transform = vista
    try: s.view_settings.look = aspecto
    except TypeError: pass
    s.view_settings.exposure = expo; s.world = bpy.data.worlds.new('m'); random.seed(7); _mats.clear(); return s

def cielo(arriba, abajo, fuerza=1):
    w = bpy.context.scene.world; w.use_nodes = True; n = w.node_tree; n.nodes.clear()
    o, b, r, g, t = n.nodes.new('ShaderNodeOutputWorld'), n.nodes.new('ShaderNodeBackground'), n.nodes.new('ShaderNodeValToRGB'), n.nodes.new('ShaderNodeSeparateXYZ'), n.nodes.new('ShaderNodeTexCoord')
    r.color_ramp.elements[0].color = rgb(abajo); r.color_ramp.elements[1].color = rgb(arriba); r.color_ramp.elements[0].position = .02; r.color_ramp.elements[1].position = .42
    n.links.new(t.outputs['Generated'], g.inputs[0]); n.links.new(g.outputs['Z'], r.inputs[0]); n.links.new(r.outputs[0], b.inputs[0]); n.links.new(b.outputs[0], o.inputs[0]); b.inputs[1].default_value = fuerza

def luz(tipo, pos, hacia, fuerza, color=0xffffff, tam=1):
    l = bpy.data.lights.new('l', tipo); l.energy = fuerza; l.color = rgb(color)[:3]
    if tipo == 'SUN': l.angle = tam
    elif tipo == 'AREA': l.size = tam
    else: l.shadow_soft_size = tam
    o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o

def camara(pos, hacia, lente=50, foco=None, f=4):
    c = bpy.data.cameras.new('c'); c.lens = lente; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    if foco: c.dof.use_dof = True; c.dof.focus_distance = foco; c.dof.aperture_fstop = f
    return o

_mats = {}
def mat(color, tipo='vinil', color2=None, escala=1, brilla=0, rug=None):
    """vinil, goma, oro, metal, madera, piedra, musgo, tela, pasto, papel, cristal, luz"""
    k = (color, tipo, color2, escala, brilla, rug)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new(tipo); m.use_nodes = True; n = m.node_tree; b = n.nodes.get('Principled BSDF'); I = b.inputs; c = rgb(color); I['Base Color'].default_value = c
    R = {'vinil': .32, 'goma': .22, 'oro': .2, 'metal': .28, 'madera': .6, 'piedra': .85, 'musgo': .95, 'tela': .8, 'pasto': .9, 'papel': .9, 'cristal': .04, 'luz': .5}[tipo]; I['Roughness'].default_value = rug if rug is not None else R
    if tipo in ('vinil', 'goma', 'papel'): I['Subsurface Weight'].default_value = .12; I['Subsurface Radius'].default_value = (.25, .12, .08); I['Subsurface Scale'].default_value = .2
    if tipo in ('vinil', 'goma'): I['Coat Weight'].default_value = .35; I['Coat Roughness'].default_value = .18
    if tipo in ('oro', 'metal'): I['Metallic'].default_value = 1
    if tipo == 'cristal': I['Transmission Weight'].default_value = 1; I['IOR'].default_value = 1.4
    if brilla or tipo == 'luz': I['Emission Color'].default_value = c; I['Emission Strength'].default_value = brilla or 4
    tc = n.nodes.new('ShaderNodeTexCoord')
    def ruido(e, d=6, st=(1, 1, 1), t='Noise'):
        mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = st; x = n.nodes.new(f'ShaderNodeTex{t}'); x.inputs['Scale'].default_value = e * escala
        if t == 'Noise': x.inputs['Detail'].default_value = d
        n.links.new(tc.outputs['Object'], mp.inputs[0]); n.links.new(mp.outputs[0], x.inputs['Vector']); return x.outputs[0]
    def relieve(h, f, d=.02):
        q = n.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = f; q.inputs['Distance'].default_value = d; n.links.new(h, q.inputs['Height']); n.links.new(q.outputs[0], I['Normal'])
    def mezcla(h, a, z, p0=.35, p1=.65):
        r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = a, z; r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = p0, p1; n.links.new(h, r.inputs[0]); n.links.new(r.outputs[0], I['Base Color'])
    osc = rgb(color2) if color2 is not None else (*[x * .45 for x in c[:3]], 1)
    if tipo == 'vinil': relieve(ruido(26, 4), .12, .01)
    elif tipo == 'goma': relieve(ruido(9, 8), .16, .015)
    elif tipo in ('oro', 'metal'): relieve(ruido(12, 8), .1, .01)
    elif tipo == 'madera': h = ruido(2.6, 9, (1, 1, 9)); mezcla(h, osc, c); relieve(h, .7, .03)
    elif tipo == 'piedra': h = ruido(3.4, 12); mezcla(h, osc, c, .3, .6); relieve(ruido(7, 14), .75, .05)
    elif tipo == 'musgo': h = ruido(16, 10); mezcla(h, osc, c); relieve(h, 1, .08)
    elif tipo == 'tela': relieve(ruido(70, 2), .25, .008)
    elif tipo == 'pasto': mezcla(ruido(1.1, 8), osc, c)
    _mats[k] = m; return m

def pon(o, m=None, pos=(0, 0, 0), rot=(0, 0, 0), esc=1, liso=True, sub=0, bisel=0):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    o.location, o.rotation_euler = pos, rot; o.scale = esc if hasattr(esc, '__len__') else (esc,) * 3
    if bisel: b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 4; b.limit_method = 'ANGLE'
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
    if liso: o.data.shade_smooth()
    return o
def _u(): return bpy.context.object
def bola(m, pos, r=1, esc=(1, 1, 1), rot=(0, 0, 0), seg=48): bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1); return pon(_u(), m, pos, rot, [r * e for e in esc])
def caja(m, pos, tam, rot=(0, 0, 0), bisel=.06): bpy.ops.mesh.primitive_cube_add(size=1); o = _u(); o.data.transform(Matrix.Diagonal((*tam, 1))); return pon(o, m, pos, rot, 1, True, 0, bisel)
def cil(m, pos, r, h, r2=None, rot=(0, 0, 0), bisel=.04, seg=48): bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h); return pon(_u(), m, pos, rot, 1, True, 0, bisel)
def dona(m, pos, r, g, rot=(0, 0, 0), esc=1): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=g, major_segments=72, minor_segments=20); return pon(_u(), m, pos, rot, esc)
def tubo(m, pts, r=.1, radios=None, cerrado=False):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 3; s.use_cyclic_u = cerrado; s.resolution_u = 16
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = radios[i] if radios else 1
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def malla(m, v, f, pos=(0, 0, 0), rot=(0, 0, 0), esc=1, liso=True, sub=0, grosor=0, bisel=0):
    d = bpy.data.meshes.new('m'); d.from_pydata(v, [], f); d.update(); o = bpy.data.objects.new('m', d); bpy.context.collection.objects.link(o); d.materials.append(m)
    if grosor: g = o.modifiers.new('g', 'SOLIDIFY'); g.thickness = grosor; g.offset = 0
    return pon(o, None, pos, rot, esc, liso, sub, bisel)
def perfil(m, pts, pos=(0, 0, 0), rot=(0, 0, 0), esc=1, seg=48, onda=None, sub=1, mats=None):
    """Torno: gira un perfil (radio, alto). onda(ángulo, t) multiplica el radio. mats(i_ángulo) elige material por gajo."""
    v = [(r * (onda(2 * math.pi * i / seg, j / (len(pts) - 1)) if onda else 1) * math.cos(2 * math.pi * i / seg), r * (onda(2 * math.pi * i / seg, j / (len(pts) - 1)) if onda else 1) * math.sin(2 * math.pi * i / seg), z) for j, (r, z) in enumerate(pts) for i in range(seg)]
    f = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(len(pts) - 1) for i in range(seg)]
    o = malla(m if not isinstance(m, list) else m[0], v, f, pos, rot, esc, True, sub)
    if isinstance(m, list):
        for x in m[1:]: o.data.materials.append(x)
        for i, p in enumerate(o.data.polygons): p.material_index = mats(i % seg)
    return o
def deforma(o, f):
    for v in o.data.vertices: v.co = f(v.co)
    o.data.update(); return o
def pelos(o, m, n=8000, largo=.12, grosor=.008, hijos=0, semilla=1):
    o.data.materials.append(m); p = o.modifiers.new('p', 'PARTICLE_SYSTEM').particle_system; s = p.settings; s.type = 'HAIR'; s.count = n; s.hair_length = largo; s.root_radius = 1; s.tip_radius = .15; s.radius_scale = grosor; s.material = len(o.data.materials); s.use_advanced_hair = True; s.brownian_factor = largo * .18; s.hair_step = 3; s.render_step = 3; p.seed = semilla
    if hijos: s.child_type = 'INTERPOLATED'; s.rendered_child_count = hijos; s.child_length = 1; s.clump_factor = .3
    return p
# --- Piezas con vida
NEGRO, BLANCO = 0x0b090d, 0xffffff
def ojos(pos, e=1, sep=.42, mira=(0, 0), alto=1.5):
    """Ojos ovalados negros con brillo, mirando hacia -Y."""
    x, y, z = pos
    for s in (-1, 1): bola(mat(NEGRO, 'goma', rug=.08), (x + s * sep / 2 * e, y, z), .13 * e, (.72, .35, alto)); bola(mat(BLANCO, 'luz', brilla=1.2), (x + s * sep / 2 * e + .035 * e, y - .045 * e, z + .09 * e), .034 * e)
def sonrisa(pos, e=1, ancho=.5, dientes=True):
    x, y, z = pos; n = 14; ar = [(x + (i / n - .5) * ancho * e, y + abs(i / n - .5) ** 2 * .12 * e, z - (math.sin(i / n * math.pi)) * .05 * e) for i in range(n + 1)]; ab = [(p[0] * 1 + (x - p[0]) * .12, p[1], z - math.sin(i / n * math.pi) ** .8 * ancho * .55 * e) for i, p in enumerate(ar)]
    malla(mat(0x4a0a16, 'goma'), ar + ab, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], grosor=.03 * e)
    if dientes: malla(mat(0xfffbef, 'vinil'), [(p[0], p[1] - .025 * e, p[2]) for p in ar] + [(p[0], p[1] - .025 * e, p[2] - math.sin(i / n * math.pi) ** .5 * ancho * .2 * e) for i, p in enumerate(ar)], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], grosor=.02 * e)
def guante(pos, e=1, rot=(0, 0, 0), color=0xffc91f, dedos=(1, 1, 1), puno=True):
    m = mat(color, 'goma'); g = []
    g.append(bola(m, (0, 0, .02), .3, (1, .62, 1.02)))
    for i, d in enumerate(dedos):
        a = (i - 1) * .32; L = .46 if d else .2; g.append(tubo(m, [(math.sin(a) * .16, 0, .18), (math.sin(a) * .36, 0, .22 + L * .5), (math.sin(a) * .46, -.05, .24 + L)], .115))
    g.append(tubo(m, [(-.18, 0, -.02), (-.4, -.03, .08), (-.5, -.05, .26)], .11)); g.append(dona(m, (0, 0, -.27), .2, .085, esc=(1, .8, 1)))
    for i in (-1, 0, 1): g.append(tubo(mat(0x3a2a10, 'goma'), [(i * .1, -.18, -.06), (i * .11, -.2, .1)], .014))
    p = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(p)
    for o in g: o.parent = p
    p.location, p.rotation_euler, p.scale = pos, rot, (e,) * 3; return p
def pasto(m, pos, r, n, alto=.25, color=0x6fae1f, z=lambda x, y: 0, cond=lambda x, y: True):
    """Matas de hojas sueltas repartidas en un disco."""
    v, f = [], []
    for _ in range(n):
        a, d = random.random() * 6.283, math.sqrt(random.random()) * r; x, y = pos[0] + math.cos(a) * d, pos[1] + math.sin(a) * d
        if not cond(x, y): continue
        q, h, w = random.random() * 6.283, alto * (.5 + random.random()), alto * .09; l = h * .5; cx, cy, zz = math.cos(q), math.sin(q), pos[2] + z(x, y); k = len(v)
        v += [(x - cy * w, y + cx * w, zz), (x + cy * w, y - cx * w, zz), (x + cx * l * .35 + cy * w * .7, y + cy * l * .35 - cx * w * .7, zz + h * .6), (x + cx * l * .35 - cy * w * .7, y + cy * l * .35 + cx * w * .7, zz + h * .6), (x + cx * l, y + cy * l, zz + h)]; f += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
    return malla(m, v, f)
def guarda(ruta, formato='PNG'):
    s = bpy.context.scene; s.render.image_settings.file_format = formato; s.render.image_settings.color_mode = 'RGBA' if s.render.film_transparent else 'RGB'; s.render.filepath = ruta; bpy.ops.render.render(write_still=True)
def args(q=60, sal='/tmp/r.png'): a = [x for x in sys.argv[1:]]; return (int(a[0]) if a else q), (a[1] if len(a) > 1 else sal)
