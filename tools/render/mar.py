"""Todo lo que se ve en Abismo: hallazgos, batiscafo, cofres, corales, escenas de fondo, animales grandes y roca.
Las piezas con `tinte` se sacan en blanco y el juego les pone el color de la zona.
Uso: python3 tools/render/mar.py [calidad] [carpeta] [nombre ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from objetos import *
q, sal = args(100, 'public/arte/abismo'); fino = q > 60
def tent(m, pts, r, punta=.25, vent=None, n=9):
    k = 14; P = [Vector(p) for p in pts]
    def bz(t):
        L = P[:]
        while len(L) > 1: L = [L[i].lerp(L[i + 1], t) for i in range(len(L) - 1)]
        return L[0]
    Q = [bz(i / k) for i in range(k + 1)]; tubo(m, [tuple(p) for p in Q], r, [1 - (1 - punta) * i / k for i in range(k + 1)])
    if vent: [bola(vent, tuple(bz(i / n) + Vector((0, -r * (1 - (1 - punta) * i / n) * .86, 0))), r * .42 * (1 - .6 * i / n), (1, .45, 1), seg=14) for i in range(1, n)]
aleta = lambda m, pts, g=.08, pos=(0, 0, 0), rot=(0, 0, 0): placa(m, pts, g, pos, rot, .035)
def curva(f, n=24): return [f(i / (n - 1)) for i in range(n)]
def corona(pos, r=.34, e=1):
    x, y, z = pos; dona(ORO(), pos, r, .05 * e)
    for i in range(7): a = i / 7 * 2 * PI + .2; perfil(ORO(), [(.09, 0), (.07, .12), (.01, .3)], (x + math.cos(a) * r, y + math.sin(a) * r, z), esc=e, seg=16); bola(V([0xff3d6e, 0x35e0c8, 0xffffff][i % 3], .15), (x + math.cos(a) * r, y + math.sin(a) * r, z + .32 * e), .055 * e, seg=16)
# ---------- Hallazgos
def pezcuerpo(c, c2, franjas=None, alto=.72):
    o = bola(V(c), (0, 0, 0), 1, (1, .5, alto), seg=280)
    if franjas:
        o.data.materials.append(V(0xffffff)); o.data.materials.append(V(0x1c1430))
        for p in o.data.polygons: d = min(abs(p.center.x - x - math.cos(p.center.z * 2.2) * .1) / w for x, w in franjas); p.material_index = 1 if d < 1 else 2 if d < 1.35 else 0
    for s in (-1, 1): bola(V(c2), (.1, s * .46, -.12), .3, (1, .18, .65), (0, .5, s * -.5))
def payaso():
    pezcuerpo(0xff7a1a, 0xff9a3a, [(-.3, .13), (.38, .11)]); aleta(V(0xff7a1a), [(.8, .0), (1.25, .5), (1.42, .35), (1.3, 0), (1.42, -.35), (1.25, -.5)], .12); aleta(V(0xff7a1a), [(-.4, .55), (-.15, 1.0), (.2, .82), (.45, .95), (.6, .5)], .12); aleta(V(0xff7a1a), [(0, -.6), (.2, -.92), (.5, -.55)], .12)
    ojos((-.62, -.44, .14), 1, .36); sonrisa((-.62, -.47, -.1), .85, .36)
def tortuga():
    P = V(0x7fcf4a); o = bola(mat(0x2f8a4a, 'vinil'), (.1, 0, .1), .85, (1.05, .85, .72)); bola(V(0xffe0a0), (.1, 0, -.06), .84, (1.02, .84, .42))
    for a, b, r in [(0, 0, .3)] + [(i / 6 * 2 * PI, .75, .23) for i in range(6)]: d = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b))); bola(V(0x5cbf5a), (.1 + d.x * .87, d.y * .72, .1 + d.z * .6), r, (1, 1, .35), d.to_track_quat('Z', 'Y').to_euler())
    [bola(V(0x5cbf5a), (.1 + x, -.66, .3 + z), .2, (1, .4, .9)) for x, z in ((-.35, 0), (.1, .08), (.52, -.02))]
    bola(P, (-1, -.1, .28), .42, (1, .92, .95)); ojos((-1.1, -.46, .36), .82, .4); sonrisa((-1.1, -.49, .16), .75, .4); [aleta(P, curva(lambda t: (math.cos(t * 2 * PI) * .55, math.sin(t * 2 * PI) * .2)), .12, p, (0, r, z)) for p, r, z in (((-.35, -.72, -.32), -.75, -.3), ((.8, -.55, -.25), .7, .3), ((-.4, .6, -.2), -.5, .4))]; perfil(P, [(.12, 0), (.01, .3)], (.95, 0, 0), (0, 1.8, 0))
def caballito():
    G = V(0xffc42e, .22); C = [(.05, -.28, 0, .3), (.1, .02, 0, .36), (.06, .32, 0, .3), (-.02, .6, 0, .25)]; tubo(G, [(-.05, 0, .82), (.12, 0, .55), (.22, 0, .1), (.12, 0, -.35), (.0, 0, -.7), (.12, 0, -1.02), (.42, 0, -1), (.48, 0, -.74), (.3, 0, -.68), (.26, 0, -.82)], .3, [.75, .8, 1.25, 1.1, .66, .46, .36, .28, .2, .15]); bola(G, (-.12, 0, .92), .34, (1.05, .9, 1)); tubo(G, [(-.3, 0, .82), (-.62, 0, .7), (-.78, 0, .66)], .12, [1.3, .8, 1.05]); bola(V(0xfff0b0), (-.0, -.12, .05), .33, (.8, .85, 1.3)); [tubo(V(0xffa61e), [(-.24, -.24, z), (0, -.41, z - .02), (.24, -.3, z)], .022) for z in (.3, .12, -.06, -.24)]
    [perfil(V(0xff8a1f), [(.08, 0), (.01, .26)], (.02 + i * .13, 0, 1.2 - i * .16 - i * i * .02), (0, .35 + i * .3, 0)) for i in range(5)]; aleta(V(0xff8a1f), curva(lambda t: (.35 * math.sin(t * PI) * (1 + .1 * math.cos(t * 30)), .4 - t * .75)), .06, (.42, .05, 0)); ojos((-.18, -.3, 1), .8, .36); [bola(V(0xff7a8a), (-.32, -.29, .8), .07, (1, .4, .7))]
def estrella_mar():
    n = 100; o = malla(V(0xff6a3a, .5), *_estrella(n), sub=1); random.seed(2); 
    for i in range(5):
        a = i / 5 * 2 * PI + PI / 2
        for k in range(1, 6): r = .22 + k * .15; [bola(V(0xffd9a0), (math.cos(a) * r + math.sin(a) * s * (1 - k / 6) * .16, -.3 + k * .04, math.sin(a) * r - math.cos(a) * s * (1 - k / 6) * .16), .045 - k * .004, seg=12) for s in ((-1, 1) if k < 4 else (0,))]
    carita(0, -.38, .06, 1.05, .4, .42); cachetes(0, -.35, -.08, .34, .08)
def _estrella(n):
    v = [(0, -.36, 0)]; f = []; K = 8
    for k in range(1, K + 1):
        for i in range(n): a = i / n * 2 * PI + PI / 2; R = .5 + .58 * (.5 + .5 * math.cos((a - PI / 2) * 5)) ** 1.6; r = R * math.sin(k / K * PI / 2); v.append((math.cos(a) * r, -.36 * math.cos(k / K * PI / 2) ** .8, math.sin(a) * r))
    for i in range(n): f.append((0, 1 + (i + 1) % n, 1 + i))
    for k in range(K - 1):
        for i in range(n): a, b = 1 + k * n + i, 1 + k * n + (i + 1) % n; f.append((a, b, b + n, a + n))
    return v, f
def pulpo():
    P = V(0xb04aff); S = V(0xffc0f0); bola(P, (0, .1, .42), .74, (1, .9, 1.02)); bola(P, (0, 0, -.12), .55, (1.05, .9, .7)); [bola(V(0xc97aff), x, .09, (1, .5, 1)) for x in ((-.4, -.42, .8), (.44, -.36, .92), (.2, -.36, 1.02))]
    for i, (x, dx, z) in enumerate(((-.42, -1.05, -.85), (-.2, -.5, -1.12), (.2, .5, -1.12), (.42, 1.05, -.85))): s = 1 if dx > 0 else -1; tent(P, [(x, -.12, -.2), (x + s * .1, -.3, -1), (dx, -.35, z - .25), (dx + s * .28, -.35, z + .15), (dx, -.35, z + .42)], .2, .3, S)
    for x, dx in ((-.5, -1.15), (.5, 1.15)): tent(P, [(x, .2, -.1), (x * 1.8, .2, -.5), (dx * 1.1, .2, -.1), (dx * .9, .2, .35)], .17, .3, S)
    carita(0, -.6, .38, 1.35, .42, .42); cachetes(0, -.54, .16, .44)
def nautilo():
    n, m = 110, 18; v, f = [], []
    for i in range(n):
        t = i / n * 4.6 * PI; r = .055 * math.exp(t * .165); R = r * .62 * 1.05; cx, cz = math.cos(-t + .9) * r, math.sin(-t + .9) * r
        for j in range(m): b = j / m * 2 * PI; v.append(((r + math.cos(b) * R) * math.cos(.9 - t), math.sin(b) * R * .95, (r + math.cos(b) * R) * math.sin(.9 - t)))
    f = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)]; o = malla(V(0xfff0dc), v, f, (.18, 0, .12), esc=1.32); L = [V(c) for c in (0xff5a86, 0xffa03a, 0xffe04a, 0x4fd08a, 0x3ab8ff, 0xa06aff)]; [o.data.materials.append(x) for x in L]
    for k, p in enumerate(o.data.polygons): i, j = k // m, k % m; p.material_index = 1 + (i // 5) % 6 if (j < 5 or j > 12) and i % 5 < 3 else 0
    e = Vector(v[(n - 1) * m + m // 2]); x, z = -.75, -.42; ini = Vector((0, 0, 0))
    for j in range(m): ini += Vector(v[(n - 1) * m + j]) / m
    ini = ini * 1.32 + Vector((.18, 0, .12)); bola(V(0xffb48a), tuple(ini + Vector((-.1, 0, -.12))), .44, (1, .9, .9)); [tent(V(0xffb48a), [tuple(ini + Vector((-.2, y, -.2))), tuple(ini + Vector((-.5, y * 1.5, -.35 - i * .06))), tuple(ini + Vector((-.62 + i * .1, y * 2, -.72)))], .085, .4) for i, y in enumerate((-.3, -.12, .08, -.22, .2))]; ojos((ini.x - .12, ini.y - .42, ini.z - .02), .85, .4); sonrisa((ini.x - .12, ini.y - .44, ini.z - .22), .75, .36)
def botella():
    g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g); L = [perfil(mat(0xc4fff0, 'cristal'), [(.01, -.95), (.4, -.95), (.46, -.85), (.46, .15), (.34, .42), (.17, .58), (.16, .98), (.21, 1), (.21, 1.08), (.15, 1.08)]), cil(mat(0xb9773c, 'madera'), (0, 0, 1.12), .145, .3), cil(mat(0xffe9b8, 'papel', brilla=.9), (0, 0, -.2), .24, 1.05, bisel=.02), dona(mat(0xff3a4a, 'vinil', brilla=.8), (0, 0, -.2), .245, .045), bola(V(0xff3a4a), (0, -.3, -.2), .11, (1, .5, 1))]
    for o in L: o.parent = g
    g.rotation_euler = (0, .5, 0)
def ancla():
    M = mat(0x8fa0c4, 'metal', rug=.4); dona(M, (0, 0, .98), .2, .075, FR); cil(M, (0, 0, .0), .12, 1.65); cil(mat(0xa8683a, 'madera'), (0, 0, .56), .1, 1.25, rot=(0, PI / 2, 0)); [bola(ORO(), (s * .64, 0, .56), .13) for s in (-1, 1)]; tubo(M, curva(lambda t: (math.cos(PI + t * PI) * .82, 0, math.sin(PI + t * PI) * .72 - .22), 15), .125, [.7 + .6 * math.sin(i / 14 * PI) for i in range(15)]); [placa(M, [(s * .55, -.28), (s * 1.12, -.3), (s * .86, .22)], .22) for s in (-1, 1)]
    tubo(mat(0xf0c890, 'tela'), [(.24 * math.cos(t), -.2 * math.sin(t), .82 - t * .075) for t in [i * .4 for i in range(36)]], .055); carita(0, -.16, -.62, .7, .4, .4)
def calavera():
    B = V(0xfff6e0, .45); bola(B, (0, .05, .18), .74, (1, .95, .92)); caja(B, (0, -.12, -.5), (.82, .8, .5), bisel=.18); [bola(mat(0x1a0c20, 'goma'), (s * .3, -.55, .12), .24, (1, .4, 1.1)) for s in (-1, 1)]; [bola(mat(0x5affd8, 'luz', brilla=6), (s * .3, -.68, .1), .075) for s in (-1, 1)]; placa(mat(0x1a0c20, 'goma'), [(-.09, -.24), (.09, -.24), (0, -.06)], .06, (0, -.67, 0)); [caja(B, (-.27 + i * .18, -.5, -.68), (.15, .12, .24), bisel=.04) for i in range(4)]; corona((0, .05, .72), .52, 1.25)
def jalea(c, c2, e=1, rey=False):
    o = perfil(mat(c, 'goma', brilla=.25), [(.01, .95), (.35, .9), (.68, .62), (.82, .22), (.84, .02), (.74, -.04), (.6, .06), (.01, .2)], seg=96, onda=lambda a, t: 1 + (.05 * math.cos(a * 10) if .5 < t < .9 else 0)); [bola(mat(0xffffff, 'goma', brilla=.7), (x, y, z), r, (1, .5, 1)) for x, y, z, r in ((-.38, -.5, .55, .1), (.42, -.46, .58, .12), (0, -.42, .82, .09))]
    for i in range(9): a = i / 9 * 2 * PI + .2; x, y = math.cos(a) * .62, math.sin(a) * .5; tent(mat(c, 'goma', brilla=.3), [(x, y, .02), (x * 1.2 + .15, y, -.4), (x * .8 - .18, y, -.75), (x * 1.1 + .1, y, -1.1 - .15 * (i % 3))], .05, .4)
    for i in range(4): x = -.27 + i * .18; tent(mat(c2, 'goma', brilla=.4), [(x, -.1, .1), (x + .2, -.15, -.3), (x - .2, -.15, -.6), (x + .1, -.1, -.95)], .1, .4)
    carita(0, -.76, .34, 1.05, .42, .4); cachetes(0, -.74, .18, .42)
def medusa(): jalea(0xa8b8ff, 0xffc0f0)
def reina(): jalea(0xff7ae0, 0xffe07a); corona((0, 0, .95), .32, 1)
def calamar():
    C = mat(0x9af0ff, 'goma', brilla=.3); perfil(C, [(.01, 1.25), (.2, 1.0), (.42, .45), (.46, 0), (.36, -.2)]); aleta(C, [(0, 1.3), (-.72, .72), (-.3, .5), (.3, .5), (.72, .72)], .1, (0, .05, 0)); bola(C, (0, 0, -.25), .42, (1.05, 1, .85)); [bola(mat(0xffffff, 'luz', brilla=1.5), p, .05) for p in ((-.18, -.36, .5), (.16, -.33, .7), (.1, -.42, .3))]
    for i in range(6): x = -.35 + i * .14; tent(C, [(x, -.1, -.4), (x * 1.9, -.15, -.8), (x * 1.3 + .1, -.15, -1.15), (x * 2 + .12, -.15, -1.32)], .085, .4)
    for s in (-1, 1): tent(C, [(s * .35, 0, -.35), (s * 1.0, 0, -.5), (s * .8, 0, -1.05), (s * 1.12, 0, -1.1)], .06, .8); bola(C, (s * 1.12, 0, -1.1), .13, (1, .6, 1.2))
    carita(0, -.42, -.2, 1.05, .4, .38)
def anfora():
    T = mat(0xd2743a, 'vinil', rug=.55); o = perfil([T, T], [(.01, -1.15), (.24, -1.15), (.2, -1.02), (.42, -.72), (.66, -.12), (.62, .28), (.36, .56), (.2, .66), (.19, .95), (.34, 1.02), (.34, 1.1), (.22, 1.1)], mats=lambda i: 0); [tubo(T, [(s * .2, 0, .92), (s * .62, 0, .95), (s * .72, 0, .55), (s * .52, 0, .34)], .075) for s in (-1, 1)]
    for z, r in ((.34, .6), (-.42, .59)): dona(mat(0x2a1420, 'vinil'), (0, 0, z), r, .035)
    [caja(mat(0x2a1420, 'vinil'), (math.cos(a) * .575, math.sin(a) * .575, .43), (.05, .11, .09), (0, .6, a), .01) for a in [i / 22 * 2 * PI for i in range(22)]]; carita(0, -.665, .02, 1.05, .42, .44); [bola(ORO(), (math.cos(a) * .6, math.sin(a) * .6, -.54), .05, seg=12) for a in [i / 16 * 2 * PI for i in range(16)]]
def mascara():
    J = mat(0x2fc48a, 'goma', rug=.18); o = bola(J, (0, 0, 0), .85, (.92, .5, 1.12)); [bola(mat(0x0c3a30, 'goma'), (s * .3, -.38, .2), .19, (1.15, .4, .62), (0, s * -.12, 0)) for s in (-1, 1)]; [bola(mat(0xfff2a0, 'luz', brilla=4), (s * .3, -.46, .2), .07) for s in (-1, 1)]; tubo(J, [(0, -.42, .45), (0, -.6, .05), (0, -.55, -.08)], .11, [.7, 1, 1.5]); [tubo(ORO(), [(s * .1, -.45, .42), (s * .32, -.43, .5), (s * .56, -.3, .38)], .05) for s in (-1, 1)]; caja(mat(0x0c3a30, 'goma'), (0, -.4, -.48), (.6, .12, .24), bisel=.09); [caja(V(0xfff6e0), (-.19 + i * .127, -.46, -.42), (.11, .05, .11), bisel=.02) for i in range(4)]
    [cil(ORO(), (s * .82, -.1, -.1), .22, .12, rot=FR) for s in (-1, 1)]; [cil(V(0xff4a5e), (s * .82, -.17, -.1), .1, .08, rot=FR) for s in (-1, 1)]; caja(ORO(), (0, -.12, .88), (1.35, .45, .24), bisel=.08)
    for i in range(7): a = (i - 3) * .32; o = bola(V([0x1fa0c8, 0xff5a4a, 0xffc91f, 0x2fc85a][abs(i - 3)]), (math.sin(a) * 1.25, .05, .55 + math.cos(a) * .72), .4, (.3, .16, 1), (0, a, 0))
def tridente():
    G = ORO(); g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g); L = [cil(G, (0, 0, -.35), .07, 1.6), cil(V(0x1fa0c8), (0, 0, -.45), .1, .6), bola(G, (0, 0, -1.2), .15), bola(mat(0x3ae0ff, 'goma', brilla=.6), (0, -.06, .42), .19), dona(G, (0, 0, .42), .22, .06, FR), tubo(G, [(-.52, 0, 1.02), (-.55, 0, .6), (-.3, 0, .38), (0, 0, .36), (.3, 0, .38), (.55, 0, .6), (.52, 0, 1.02)], .075), cil(G, (0, 0, .85), .07, .55)] + [placa(G, [(x - .17, h), (x, h + .42), (x + .17, h), (x, h + .09)], .14) for x, h in ((-.52, .95), (0, 1.08), (.52, .95))]
    for o in L: o.parent = g
    g.rotation_euler = (0, .42, 0)
def cangrejo():
    R = mat(0xe0341a, 'vinil', rug=.4); o = bola(R, (0, 0, -.1), .72, (1.2, .8, .72)); L = mat(0xffa030, 'luz', brilla=4)
    for pts in ([(-.6, -.42, .2), (-.35, -.52, .1), (-.3, -.42, .33)], [(.6, -.42, .16), (.4, -.52, .06), (.32, -.4, .32)], [(-.5, -.45, -.3), (-.2, -.52, -.42)], [(.5, -.45, -.28), (.25, -.52, -.42)]): tubo(L, pts, .025)
    for s in (-1, 1):
        tubo(R, [(s * .65, -.1, .1), (s * 1.02, -.2, .22), (s * 1.0, -.25, .5)], .13); bola(R, (s * 1.0, -.25, .78), .36, (.85, .6, 1.1)); placa(mat(0xb01e10, 'vinil'), [(s * .8, .92), (s * .96, 1.45), (s * 1.02, .98), (s * 1.16, 1.4), (s * 1.26, .85)], .26, (0, -.25, 0)); [tubo(R, [(s * .6, -.1 + k * .1, -.3), (s * (1.02 + k * .04), -.2, -.3 - k * .1), (s * (1.12 - k * .12), -.25, -.75 - k * .06)], .075, [1.2, 1, .4]) for k in range(3)]; tubo(R, [(s * .22, -.3, .3), (s * .24, -.38, .55)], .07); bola(V(0xffffff), (s * .24, -.4, .65), .19); bola(TINTA(), (s * .22, -.56, .66), .1, (.8, .5, 1.1))
    sonrisa((0, -.6, .02), 1.1, .5)
def rape():
    B = mat(0x4a3a86, 'vinil', 0, 1, 0, .5); o = deforma(bola(B, (0, 0, 0), 1, (1, .75, .82), seg=80), lambda p: p * (1 + noise.noise(p * 2.5) * .08)); aleta(V(0x6a55b8), [(.8, 0), (1.3, .48), (1.18, 0), (1.3, -.48)], .12); aleta(V(0x6a55b8), [(.05, .7), (.25, 1.05), (.5, .85), (.7, .92), (.72, .4)], .1); [bola(V(0x6a55b8), (.3, s * .7, -.2), .3, (1, .2, .7), (0, .5, 0)) for s in (-1, 1)]
    tubo(B, [(-.25, -.1, .72), (-.4, -.2, 1.25), (-.95, -.3, 1.25), (-1.0, -.3, .98)], .045); bola(mat(0xfff09a, 'luz', brilla=9), (-1.0, -.3, .88), .16); luz('POINT', (-1, -.75, .85), (0, 0, 0), 35, 0xffe48a, .1)
    malla(mat(0x3a0a24, 'goma'), *(lambda n: ([(-.95 + i / n * 1.25, -.62 - math.sin(i / n * PI) * .22, -.12 + (1 if k else -1) * math.sin(i / n * PI) * (.1 if k else .34) - .1) for k in (1, 0) for i in range(n + 1)], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]))(16), grosor=.04); [perfil(V(0xfffbe8), [(.07, 0), (.01, .24)], (-.8 + i * .16, -.66 - math.sin((i + 1) / 8 * PI) * .22, -.12 if i % 2 else -.5), (0 if not i % 2 else PI, 0, 0), seg=12) for i in range(7)]; ojos((-.4, -.72, .3), 1.15, .5)
def perla():
    for s, r in ((1, .0), (-1, -.95)):
        n, m = 60, 14; v = [((.05 + 1.02 * j / m * (1 + .03 * math.cos(i / n * PI * 22))) * math.cos(i / n * PI), -(.05 + 1.02 * j / m) * math.sin(i / n * PI) * .92 + .5, s * -.42 * math.sin(j / m * PI * .55 + .2) * (1 - .25 * (j / m)) + .0) for j in range(m + 1) for i in range(n + 1)]
        malla(V(0x7a2a5a if s > 0 else 0x8a3468, .35), v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], (0, 0, -.45 if s > 0 else -.28), (r, 0, 0) if s > 0 else (-.95, 0, 0), grosor=.09)
    bola(V(0xff9ab0), (0, .05, -.55), .72, (1.05, .75, .3)); bola(mat(0xff7a1a, 'goma', brilla=1.4), (0, -.1, -.12), .42); luz('POINT', (0, -.75, .1), (0, 0, 0), 25, 0xff8a3a, .1); carita(0, -.52, -.06, .75, .4, .4); [perfil(mat(c, 'luz', brilla=1.3), [(.1, 0), (.14, .1), (.07, .3), (.01, .46)], (x, .1, .22), (0, a, 0), esc=e) for c, x, a, e in ((0xff4a08, 0, 0, 1.2), (0xffa02a, -.2, -.35, .85), (0xffa02a, .2, .35, .85))]
def dumbo():
    P = V(0xff9ac0); bola(P, (0, 0, .15), .74, (1, .88, .95)); [bola(P, (s * .82, .1, .62), .42, (1.05, .3, .75), (0, s * -.5, 0)) for s in (-1, 1)]; [bola(V(0xffc4dc), (s * .84, -.02, .62), .28, (1.05, .3, .7), (0, s * -.5, 0)) for s in (-1, 1)]
    n, m = 96, 10; v = [((.35 + .72 * j / m) * math.cos(a) * (1 + .1 * j / m * math.cos(a * 8)), (.35 + .72 * j / m) * math.sin(a) * .9 * (1 + .1 * j / m * math.cos(a * 8)), -.25 - (j / m) ** 1.5 * .55 + .1 * j / m * math.cos(a * 8)) for j in range(m + 1) for a in [i / n * 2 * PI for i in range(n)]]; malla(P, v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)], grosor=.1, sub=1); carita(0, -.67, .18, 1.3, .44, .38); cachetes(0, -.63, -.02, .46)
def isopodo():
    C = [V(0xc9b4ea), V(0xa88fd8)]
    for i in range(9): x = -.62 + i * .19; r = .62 * (1 - ((i - 3.5) / 8) ** 2 * .7); bola(C[i % 2], (x, 0, -.05), r, (.42, 1.05, .82), (0, -.12, 0))
    bola(C[0], (-.85, 0, -.12), .46, (.85, 1.1, .85)); aleta(C[1], [(1, .05), (1.42, .22), (1.5, 0), (1.42, -.2), (1, -.2)], .5)
    for i in range(7): x = -.6 + i * .24; tubo(C[1], [(x, -.5, -.4), (x - .05, -.72, -.55), (x - .02, -.72, -.88)], .07, [1.1, 1, .5])
    for s in (-1, 1): tubo(C[1], [(-1.1, s * .2, .1), (-1.42, s * .4, .5), (-1.3, s * .5, .82)], .04)
    ojos((-1.02, -.45, .04), 1.05, .4); sonrisa((-1.02, -.5, -.18), .8, .36)
def kraken():
    P = V(0x5a2a9a); deforma(bola(P, (0, .2, 0), .98, (1.1, .7, .9)), lambda p: p * (1 + noise.noise(p * 2) * .08)); bola(V(0xffc42e, .12), (0, -.28, .02), .66, (1, .5, 1)); bola(mat(0xff7a1a, 'goma'), (0, -.52, .02), .4, (1, .3, 1)); bola(TINTA(), (0, -.62, .02), .33, (.32, .25, 1.05)); bola(mat(0xffffff, 'luz', brilla=2), (-.2, -.63, .25), .08)
    for s in (1, -1): tubo(P, curva(lambda t: (math.cos(PI * t) * .74, -.36 - math.sin(PI * t) * .1, .02 + s * math.sin(PI * t) * .66), 15), .15)
    for i in range(7): a = i / 7 * 2 * PI + .3; c, z = math.cos(a), math.sin(a); tent(P, [(c * .7, .2, z * .6), (c * 1.1, 0, z * .95), (c * 1.45 - z * .3, -.1, z * 1.2 + c * .3), (c * 1.2 - z * .6, -.2, z * 1.05 + c * .55)], .2, .3, V(0xff9af0), 7)
HAL = dict(payaso=payaso, tortuga=tortuga, caballito=caballito, estrella=estrella_mar, pulpo=pulpo, nautilo=nautilo, botella=botella, ancla=ancla, calavera=calavera, medusa=medusa, calamar=calamar, reina=reina, anfora=anfora, mascara=mascara, tridente=tridente, cangrejo=cangrejo, rape=rape, perla=perla, dumbo=dumbo, isopodo=isopodo, kraken=kraken)
if __name__ == '__main__':
    import time
    os.makedirs(sal, exist_ok=True)
    for n, f in HAL.items():
        if solo and n not in solo and 'hallazgos' not in solo: continue
        t = time.time(); L = int(600 * q / 100); estudio(L, 64 if fino else 20); f(); guarda('/tmp/_m.png'); recorta('/tmp/_m.png', f'{sal}/{n}.webp', 320 if fino else 220); print('LISTO', n, round(time.time() - t, 1), flush=True)
