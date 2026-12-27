"""Objetos de Sabelotodo: dos juguetes por tema, recortados sobre transparente.
Uso: python3 tools/render/objetos.py [calidad] [carpeta] [nombre ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from taller import *
import bmesh
q, sal = args(100, 'public/arte/objetos'); solo = sys.argv[3:]
PI = math.pi; V = lambda c, r=None: mat(c, 'vinil', rug=r); ORO, METAL = lambda: mat(0xffc23a, 'oro'), lambda: mat(0xc9d3e6, 'metal'); PAPEL = lambda: mat(0xfff3d6, 'papel'); TINTA = lambda: mat(0x1c1430, 'goma'); FR = (PI / 2, 0, 0)
def placa(m, pts, g=.2, pos=(0, 0, 0), rot=(0, 0, 0), bisel=.04):
    """Silueta (x, z) extruida hacia el frente."""
    n = len(pts); v = [(x, -g / 2, z) for x, z in pts] + [(x, g / 2, z) for x, z in pts]; o = malla(m, v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], pos, rot, liso=True, bisel=bisel)
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o
def carita(x, y, z, e=1, sep=.42, ancho=.42): ojos((x, y, z), e, sep); sonrisa((x, y - .02, z - .2 * e), e, ancho)
def cachetes(x, y, z, sep, r=.09): [bola(mat(0xff7a8a, 'vinil'), (x + s * sep, y, z), r, (1, .3, .7), seg=20) for s in (-1, 1)]
def estrella(m, r, r2, n, g, pos=(0, 0, 0), rot=(0, 0, 0)): return placa(m, [((r if i % 2 == 0 else r2) * math.sin(i * PI / n), (r if i % 2 == 0 else r2) * math.cos(i * PI / n)) for i in range(2 * n)], g, pos, rot, .05)
def letra(t, m, pos, tam=.6, g=.05, rot=FR):
    c = bpy.data.curves.new('l', 'FONT'); c.body = t; c.size = tam; c.extrude = g; c.bevel_depth = .015; c.align_x = 'CENTER'; c.align_y = 'CENTER'; o = bpy.data.objects.new('l', c); bpy.context.collection.objects.link(o); c.materials.append(m); o.location, o.rotation_euler = pos, rot; return o
def moneda(pos, r=.3, rot=(0, 0, 0)): cil(ORO(), pos, r, .11, rot=rot, bisel=.03); dona(ORO(), pos, r * .8, .035, rot)

def robot():
    caja(V(0xe8eefc), (0, 0, .05), (1.7, 1.15, 1.3), bisel=.32); caja(mat(0x141a34, 'goma', rug=.08), (0, -.5, .08), (1.36, .22, .92), bisel=.2)
    for s in (-1, 1): bola(mat(0x49f0ff, 'luz', brilla=5), (s * .3, -.62, .17), .15, (.8, .3, 1.25)); cil(V(0xff8a3a), (s * .95, 0, .05), .27, .24, rot=(0, PI / 2, 0), bisel=.07); cil(METAL(), (s * 1.1, 0, .05), .13, .12, rot=(0, PI / 2, 0))
    tubo(mat(0x49f0ff, 'luz', brilla=5), [(-.24, -.63, -.14), (0, -.64, -.27), (.24, -.63, -.14)], .035); tubo(METAL(), [(0, 0, .65), (.03, 0, .9), (0, 0, 1.1)], .045); bola(V(0xff4a5e), (0, 0, 1.18), .15); cil(METAL(), (0, 0, -.7), .3, .22); caja(V(0x5a8cff), (0, 0, -.98), (1.1, .8, .42), bisel=.18)
def chip():
    caja(mat(0x1d7a4c, 'vinil'), (0, 0, 0), (1.9, .16, 1.9), bisel=.07); caja(mat(0x2a2f4a, 'goma'), (0, -.16, 0), (1.12, .24, 1.12), bisel=.09)
    for i in range(6):
        t = (i - 2.5) * .27
        for a, b in ((t, 1.02), (t, -1.02)): caja(ORO(), (a, -.02, b), (.12, .12, .3), bisel=.03); caja(ORO(), (b, -.02, a), (.3, .12, .12), bisel=.03); tubo(ORO(), [(a, -.1, b * .92), (a, -.1, b * .6)], .022); tubo(ORO(), [(b * .92, -.1, a), (b * .6, -.1, a)], .022)
    carita(0, -.3, .12, 1.05, .46, .5); cachetes(0, -.29, -.06, .42)
def cochinito():
    R = V(0xff8fb4); bola(R, (0, 0, 0), .95, (1.1, .92, .9)); cil(V(0xff6d9c), (-.3, -.86, .0), .3, .24, rot=FR, bisel=.08)
    for s in (-1, 1): bola(mat(0x9a2f58, 'goma'), (-.3 + s * .1, -.99, 0), .055, (.7, .3, 1.2), seg=16); perfil(R, [(.26, 0), (.18, .25), (.02, .42)], (-.3 + s * .46, -.4, .66), (.25, s * .35, 0)); [cil(V(0xff6d9c), (sx * .55, s * .38, -.85), .2, .4, .17, bisel=.06) for sx in (-1, 1)]
    ojos((-.3, -.84, .36), .95, .55); caja(mat(0x7a2048, 'goma'), (.1, 0, .855), (.6, .1, .04), (0, .06, 0), .02); moneda((.1, 0, 1.12), .36, FR); tubo(R, [(1, .1, .1), (1.2, .1, .25), (1.12, 0, .4), (1.02, .05, .25), (1.22, .1, .16)], .05); cachetes(-.3, -.8, .04, .5)
def monedas():
    for x, n, a in ((-.55, 4, .2), (.12, 7, 0), (.75, 3, -.1)):
        for i in range(n): moneda((x + math.sin(i * 3 + x) * .04, a, -.9 + i * .125), .36)
    tubo(V(0x2fd07a), [(-1.05, -.45, -.5), (-.5, -.45, -.05), (-.2, -.45, -.22), (.7, -.45, .75)], .085); placa(V(0x2fd07a), [(.55, 1.0), (1.05, 1.08), (.97, .58)], .2, (0, -.45, 0))
def compu():
    caja(V(0x7a86a8), (0, .05, .3), (1.9, .16, 1.25), (-.16, 0, 0), .07); caja(mat(0x3a8cff, 'luz', brilla=1.1), (0, -.04, .32), (1.68, .06, 1.04), (-.16, 0, 0), .03); caja(V(0xb9c4de), (0, -.58, -.42), (2.05, 1.15, .14), bisel=.06)
    for r in range(3): [caja(V(0xffffff if (c + r) % 5 else 0xffd23f), (-.76 + c * .19, -.38 - r * .19, -.33), (.15, .15, .06), bisel=.025) for c in range(9)]
    ojos((0, -.14, .42), 1.15, .5); sonrisa((0, -.15, .2), 1.1, .5)
def engrane():
    placa(V(0xffa024), [((r * math.cos(a)), r * math.sin(a)) for i in range(9) for d, r in ((-.26, .78), (-.17, 1.05), (.17, 1.05), (.26, .78)) for a in [(i + d) / 9 * 2 * PI]], .42, bisel=.06); dona(METAL(), (0, -.2, 0), .56, .07, FR); cil(V(0xffc45e), (0, -.18, 0), .52, .16, rot=FR); carita(0, -.32, .12, 1.05, .4, .42)
def libro():
    for s in (-1, 1):
        caja(V(0xd63a3a), (s * .62, .06, 0), (1.22, .1, 1.5), (0, 0, s * -.22), .04); n = 10; P = [(x := .02 + i / n * 1.12, -.12 - math.sin(i / n * PI) * .18 - (i / n) * -.24) for i in range(n + 1)]
        for k in range(3): malla(PAPEL(), [(s * (a - k * .02), b + k * .04 - .06, z) for a, b in P for z in (-.68, .68)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], grosor=.03)
        for j in range(6): tubo(TINTA(), [(s * a, b - .09, .42 - j * .17) for a, b in P[2:9 if j % 3 else 7]], .012)
    placa(V(0xffc91f), [(-.09, .7), (.09, .7), (.09, -.95), (0, -.82), (-.09, -.95)], .04, (.1, -.2, 0), bisel=.01)
def tintero():
    perfil(mat(0x2b3fc0, 'goma'), [(.02, -.95), (.62, -.95), (.72, -.8), (.7, -.4), (.42, -.18), (.3, -.1), (.3, .06), (.36, .1)], (-.2, 0, 0)); dona(ORO(), (-.2, 0, -.02), .33, .06); carita(-.2, -.7, -.5, .95, .4, .4); m = V(0xffffff, .6); n = 26; v, f = [], []
    c = lambda t: (.0 + t * .85 - t * t * .1, .0, .0 + t * 1.25 + math.sin(t * 2) * .12)
    for i in range(n + 1):
        t = i / n; x, y, z = c(t); w = .36 * math.sin(min(1, max(0, (t - .12) / .88)) ** .7 * PI) ** .8 * (.85 + .15 * (i % 4 != 0)) if t > .12 else 0; v += [(x - w * .8, .1, z + w * .55), (x, -.05, z), (x + w * .8, .1, z - w * .45)]
    f = [(3 * i + a, 3 * i + a + 1, 3 * i + a + 4, 3 * i + a + 3) for i in range(n) for a in (0, 1)]; malla(m, v, f, grosor=.03); tubo(V(0xffd9a0), [(-.12, -.04, -.12)] + [(*c(t)[:1], -.07, c(t)[2]) for t in (0, .3, .6, .95)], .028)
def templo():
    P = mat(0xfff0d0, 'piedra', 0xe2c497)
    for i, w in enumerate((2.3, 2.1, 1.92)): caja(P, (0, 0, -.95 + i * .13), (w, w * .6, .13), bisel=.03)
    for x in (-.72, -.24, .24, .72): perfil(P, [(.17, 0), (.17, .05), (.125, .1), (.11, .85), (.17, .94), (.17, 1)], (x, -.42, -.62), seg=48, onda=lambda a, t: 1 + .05 * math.cos(a * 12) if .1 < t < .9 else 1, sub=1); perfil(P, [(.13, 0), (.13, 1)], (x, .42, -.62))
    caja(mat(0x7a4a2c, 'piedra'), (0, .1, -.12), (1.4, .7, 1), bisel=.02); caja(P, (0, 0, .46), (2, 1.24, .17)); placa(P, [(-1.12, .55), (1.12, .55), (0, 1.12)], 1.3); placa(V(0xd6503a), [(-.8, .62), (.8, .62), (0, 1.0)], .06, (0, -.65, 0)); bola(ORO(), (0, -.7, .75), .13, (1, .5, 1))
def casco():
    B = ORO(); bola(B, (0, 0, .1), .78, (.95, 1.05, 1)); placa(B, [(-.78, .2), (-.72, -.75), (-.3, -.95), (-.2, -.2), (0, -.05), (.2, -.2), (.3, -.95), (.72, -.75), (.78, .2)], .5, (0, -.45, 0), bisel=.1); placa(B, [(-.07, .3), (.07, .3), (.06, -.45), (-.06, -.45)], .1, (0, -.74, 0)); [bola(mat(0x140a14, 'goma'), (s * .3, -.73, .02), .2, (1.05, .3, .6), (0, s * .2, 0)) for s in (-1, 1)]
    n = 16; [caja(V(0xe0303a if i % 2 else 0xff5a4a, .6), (0, -.85 + (1 - math.cos(i / n * PI * .8)) * .95, .55 + math.sin(i / n * PI * .8) * .75), (.17, .2, .62), (-(i / n) * PI * .8 + .9, 0, 0), .06) for i in range(n)]
def globo():
    A = mat(0x2f9bff, 'vinil'); o = bola(A, (0, 0, .12), .82, seg=128); T = V(0x5ec23a, .55); v = o.data.vertices; o.data.materials.append(T)
    for p in o.data.polygons: c = p.center; p.material_index = 1 if noise.noise(Vector(c) * 1.7 + Vector((3.1, 0, 7.7))) > .1 else 0
    for i in {k for p in o.data.polygons if p.material_index for k in p.vertices}: v[i].co *= 1.045
    dona(ORO(), (0, 0, .12), 1, .055, (PI / 2, 0, 0), (1, 1, 1)); cil(ORO(), (0, 0, -.95), .09, .25); perfil(mat(0x9a5a2c, 'madera'), [(.55, -1.16), (.55, -1.08), (.3, -1.0), (.1, -.95)]); bola(ORO(), (0, 0, 1.15), .09); carita(0, -.86, .2, 1.05, .46, .46)
def montana():
    def d(c): r = math.hypot(c.x, c.y); h = noise.noise(Vector((c.x * 2, c.y * 2, 3))) * .22 + abs(noise.noise(Vector((c.x * 4, c.y * 4, 1)))) * .16; return Vector((c.x, c.y, max(-.8, 1.0 - r * 1.75 + h * min(1, .4 + r))))
    n = 80; v = [((i / n - .5) * 2.3, (j / n - .5) * 2, 0) for j in range(n + 1) for i in range(n + 1)]; o = malla(mat(0x8a94b8, 'piedra', 0x59608a), v, [(j * 81 + i, j * 81 + i + 1, j * 81 + i + 82, j * 81 + i + 81) for j in range(n) for i in range(n)]); deforma(o, d); [o.data.materials.append(m) for m in (V(0xffffff, .5), mat(0x62b52a, 'musgo'))]
    for p in o.data.polygons: z = p.center.z + noise.noise(p.center * 5) * .16; p.material_index = 1 if z > .32 else 2 if z < -.45 else 0
    perfil(mat(0x62b52a, 'musgo'), [(1.2, -.8), (1.15, -.95), (.3, -1.05), (.01, -1.05)]); random.seed(4)
    for i in range(16): a = i * .42 - 3.2; x, y = math.cos(a) * 1.0, math.sin(a) * .85; perfil(mat(0x2f8a3a, 'vinil'), [(.16, 0), (.08, .18), (.12, .17), (.05, .34), (.01, .46)], (x, y, -.78), seg=16)
    placa(V(0xff4a5e), [(0, 0), (.42, -.12), (0, -.26)], .04, (.02, 0, 1.55), bisel=.01); cil(ORO(), (0, 0, 1.25), .025, .65); ojos((-.03, -.78, -.06), .95, .4); sonrisa((-.03, -.86, -.28), .9, .4)
def matraz():
    perfil(mat(0xdff6ff, 'cristal'), [(.02, -.98), (.78, -.98), (.88, -.86), (.25, .3), (.24, .85), (.32, .9), (.32, .97)], sub=1); perfil(mat(0x39d97a, 'goma', brilla=.35), [(.02, -.93), (.74, -.93), (.8, -.82), (.46, -.18), (.01, -.16)]); [bola(mat(0xc9ffd0, 'goma'), (x, y, z), r) for x, y, z, r in ((-.2, -.25, -.12, .1), (.12, -.3, -.08, .14), (.02, 0, .25, .08), (.06, 0, .55, .1), (-.08, 0, 1.05, .13), (.18, 0, 1.24, .08))]; carita(0, -.62, -.5, 1, .42, .42)
def atomo():
    [dona(V(c), (0, 0, 0), 1, .045, r, (1, .42, 1)) for c, r in ((0x3ab8ff, (PI / 2 - .3, 0, 0)), (0xff5a86, (PI / 2 - .3, PI / 3, 0)), (0xffc91f, (PI / 2 - .3, -PI / 3, 0)))]
    [bola(V([0xff4a5e, 0x4a8cff][i % 2]), (math.cos(i * 2.4) * .2 * (i > 0), math.sin(i * 2.4) * .2, (i % 3 - 1) * .17), .21) for i in range(9)]
    for c, t, a in ((0x3ab8ff, .3, 0), (0xff5a86, 2.4, PI / 3), (0xffc91f, 4.4, -PI / 3)): x, z = math.cos(t), math.sin(t) * .42; bola(V(c), (x * math.cos(a) + z * math.sin(a), -z * .3 - .05, -x * math.sin(a) + z * math.cos(a)), .14)
def hojas(m, C, N, t):
    v, f = [], []
    for ox, oy, oz, r in C:
        for i in range(int(N * r)):
            h = 1 - (i + .5) / (N * r) * 1.8; k0 = math.sqrt(max(0, 1 - h * h)); a = i * 2.39996; nn = Vector((math.cos(a) * k0, math.sin(a) * k0, h)); p = Vector((ox, oy, oz)) + nn * r * .95; ab = Vector((0, 0, -1)) + nn * nn.z; ab = ab.normalized() if ab.length > .1 else Vector((1, 0, 0)); la = nn.cross(ab); k = len(v)
            for l, d, u in [(0, -.6, 0), (-.6, 0, .1), (-.45, .6, .22), (0, 1.1, .4), (.45, .6, .22), (.6, 0, .1), (0, .2, .3)]: v.append(tuple(p + la * l * t + ab * d * t + nn * u * t))
            f += [(k + j, k + (j + 1) % 6, k + 6) for j in range(6)]
    malla(m, v, f)
def arbol():
    perfil(mat(0x9a6238, 'madera', 0x5a341a), [(.46, -1.1), (.26, -.9), (.2, -.5), (.24, .1)], onda=lambda a, t: 1 + math.cos(a * 5) * .16 * (1 - t)); C = [(0, 0, .42, .72), (-.58, 0, .12, .5), (.58, 0, .1, .5)]; [bola(mat(0x2f6a14, 'musgo'), c[:3], c[3] * .92) for c in C]; hojas(V(0x74c526, .5), C, 260, .16); [bola(V(0xff3a3a, .2), p, .12) for p in ((-.5, -.5, .3), (.3, -.68, .7), (.62, -.5, .05), (-.1, -.72, .95))]; ojos((0, -.24, -.52), .6, .4); sonrisa((0, -.27, -.66), .6, .4)
def mariposa():
    def ala(s, c, pts, esc, c2, pos): placa(V(c), [(s * x, z) for x, z in pts], .09, pos, (0, 0, s * .32), .03); placa(V(c2), [(s * (x * esc + .12), z * esc + (.18 if pts[2][1] > 0 else -.12)) for x, z in pts], .1, (pos[0], pos[1] - .03, pos[2]), (0, 0, s * .32), .03)
    cir = lambda cx, cz, a, b, r: [(cx + math.cos(t) * a * math.cos(r) - math.sin(t) * b * math.sin(r), cz + math.cos(t) * a * math.sin(r) + math.sin(t) * b * math.cos(r)) for t in [i / 28 * 2 * PI for i in range(28)]]
    for s in (-1, 1): ala(s, 0x2f6bff, cir(.62, .42, .66, .44, .6), .6, 0x6fd0ff, (0, 0, 0)); ala(s, 0xff7a2a, cir(.5, -.42, .5, .36, -.6), .55, 0xffd23f, (0, .03, 0)); [bola(V(0xffffff), (s * a, -.1 + a * .32, b), .07, (1, .4, 1), seg=16) for a, b in ((.82, .78), (1.0, .66), (.72, -.62))]; tubo(TINTA(), [(s * .06, -.1, .62), (s * .2, -.15, .95), (s * .38, -.15, 1.05)], .025); bola(TINTA(), (s * .39, -.15, 1.06), .06)
    bola(mat(0x5a3420, 'vinil'), (0, -.08, -.15), .16, (1, 1, 3.4)); bola(mat(0x7a4a2c, 'vinil'), (0, -.12, .5), .25); ojos((0, -.34, .54), .62, .36); sonrisa((0, -.355, .43), .55, .36)
def paleta():
    n = 60; placa(mat(0xe0a566, 'madera', 0xb87a3e, .8), [((1.05 + .1 * math.sin(3 * t)) * math.cos(t), (.82 - .32 * math.exp(-((t - 5.3) / .33) ** 2)) * math.sin(t)) for t in [i / n * 2 * PI for i in range(n)]], .14, bisel=.05); bola(mat(0x4a2a14, 'goma'), (.35, -.08, -.2), .14, (1, .1, .8))
    [deforma(bola(mat(c, 'goma'), (x, -.12, z), .2, (1, .45, .85)), lambda p: p * (1 + noise.noise(p * 2) * .25)) for c, x, z in ((0xff3a4a, -.72, .12), (0xffc91f, -.4, .5), (0x2fc85a, .08, .6), (0x2f7bff, .55, .42), (0xa04aff, .8, .02))]
    ojos((-.22, -.12, .1), .85, .4); sonrisa((-.22, -.13, -.1), .85, .42); r = (0, .75, 0); tubo(mat(0xc8402a, 'madera'), [(-.2, -.4, -.9), (.5, -.35, -.35), (1.05, -.3, .15)], .055); tubo(METAL(), [(-.24, -.4, -.93), (-.38, -.41, -1.05)], .075); perfil(mat(0x2f7bff, 'goma'), [(.08, 0), (.12, .12), (.08, .28), (.01, .42)], (-.38, -.41, -1.04), (0, PI + .82, 0))
def cuadro():
    R = ORO(); caja(R, (0, .02, 0), (2.1, .2, 1.8), bisel=.09); caja(mat(0xc98a1a, 'oro'), (0, -.06, 0), (1.86, .18, 1.56), bisel=.05); caja(mat(0x4ab8ff, 'papel'), (0, -.13, 0), (1.62, .1, 1.32), bisel=.01); bola(mat(0xffe25a, 'goma'), (.42, -.18, .3), .19, (1, .15, 1)); placa(mat(0x2f9e4a, 'goma'), [(-.8, -.65), (.8, -.65), (.8, -.2), (.35, -.02), (-.1, -.25), (-.45, .02), (-.8, -.15)], .05, (0, -.19, 0), bisel=.02); placa(mat(0x8ad63a, 'goma'), [(-.8, -.65), (.8, -.65), (.8, -.42), (.1, -.28), (-.8, -.45)], .05, (0, -.225, 0), bisel=.02); [bola(R, (x, -.12, z), .16, (1, .7, 1)) for x in (-1, 1) for z in (-.86, .86)]; [bola(mat(0xffffff, 'goma'), (x, -.19, z), r, (1.4, .2, .7)) for x, z, r in ((-.45, .36, .14), (-.25, .42, .12))]
def rayo():
    placa(V(0xffc91f, .2), [(.3, 1.15), (-.75, -.12), (-.1, -.12), (-.42, -1.15), (.78, .28), (.12, .28), (.62, 1.15)], .42, bisel=.08); bola(V(0xffffff), (-.02, .15, -.2), .5, (1.5, .7, .7)); [bola(V(0xffffff), p, r) for p, r in (((-.75, .25, -.45), .4), ((.72, .3, -.5), .42), ((.1, .3, -.62), .5), ((-.35, .3, -.7), .36))]; carita(.02, -.24, .34, .95, .4, .4)
def unicornio():
    B = V(0xfff8ff); perfil(B, [(.5, -1.1), (.44, -.6), (.42, -.1), (.36, .2)], (.25, .1, 0), (0, -.12, 0)); bola(B, (0, 0, .3), .52, (1.05, .9, .95)); bola(V(0xffc9dc), (-.4, -.25, .02), .36, (1.1, .9, .8)); [bola(TINTA(), (-.52 + s * .13, -.55, .06), .04) for s in (-1, 1)]
    perfil(ORO(), [(.14, 0), (.1, .25), (.06, .5), (.01, .72)], (-.18, -.22, .72), (.2, -.2, 0), onda=lambda a, t: 1 + .1 * math.cos(a * 2 + t * 22), seg=32, sub=1); [perfil(B, [(.13, 0), (.13, .12), (.01, .36)], (.12 + s * .28, .05, .7), (0, s * .3, 0)) for s in (-1, 1)]
    [bola(V(c), p, r) for c, p, r in ((0xff6ab8, (.28, -.1, .78), .24), (0xa06aff, (.55, 0, .55), .27), (0x4ab8ff, (.68, .02, .22), .27), (0x3ad0a0, (.72, .02, -.12), .27), (0xffc93a, (.76, .02, -.46), .26), (0xff6ab8, (.8, .02, -.78), .24))]; ojos((-.12, -.46, .38), .85, .5); sonrisa((-.38, -.57, -.04), .6, .36)
def balanza():
    G = ORO(); perfil(G, [(.02, -1.05), (.55, -1.05), (.5, -.92), (.16, -.84), (.08, -.6), (.07, .6), (.1, .75)]); bola(G, (0, 0, .85), .15); tubo(G, [(-.92, 0, .62), (-.4, 0, .72), (0, 0, .7), (.4, 0, .72), (.92, 0, .62)], .055)
    for s, d in ((-1, 0), (1, 0)): [tubo(METAL(), [(s * .9, 0, .62), (s * .9 + math.cos(a) * .4, math.sin(a) * .4, -.18)], .015) for a in (0, 2.1, 4.2)]; perfil(G, [(.02, -.4), (.25, -.36), (.42, -.2), (.45, -.17), (.38, -.18), (.02, -.33)], (s * .9, 0, 0)); bola(V(0xff4a5e if s < 0 else 0x3a8cff), (s * .9, 0, -.08), .2); ojos((s * .9, -.19, -.05), .42, .38)
def urna():
    caja(V(0x3a7bff), (0, 0, -.35), (1.6, 1.1, 1.25), bisel=.12); caja(V(0x6aa0ff), (0, 0, .32), (1.76, 1.26, .2), bisel=.07); caja(mat(0x101a40, 'goma'), (0, 0, .43), (.95, .16, .03), bisel=.01); caja(PAPEL(), (.04, 0, .72), (.75, .05, .78), (0, .1, 0), .015); tubo(V(0x2fc85a), [(-.14, -.06, .78), (-.02, -.06, .64), (.24, -.06, .98)], .055); carita(0, -.57, -.25, 1.15, .46, .5); cachetes(0, -.55, -.45, .5)
def taco():
    n = 40; T = mat(0xffc04a, 'piedra', 0xe89a2a)
    for s in (-1, 1): placa(T, [(math.cos(i / n * PI) * 1.05, math.sin(i / n * PI) * .92 - .5) for i in range(n + 1)], .07, (0, s * .24, 0), (s * .22, 0, 0), .03)
    random.seed(3)
    for i in range(46): a = .25 + i / 45 * (PI - .5); r = .86 + random.random() * .16; c = i % 4; x, z = math.cos(a) * r * 1.06, math.sin(a) * r * .95 - .42; (bola(mat(0x7a3a1e, 'musgo'), (x, 0, z - .08), .17) if c == 0 else deforma(bola(V(0x7ad63a), (x, -.1, z), .19, (1, .35, .8), (0, a, i)), lambda p: p * (1 + noise.noise(p * 5) * .5)) if c == 1 else caja(V(0xff4436, .15), (x, .02, z + .03), (.17,) * 3, (i, i * 2, i), .04) if c == 2 else caja(V(0xfff2c0), (x, -.06, z + .05), (.3, .05, .05), (i, i, i), .02))
    carita(0, -.36, -.02, 1.1, .46, .5)
def helado():
    c = perfil(mat(0xe8a04e, 'vinil', rug=.6), [(.01, -1.2), (.08, -1.12), (.5, -.1), (.52, .0)]); [tubo(mat(0xb86a28, 'vinil'), [((.06 + .45 * t) * math.cos(a + s * t * 2.2), (.06 + .45 * t) * math.sin(a + s * t * 2.2), -1.14 + t * 1.08) for t in [k / 14 for k in range(15)]], .02) for s in (-1, 1) for a in [i / 7 * 2 * PI for i in range(7)]]
    [deforma(bola(V(col, .5), p, r, seg=64), lambda x: x * (1 + noise.noise(x * 6) * .05)) for col, p, r in ((0xff8ab4, (-.28, 0, .28), .46), (0x7a4424, (.32, .05, .3), .44), (0xfff0c8, (0, -.02, .78), .44))]; perfil(V(0xff8ab4, .5), [(.5, -.02), (.6, .02), (.56, .12), (.4, .14)], onda=lambda a, t: 1 + .06 * math.cos(a * 9)); bola(V(0xe81a30, .1), (.04, -.02, 1.3), .15); tubo(V(0x2f8a3a), [(.04, 0, 1.42), (.1, 0, 1.6), (.22, 0, 1.68)], .02); carita(0, -.45, .84, .85, .42, .42)
def balon():
    o = bola(V(0xffffff, .3), (0, 0, 0), 1, seg=320); o.data.materials.append(mat(0x20263c, 'vinil')); g = (1 + 5 ** .5) / 2; P = [Vector(p).normalized() for a in (-1, 1) for b in (-g, g) for p in ((0, a, b), (a, b, 0), (b, 0, a))]; c = max((a + b + d for a in P for b in P for d in P if .4 < a.dot(b) < .5 and .4 < b.dot(d) < .5 and .4 < a.dot(d) < .5), key=lambda x: -x.y); R = c.rotation_difference(Vector((-.1, -1, .1))).to_matrix(); P = [R @ p for p in P]
    for p in o.data.polygons: p.material_index = 1 if max(p.center.normalized().dot(x) for x in P) > .94 else 0
    for i, a in enumerate(P):
        for b in P[i + 1:]:
            if a.dot(b) > .4: tubo(mat(0x6a7290, 'goma'), [tuple(a.lerp(b, t).normalized() * 1.0) for t in (.32, .5, .68)], .014)
    carita(-.1, -1.02, .14, 1.0, .42, .42)
def copa():
    G = ORO(); perfil(G, [(.02, -.45), (.12, -.42), (.3, -.25), (.6, .1), (.7, .6), (.72, .9), (.78, .95), (.7, .97), (.64, .9), (.55, .2), (.02, -.1)]); perfil(G, [(.1, -.42), (.08, -.6), (.16, -.72), (.42, -.78)]); perfil(mat(0x7a2430, 'madera'), [(.5, -.78), (.52, -1.08), (.01, -1.08)], onda=None); [tubo(G, [(s * .66, 0, .75), (s * 1.05, 0, .82), (s * 1.12, 0, .4), (s * .8, 0, .08), (s * .5, 0, .02)], .07) for s in (-1, 1)]; estrella(V(0xff4a5e), .3, .14, 5, .12, (0, -.66, .42), (-.1, 0, 0)); ojos((0, -.77, .44), .42, .36)
def micro():
    r = (0, .55, 0); perfil(mat(0x2a2c48, 'goma'), [(.01, -1.35), (.15, -1.32), (.19, -.8), (.28, .05), (.3, .1)], (0, 0, 0), r); D = lambda t: (math.sin(.55) * t, 0, math.cos(.55) * t); bola(mat(0xc9d3e6, 'metal'), D(.5), .52, seg=64); [dona(METAL(), D(.5), .525 * math.cos(h), .022, (h2, .55, 0)) for h, h2 in ((0, 0),)]
    for i in range(420): h = 1 - (i + .5) / 420 * 2; k = math.sqrt(1 - h * h); a = i * 2.39996; p = D(.5); bola(mat(0x59627e, 'metal'), (p[0] + math.cos(a) * k * .52, math.sin(a) * k * .52, p[2] + h * .52), .03, seg=8)
    dona(ORO(), D(.1), .33, .08, r); x, _, z = D(-.1); ojos((D(.52)[0] - .02, -.56, D(.5)[2] + .06), .9, .44); sonrisa((D(.52)[0] - .02, -.575, D(.5)[2] - .14), .85, .44); tubo(V(0xff4a5e), [(x := D(-.3)[0], -.27, D(-.3)[2] - .06), (x, -.27, D(-.3)[2] + .06)], .05)
def claqueta():
    caja(mat(0x23263e, 'vinil'), (0, 0, -.25), (2, .2, 1.3), bisel=.07)
    for r, z, x0 in ((0, .5, 0), (-.28, .85, .0)):
        g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g); L = [caja(mat(0x23263e, 'vinil'), (0, 0, 0), (2, .22, .27), bisel=.05)] + [placa(V(0xffffff), [(k * .42 - .92, -.13), (k * .42 - .7, -.13), (k * .42 - .56, .13), (k * .42 - .78, .13)], .24, bisel=.01) for k in range(5 if True else 4) if k * .42 - .56 < 1]
        for o in L: o.parent = g
        g.location, g.rotation_euler = (x0, 0, z), (0, r, 0)
    bola(ORO(), (-.92, -.12, .62), .09); carita(0, -.13, -.12, 1.3, .46, .52); [estrella(V(0xffc91f), .17, .08, 5, .08, (s * .75, -.12, -.68)) for s in (-1, 1)]
T = dict(ia=(robot, chip), finanzas=(cochinito, monedas), tecnologia=(compu, engrane), literatura=(libro, tintero), historia=(templo, casco), geografia=(globo, montana), ciencia=(matraz, atomo), naturaleza=(arbol, mariposa), arte=(paleta, cuadro), mitologia=(rayo, unicornio), sociedad=(balanza, urna), gastronomia=(taco, helado), deportes=(balon, copa), cultura_pop=(micro, claqueta))
def estudio(L, m): empieza(L, L, m, True); cielo(0xbfe4ff, 0xffd9b0, .75); luz('AREA', (-4, -5, 6), (0, 0, 0), 420, 0xffe2b0, 3); luz('AREA', (5, -3, 1), (0, 0, 0), 130, 0x9ec8ff, 4); luz('AREA', (2, 5, 4), (0, 0, 0), 420, 0xffc0e0, 2.5); camara((-1.2, -8.6, 1.5), (0, 0, 0), 92)
def recorta(ruta, dest, lado):
    from PIL import Image
    i = Image.open(ruta); b = i.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox(); i = i.crop(b); e = lado * .96 / max(i.size); i = i.resize((max(1, round(i.width * e)), max(1, round(i.height * e))), Image.LANCZOS); k = Image.new('RGBA', (lado, lado)); k.paste(i, ((lado - i.width) // 2, (lado - i.height) // 2)); k.save(dest, 'WEBP', quality=88, method=6)
if __name__ == '__main__':
    import time
    os.makedirs(sal, exist_ok=True)
    for c, F in T.items():
        for i, f in enumerate(F):
            if solo and f.__name__ not in solo and c not in solo: continue
            t = time.time(); L = int(720 * q / 100); estudio(L, 72 if q > 60 else 20); f(); guarda('/tmp/_o.png'); recorta('/tmp/_o.png', f'{sal}/{c}_{i}.webp', int(384 if q > 60 else 220)); print('LISTO', f.__name__, round(time.time() - t, 1), flush=True)
