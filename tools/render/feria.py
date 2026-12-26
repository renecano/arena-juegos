"""Fondo de Mecha Corta: feria de juguete al anochecer."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from taller import *
q, sal = args(100, '/tmp/feria.png'); W = int(2048 * q / 100); s = empieza(W, int(1080 * q / 100), 96 if q > 60 else 32)
cielo(0x2413a0, 0xff7a3a, 1.05); luz('SUN', (-8, -10, 9), (0, 0, 1), 4.4, 0xffc27a, .1); luz('AREA', (10, 2, 10), (0, 4, 2), 900, 0x8a5aff, 8); luz('AREA', (0, -8, 9), (0, 3, 2), 350, 0xffe2b0, 9)
camara((0, -18.5, 4.2), (0, 0, 4.1), 29)
# Suelo ondulado con pasto y camino
zz = lambda x, y: math.sin(x * .35) * .18 + math.cos(y * .4) * .12 + max(0, y - 9) * .16
n = 60; v = [((i / n - .5) * 70, (j / n) * 44 - 14, zz((i / n - .5) * 70, (j / n) * 44 - 14)) for j in range(n + 1) for i in range(n + 1)]; malla(mat(0x4f9a1c, 'pasto', 0x2f6a14), v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], sub=1)
camino = lambda x, y: abs(x - math.sin(y * .25) * 1.6) < 2.6 - y * .03
pasto(mat(0x7cc62a, 'vinil', rug=.5), (0, 0, 0), 15, 60000, .3, z=zz, cond=lambda x, y: not camino(x, y) and y > -12); v = []; f = []
for j in range(41): y = j * .7 - 13; k = len(v); w = 2.8 - y * .03; c = math.sin(y * .25) * 1.6; v += [(c - w, y, zz(c - w, y) + .05), (c, y, zz(c, y) + .1), (c + w, y, zz(c + w, y) + .05)]; f += [(k - 3, k - 2, k + 1, k), (k - 2, k - 1, k + 2, k + 1)] if j else []
malla(mat(0xe2b071, 'piedra', 0xb88048, 1.6), v, f, sub=2)
# Carpas de lona con faldón y cara
def carpa(x, y, e, a, b, conCara=False, giro=0):
    n = 16; M = [mat(a, 'tela'), mat(b, 'tela')]; on = lambda an, t: 1 + math.cos(an * n) * .012 * (1 if t > .4 else 2)
    z = zz(x, y); T = [perfil(M, [(2, 0), (1.96, 1), (1.98, 1.9)], seg=96, onda=on, mats=lambda i: i // 6 % 2), perfil(M, [(2.3, 1.75), (2.26, 1.95), (1.5, 2.5), (.75, 3.2), (.25, 3.95), (.05, 4.2)], seg=96, onda=on, mats=lambda i: i // 6 % 2)]
    for i in range(n): an = (i + .5) / n * 6.2832; T.append(bola(M[i % 2], (math.cos(an) * 2.27, math.sin(an) * 2.27, 1.74), .43, (.95, .2, .75), (0, 0, an + math.pi / 2), 24))
    T += [dona(mat(0xffc23a, 'oro'), (0, 0, 1.98), 2.27, .05), cil(mat(0xffc23a, 'oro'), (0, 0, 4.55), .045, .9), bola(mat(0xffc23a, 'oro'), (0, 0, 5.05), .12)]
    T.append(malla(mat(0xff4a5e if b != 0xff4a5e else 0xffd23f, 'tela'), [(0, 0, 5), (.45, .06, 4.95), (1, -.03, 4.78), (.45, .06, 4.62), (0, 0, 4.58)], [(0, 1, 3, 4), (1, 2, 3)], grosor=.03, sub=1))
    T.append(bola(mat(0x1a0820, 'tela'), (0, -1.96, .55), .62, (1, .12, 1.45))); T.append(bola(mat(0xffb84a, 'luz', brilla=5), (0, -1.85, .35), .3, (1, .3, 1.2)))
    p = bpy.data.objects.new('c', None); bpy.context.collection.objects.link(p)
    for o in T: o.parent = p
    p.location, p.scale, p.rotation_euler = (x, y, z), (e,) * 3, (0, 0, giro); d = -2.05 * e
    luz('POINT', (x, y + d - .4, z + 1 * e), (x, y, 0), 60, 0xffb050, .3)
carpa(-7.4, 1.6, 1.32, 0xfff3dc, 0xff4a5e); carpa(-2.6, 9, .95, 0xfff3dc, 0x20b8c4); carpa(10.6, 5, 1.05, 0xfff3dc, 0xffa020); carpa(-14, 10, 1.2, 0xfff3dc, 0x7a45e8)
# Rueda de la fortuna
cx, cy, cz, R = 6.4, 8, 5.6, 4.3; ro = mat(0xffc23a, 'oro'); bl = mat(0xfff0dc, 'vinil')
for d in (-.45, .45):
    dona(ro, (cx, cy + d, cz), R, .1, (math.pi / 2, 0, 0)); dona(bl, (cx, cy + d, cz), R * .72, .06, (math.pi / 2, 0, 0))
    for s in (-1, 1): tubo(mat(0xff5a86, 'vinil'), [(cx, cy + d * 1.6, cz), (cx + s * 1.25, cy + d * 1.8, cz / 2), (cx + s * 2.5, cy + d * 2, .1)], .17)
    for i in range(12): a = i / 12 * 6.2832; tubo(bl, [(cx, cy + d, cz), (cx + math.cos(a) * R * .5, cy + d, cz + math.sin(a) * R * .5), (cx + math.cos(a) * R, cy + d, cz + math.sin(a) * R)], .045)
    for i in range(36): a = i / 36 * 6.2832; bola(mat([0xffe08a, 0xff8ac0, 0x8af0ff][i % 3], 'luz', brilla=9), (cx + math.cos(a) * R, cy + d - .14 * (1 if d < 0 else 0), cz + math.sin(a) * R), .075, seg=12)
bola(mat(0xff4a5e, 'vinil'), (cx, cy - .6, cz), .62, (1, .5, 1)); ojos((cx, cy - .93, cz + .08), 1.1); sonrisa((cx, cy - .9, cz - .14), 1, .5)
for i in range(12):
    a = i / 12 * 6.2832 + .2; x, z = cx + math.cos(a) * R, cz + math.sin(a) * R - .5; c = [0xff4a5e, 0x20b8c4, 0xffb020, 0x8b55ff][i % 4]
    perfil(mat(c, 'vinil'), [(.02, -.42), (.36, -.4), (.5, -.15), (.52, .02), (.45, .02), (.4, -.12)], (x, cy, z)); perfil(mat(c, 'vinil'), [(.56, .52), (.54, .58), (.3, .78), (.03, .88)], (x, cy, z)); [cil(ro, (x + sx * .46, cy, z + .28), .03, .6) for sx in (-1, 1)]
    if i % 3 == 0: bola(mat([0x7ad63a, 0xffc91f, 0xff8ac0, 0x5ab8ff][i // 3], 'vinil'), (x, cy - .05, z + .2), .28); ojos((x, cy - .31, z + .28), .55)
# Hongos, árboles y globos
def hongo(x, y, e, c, l, cara=True):
    z = zz(x, y); perfil(mat(0xf6dfb0, 'vinil'), [(.02, 0), (.24, 0), (.27, .1), (.2, .35), (.17, .62)], (x, y, z), esc=e); perfil(mat(c, 'vinil'), [(.12, .6), (.4, .54), (.55, .52), (.6, .58), (.56, .72), (.42, .9), (.2, 1), (.01, 1.02)], (x, y, z), esc=e)
    for i in range(11): a = i * 2.4 + x; h = .25 + (i % 4) * .19 if i else .02; r = .565 * math.sin(h * 1.85); zc = .56 + .47 * math.cos(h * 1.7); bola(mat(l, 'vinil'), (x + math.cos(a) * r * e, y + math.sin(a) * r * e, z + zc * e), (.06 + (i * 7 % 5) * .014) * e, (1, 1, .55), (0, h * 1.5, a), 16)
    if cara: ojos((x, y - .22 * e, z + .4 * e), .5 * e, .36); sonrisa((x, y - .235 * e, z + .28 * e), .5 * e, .36)
for x, y, e, c, l, k in [(-9.2, -4.6, 1.7, 0xf0452a, 0xffd84a, 1), (-7.5, -5.6, 1.05, 0xff8a1f, 0xfff3d6, 1), (9.2, -4, 1.8, 0x7a35e8, 0xc9f25a, 1), (7.4, -5.2, 1.1, 0xf0452a, 0xffd84a, 1), (-3.9, 3.2, .9, 0xff5aa0, 0xffffff, 1), (4, 2.6, 1, 0xf0452a, 0xffd84a, 1), (13, -4.8, 1.1, 0xff8a1f, 0xfff3d6, 0)]: hongo(x, y, e, c, l, k)
def arbol(x, y, e, c, c2):
    z = zz(x, y); M = mat(c, 'vinil', rug=.5); perfil(mat(0x8a5a34, 'madera', 0x4a2a16), [(.8, -.1), (.42, .25), (.32, .9), (.36, 2.2)], (x, y, z), esc=e, onda=lambda a, t: 1 + math.cos(a * 5) * .16 * (1 - t)); v, f = [], []
    for ox, oz, r in [(0, 3.3, 1.35), (-.95, 2.7, .9), (.95, 2.6, .95)]:
        bola(mat(c2, 'musgo'), (x + ox * e, y, z + oz * e), r * .9 * e, (1, .9, .9)); N = int(230 * r)
        for i in range(N):
            h = 1 - (i + .5) / N * 1.8; m = math.sqrt(max(0, 1 - h * h)); a = i * 2.39996; nn = Vector((math.cos(a) * m, math.sin(a) * m, h)); p = Vector((x + ox * e, y, z + oz * e)) + nn * r * e * .95; ab = (Vector((0, 0, -1)) + nn * nn.z); ab = ab.normalized() if ab.length > .1 else Vector((1, 0, 0)); la = nn.cross(ab); t = .27 * e; k = len(v)
            for l, d, u in [(0, -.6, 0), (-.6, 0, .1), (-.45, .6, .22), (0, 1.1, .4), (.45, .6, .22), (.6, 0, .1), (0, .2, .3)]: v.append(tuple(p + la * l * t + ab * d * t + nn * u * t))
            f += [(k + j, k + (j + 1) % 6, k + 6) for j in range(6)]
    malla(M, v, f)
arbol(-12.6, 5, 1.35, 0x6fbe22, 0x2f6a14); arbol(14, 9, 1.5, 0x8ed02c, 0x2f6a14); arbol(1.6, 14, 1.3, 0x6fbe22, 0x2f6a14); arbol(-7.6, 13, 1.4, 0xa6d63a, 0x3a7a18)
# Faroles colgantes en dos guirnaldas
for y, z0, ca, xs in [(-3, 10.4, 2.1, (-15, 0, 15)), (4, 12.6, 1.9, (-20, -7, 6, 20))]:
    for a, b in zip(xs, xs[1:]):
        P = [(a + (b - a) * t / 16, y, z0 - ca * 4 * (t / 16) * (1 - t / 16)) for t in range(17)]; tubo(mat(0x2a1230, 'goma'), P, .03)
        for i in range(1, 16):
            if i % 2: c = [0xff5a6e, 0xffd23f, 0x35e0d0, 0xff9a3a, 0xb58aff][i // 2 % 5]; bola(mat(c, 'luz', brilla=3.2), (P[i][0], y, P[i][2] - .36), .25, (1, 1, 1.15), seg=24); cil(mat(0x3a1a40, 'vinil'), (P[i][0], y, P[i][2] - .08), .1, .14)
# Globos con canasta y estrellas
for x, y, z, e, c in [(-4.8, 14, 8.6, 1.1, 0xff4a5e), (1.8, 18, 9.6, .9, 0xffc91f)]:
    perfil([mat(c, 'tela'), mat(0xfff3dc, 'tela')], [(.02, 1.5), (.7, 1.38), (1.2, .8), (1.25, .2), (.85, -.7), (.35, -1.35)], (x, y, z), esc=e, seg=64, onda=lambda a, t: 1 + abs(math.cos(a * 4)) * .05, mats=lambda i: i // 8 % 2); caja(mat(0xa86a38, 'madera'), (x, y, z - 2.1 * e), (.55 * e, .55 * e, .45 * e)); [tubo(mat(0x5a3a20, 'goma'), [(x + sx * .3 * e, y - .2, z - 1.3 * e), (x + sx * .27 * e, y - .2, z - 1.6 * e), (x + sx * .24 * e, y - .2, z - 1.95 * e)], .015) for sx in (-1, 1)]
for i in range(140): a = random.random(); bola(mat(0xfff0c8, 'luz', brilla=6), ((random.random() - .5) * 60, 40, 9 + random.random() * 16), .04 + a * a * .07, seg=8)
guarda(sal)
