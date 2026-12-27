"""Escenario de Abismo. Cada pieza se saca con la misma caja en pixeles que usa el juego (origen al pie), para poder cambiarla sin mover nada.
Uso: python3 tools/render/mar_piezas.py [calidad] [carpeta] [nombre ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from mar import *
from PIL import Image
q, sal = args(100, 'public/arte/abismo'); fino = q > 60; solo = sys.argv[3:]; U = 50
def cuadro_px(w, h, ox, oy, e, muestras=48, alza=7):
    """Cámara plana: 50 px por unidad, con el origen del juego en (0,0,0)."""
    k = e * q / 100; s = empieza(round(w * k), round(h * k), muestras if fino else 16, True); T = max(w, h) / U; cx, cz = (w / 2 - ox) / U, (oy - h / 2) / U; cielo(0xe6f6ff, 0x8fb4ff, .42)
    luz('AREA', (cx - T * .7, -T * .9, cz + T * 1.1), (cx, 0, cz), 33 * T * T, 0xfff0d0, T * .5); luz('AREA', (cx + T, -T * .4, cz), (cx, 0, cz), 7 * T * T, 0x9ec8ff, T * .7); luz('AREA', (cx + T * .3, T * .8, cz + T * .9), (cx, 0, cz), 22 * T * T, 0xffffff, T * .4)
    c = camara((cx, -40, cz + alza), (cx, 0, cz)); c.data.type = 'ORTHO'; c.data.ortho_scale = T; c.data.clip_end = 200
def saca(n, solo_de=None):
    if solo_de is not None:
        for o in bpy.data.objects:
            if o.type in ('MESH', 'CURVE'): o.is_holdout = o not in solo_de
    guarda('/tmp/_p.png'); i = Image.open('/tmp/_p.png'); i.save(f'{sal}/{n}.webp', 'WEBP', quality=86, method=6)
    if solo_de is not None:
        for o in bpy.data.objects: o.is_holdout = False
B = lambda r=.42: V(0xffffff, r); G = lambda c=0xb8b8c4: V(c, .5)
def rama3(m, p, a, l, w, n, s):
    R = random.Random(s); d = Vector((math.sin(a[0]), math.sin(a[1]) * .6, math.cos(a[0]))); f = p + d * l; mid = p + d * l * .5 + Vector((R.uniform(-.1, .1), 0, 0)); tubo(m, [tuple(p), tuple(mid), tuple(f)], w, [1.1, .95, .85]); bola(m, tuple(f), w * (1.25 if n == 0 else .86), seg=20)
    if n:
        for i in range(2 + (R.random() > .45)): rama3(m, f, (a[0] + (i - .7) * .75 + R.uniform(-.2, .2), a[1] + R.uniform(-.8, .8)), l * R.uniform(.62, .84), w * .78, n - 1, s * 3 + i + 1)
def coral(v):
    [rama3(B(), Vector((x, 0, -.1)), (a, 0), .84, .2, 3, v * 11 + k + 5) for k, (x, a) in enumerate(((0, 0), (-.25, -.75), (.25, .75)))]; bola(B(), (0, 0, -.05), .55, (1.3, 1, .5))
def abanico(v):
    n = 60; pts = [(math.cos(PI * i / n) * 1.35 * (1 + .06 * math.cos(i * 1.7)), .15 + math.sin(PI * i / n) ** .8 * 2.35 * (1 + .05 * math.cos(i * 1.3 + v))) for i in range(n + 1)]; placa(G(0xc8c8d4), pts + [(0, -.1)], .1)
    for i in range(11): a = (i - 5) * .24; tubo(B(), [(0, -.08, 0), (math.sin(a) * .9, -.1, .3 + math.cos(a) * .9), (math.sin(a * 1.1) * 1.28, -.09, .2 + math.cos(a * 1.05) * 2.15)], .075, [1.5, 1, .5])
    for r in (.8, 1.25, 1.7, 2.1): tubo(B(), [(math.sin(a) * r * .72, -.09, .2 + math.cos(a) * r) for a in [(-1.1 + k * .22) for k in range(11)]], .035)
def cerebro(v):
    o = bola(B(), (0, 0, -.1), 1.32, (1, .8, 1.02), seg=160)
    def d(p): s = math.sin(p.x * 9 + noise.noise(p * 2.2 + Vector((v, 0, 0))) * 7) * .5 + .5; return p * (1 - (1 - s ** .5) * .16)
    deforma(o, d)
def tubos(v):
    for x, y, h, w in ((-.65, .1, 1.65, .27), (.52, .15, 1.45, .25), (-.08, .2, 2.4, .31), (.95, 0, .95, .2), (-1.05, -.05, 1.0, .2), (.18, -.25, .75, .22)): perfil(B(), [(w * .75, -.15), (w * .85, h * .5), (w, h * .92), (w * 1.22, h), (w * 1.1, h + .07), (w * .82, h), (w * .7, h * .6), (.01, h * .55)], (x, y, 0), (0, x * .12, 0), onda=lambda a, t: 1 + .05 * math.cos(a * 9)); cil(mat(0x30203c, 'goma'), (x + x * .12 * h, y, h * .82), w * .72, .02)
def anemona(v):
    perfil(G(), [(.6, -.15), (.5, .2), (.66, .5), (.1, .55)]); R = random.Random(v)
    for i in range(34): a = i * 2.39996; r = .58 * math.sqrt(i / 34); x, y = math.cos(a) * r, math.sin(a) * r; l = 1.15 - r * .5 + R.uniform(-.15, .15); k = 1 + r * 1.5; tent(B(), [(x, y, .45), (x * k, y * 1.3, .45 + l * .5), (x * k * 1.5 + R.uniform(-.2, .2), y * 1.4, .45 + l)], .1, .75)
def roca(v):
    for x, y, r, e in (((-.45, 0, .9, .95), (.65, .1, .72, .75), (.1, -.35, .42, .7)) if v else ((-.1, 0, .95, 1.2), (-.85, .1, .55, .9), (.8, -.1, .5, .8))): o = bola(mat(0xf4f0ff, 'piedra', 0xa8a4bc), (x, y, 0), r, (1.05, .8, e), seg=90); deforma(o, lambda p: p * (1 + noise.noise(p * 1.4 + Vector((x * 9, v, 0))) * .28 + noise.noise(p * 4 + Vector((x * 9, v, 0))) * .07))
    [bola(mat(0x6fbf4a, 'musgo'), (x, -.35, z), .3, (1.3, .8, .3)) for x, z in ((-.4, .72), (.5, .45))]
def barril(v):
    M = mat(0xb9773c, 'madera', 0x6a3a1a); g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g); L = [perfil(M, [(.01, .02), (.5, 0), (.62, .3), (.67, .65), (.62, 1), (.5, 1.3), (.46, 1.28), (.46, 1.2), (.01, 1.2)], seg=60, onda=lambda a, t: 1 - .03 * (abs(math.cos(a * 6)) < .16))] + [dona(ORO(), (0, 0, z), r, .05, esc=(1, 1, 1.4)) for z, r in ((.24, .62), (1.05, .62))]
    for o in L: o.parent = g
    if v: g.location, g.rotation_euler = (0, 0, .05), (.25, .5, .2)
    else: g.location, g.rotation_euler = (-.1, 0, 0), (.3, 0, .3)
def tesoro(v):
    R = random.Random(v + 3); o = perfil(ORO(), [(1.35, -.1), (1.1, .2), (.6, .6), (.05, .85)])
    for i in range(130): h = R.random(); r = 1.35 * (1 - h) + .05; a = R.uniform(PI, 2 * PI); cil(ORO(), (math.cos(a) * r, math.sin(a) * r * .6, -.05 + h * .92), .17, .05, rot=(R.uniform(-.7, .7), R.uniform(-.7, .7), 0), bisel=.015, seg=20)
    for x, y, z, c in ((-.45, -.65, .42, 0xff2a5e), (.3, -.6, .55, 0x20e0c0), (.75, -.6, .15, 0x8b4cff)): o = bola(mat(c, 'goma', rug=.05, brilla=.25), (x, y, z), .22, seg=8); o.data.shade_flat()
    corona((-.05, -.1, .82), .26, .9)
def farol(v):
    M = mat(0x6a5a8a, 'metal', rug=.45); tubo(M, [(0, 0, -.1), (0, 0, 2.4), (.05, 0, 3.15), (.52, 0, 3.2)], .12, [1.4, 1, .9, .8]); perfil(M, [(.45, -.1), (.35, .1), (.15, .25)]); cil(M, (.52, 0, 3.08), .3, .12, .12); bola(mat(0xffd98a, 'luz', brilla=5), (.52, 0, 2.66), .27, (1, 1, 1.2)); [cil(M, (.52 + math.cos(a) * .3, math.sin(a) * .3, 2.66), .025, .75) for a in (.4, 1.97, 3.54, 5.11)]; cil(M, (.52, 0, 2.27), .3, .1)
def columna(v):
    M = mat(0xffffff, 'piedra', 0xc0bcd0); h = (2.4, 4)[v]; caja(M, (0, 0, 0), (1.7, 1.3, .36)); caja(M, (0, 0, .28), (1.35, 1.1, .22)); o = perfil(M, [(.5, .35), (.44, .5)] + [(.44 - .05 * i / 12, .5 + (h - .5) * i / 12) for i in range(1, 13)], seg=96, onda=lambda a, t: 1 + .055 * math.cos(a * 12))
    if v: perfil(M, [(.4, h), (.5, h + .12), (.62, h + .25)]); caja(M, (0, 0, h + .4), (1.5, 1.1, .26))
    else: deforma(o, lambda p: Vector((p.x, p.y, min(p.z, h - .35 + noise.noise(Vector((p.x * 3, p.y * 3, 1))) * .8 + p.x * .5))))
    pts = [(math.sin(t * 5) * .5, -abs(math.cos(t * 5)) * .5 - .06, .2 + t * h * .8) for t in [i / 14 for i in range(15)]]; tubo(mat(0x3fae5a, 'vinil'), pts, .055); [bola(mat(0x5fce5a, 'vinil'), (x + .1 * (-1) ** i, y - .05, z), .14, (1, .3, .7), (0, i, 0), 16) for i, (x, y, z) in enumerate(pts)]
def chimenea(v):
    P = mat(0x7a4a52, 'piedra', 0x2a1420); o = perfil(P, [(1.25, -.2), (.95, .4), (.68, 1.4), (.58, 2.4), (.52, 3.3 if v else 2.5), (.4, 3.35 if v else 2.55), (.3, 2.3)], seg=90, sub=1); deforma(o, lambda p: Vector((p.x * (1 + noise.noise(p * 1.8) * .35), p.y * (1 + noise.noise(p * 1.8) * .3), p.z))); H = 3.3 if v else 2.5; cil(mat(0xffa030, 'luz', brilla=6), (0, 0, H - .12), .42, .1)
    for k, a in enumerate((-.9, -.1, .75)): tubo(mat(0xff5a14, 'luz', brilla=3.5), [(math.sin(a) * r * 1.05 + math.sin(z * 4 + k) * .1, -math.cos(a) * r * 1.12, z) for z, r in [(H - .05, .52), (H * .75, .6), (H * .5, .7), (H * (.3 if k == 1 else .15), .85)]], .075, [1.2, 1, .8, .4])
def cristal(v):
    M = mat(0xffffff, 'goma', rug=.06, brilla=.28)
    for x, h, w, a in ((0, 3, .36, 0), (-.5, 1.8, .27, -.35), (.45, 2.1, .29, .3), (.85, 1.1, .2, .6), (-.95, 1.0, .19, -.6), (.15, 1.0, .22, .1)): o = perfil(M, [(w * .8, -.1), (w, h * .72), (.01, h)], (x * .7, -.3 if abs(x) < .2 and h < 2 else 0, 0), (0, a, v * .5), seg=6, sub=0); o.data.shade_flat()
def hongo(v):
    for x, y, h, r in ((-.5, .1, 1.25, .5), (.48, 0, 1.9, .66), (.02, -.3, .75, .36)):
        tubo(mat(0xffffff, 'vinil'), [(x * .5, y, -.1), (x, y, h * .5), (x, y, h)], .11, [1.4, 1, .8]); perfil(mat(0xffffff, 'goma', brilla=.3), [(.01, .0), (r * .6, .02), (r, -.06), (r * 1.02, .06), (r * .8, r * .55), (r * .4, r * .82), (.01, r * .9)], (x, y, h)); [bola(mat(0xffffff, 'luz', brilla=1.2), (x + math.cos(a) * r * .62, y - abs(math.sin(a)) * r * .62, h + r * .58), r * .11, (1, .7, .8), seg=14) for a in (.5, 1.5, 2.6)]
def huesos(v):
    M = V(0xfff4e0, .5); tubo(M, [(-1.9, 0, .1), (0, 0, .32), (2, 0, .05)], .15, [1.2, 1, .4]); [tubo(M, [(x, s * .1, .25), (x - .3, s * .62, h * .6), (x + .3, s * .35, h)], .1, [1.2, 1, .5]) for i in range(6) for s in (-1, 1) for x, h in [(-1.15 + i * .5, 1.95 - abs(i - 2) * .27)]]; bola(M, (-1.75, -.05, .35), .42, (1.15, .8, .85)); bola(TINTA(), (-1.86, -.36, .4), .12, (1, .4, 1.1))
# nombre: caja w, h, variantes, función
PZ = dict(coral=(230, 210, 2, coral), abanico=(150, 140, 2, abanico), cerebro=(140, 90, 2, cerebro), tubos=(120, 140, 1, tubos), anemona=(190, 110, 1, anemona), roca=(170, 90, 2, roca), barril=(90, 80, 2, barril), tesoro=(150, 90, 2, tesoro), columna=(110, 240, 2, columna), farol=(170, 200, 1, farol), chimenea=(180, 220, 2, chimenea), cristal=(170, 180, 1, cristal), hongo=(200, 170, 1, hongo), huesos=(220, 120, 1, huesos))
# ---------- Batiscafo, cofres, peces y barco
def nave():
    C = V(0xffffff, .25); col = []; K = lambda o: (col.append(o), o)[1]; M = mat(0x59627e, 'metal', rug=.35)
    o = K(bola(C, (-.06, 0, 0), 1, (1.52, .95, 1.04), seg=80)); [K(aleta(C, [(1.05, s * .4), (1.72, s * .95), (1.82, s * .85), (1.78, s * .3), (1.2, s * .12)], .14)) for s in (-1, 1)]; K(cil(C, (.14, 0, 1.1), .58, .42, .5, bisel=.1)); [K(bola(C, (.45, s * .86, -.75), .3, (1.2, .5, .8))) for s in (-1, 1)]
    dona(ORO(), (.52, 0, 0), .93, .05, (0, PI / 2, 0), (1.05, .93, 1)); tubo(M, [(.2, 0, 1.3), (.2, 0, 1.62), (-.1, 0, 1.66)], .07); cil(M, (-.24, 0, 1.66), .13, .28, rot=(0, PI / 2, 0)); bola(mat(0x7ae8ff, 'luz', brilla=2), (-.38, 0, 1.66), .1)
    [tubo(M, [(-1.3, s * .4, -1.26), (0, s * .4, -1.3), (.95, s * .4, -1.26)], .07) for s in (-1, 1)]; [cil(M, (x, -.35, -1.1), .05, .4) for x in (-1, .6)]; cil(mat(0xffc43f, 'oro'), (-1.56, 0, 0), .22, .25, .28, (0, -PI / 2, 0)); bola(mat(0xfff0b0, 'luz', brilla=6), (-1.66, 0, 0), .2)
    # El vidrio va pegado al casco: el juego dibuja a quien maneja ahí dentro
    dona(ORO(), (-.52, -.93, .08), .66, .115, FR); cil(mat(0x1f6a8a, 'goma', rug=.05), (-.52, -.9, .08), .62, .1, rot=FR); [bola(mat(0xb87a10, 'oro'), (-.52 + math.cos(a) * .66, -1.05, .08 + math.sin(a) * .66), .05, seg=12) for a in [i * PI / 4 + .39 for i in range(8)]]; [bola(ORO(), (x, -.9 * math.sqrt(max(0, 1 - (x / 1.5) ** 2)) * .82, -.6), .05, seg=12) for x in (.1, .35, .8, 1.0)]
    placa(V(0xffffff), [(.62, .5), (.95, .4), (1.2, .1), (1.2, -.1), (.95, -.4), (.62, -.5), (.7, 0)], .06, (.05, -.78, 0), (0, 0, .28)); return col
def cofre(ab):
    M = mat(0xc0702c, 'madera', 0x6a3414); caja(M, (0, 0, .22), (1.9, 1.2, 1.0), bisel=.08); [caja(ORO(), (x, 0, .22), (.2, 1.27, 1.04), bisel=.03) for x in (-.72, .72)]; caja(ORO(), (0, 0, .72), (2.0, 1.3, .13), bisel=.03)
    tapa = lambda rot, z, y: [pon(o, None, (0, y, z), rot) for o in [malla(m, [(x, math.cos(t) * r, math.sin(t) * r * .92) for x in xs for t in [i / 16 * PI for i in range(17)]], [(i, i + 1, i + 18, i + 17) for i in range(16)] + [tuple(range(17)), tuple(range(33, 16, -1))], bisel=.02) for m, xs, r in ((M, (-.95, .95), .6), (ORO(), (-.82, -.62), .64), (ORO(), (.62, .82), .64))]]
    if ab:
        tapa((-1.25, 0, 0), 1.05, .62); R = random.Random(1); [cil(ORO(), (R.uniform(-.8, .8), R.uniform(-.5, .3), .8 + R.random() * .24), .17, .05, rot=(R.uniform(-.8, .8), R.uniform(-.8, .8), 0), bisel=.015, seg=20) for _ in range(46)]; [bola(mat(c, 'goma', brilla=.3), p, .15, seg=8).data.shade_flat() for c, p in ((0xff2a5e, (-.35, -.5, 1.02)), (0x20e0c0, (.3, -.5, 1.0)), (0x8b4cff, (.02, -.35, 1.12)))]; luz('POINT', (0, -.3, 1.5), (0, 0, 0), 30, 0xffd23f, .2)
    else: tapa((0, 0, 0), .74, 0); cil(ORO(), (0, -.66, .62), .24, .1, rot=FR); bola(TINTA(), (0, -.73, .66), .07); placa(TINTA(), [(-.03, .62), (.03, .62), (.06, .5), (-.06, .5)], .04, (0, -.72, 0), bisel=.005)
def pez(v):
    c = B(.3); bola(c, (-.14, 0, 0), .5, (1.05, .5, 1 if v else .68)); aleta(c, [(.3, 0), (.72, .34), (.62, 0), (.72, -.34)], .06); aleta(c, [(-.25, .3), (.05, .55), (.25, .25)], .06); bola(G(0xd0d0dc), (.02, -.24, -.08), .16, (1, .3, .6)); ojos((-.4, -.24, .07), .62, .001)
def barco():
    M = V(0xff5a4a, .3); W = V(0xffffff, .35); n, m = 24, 10; v = []
    for j in range(m + 1):
        t = j / m
        for i in range(n + 1): u = i / n * 2 - 1; an = (1 - abs(u) ** 3) * .95 * (.35 + .65 * t ** .5); v.append((u * (2.5 + .5 * t), -an, -.35 + t * 1.15 + .28 * u * u * t))
    malla(M, v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], grosor=.08); tubo(W, [(u * 3, -(1 - abs(u) ** 3) * .97, .82 + .28 * u * u) for u in [i / 12 - 1 for i in range(25)]], .1); caja(W, (.5, .2, 1.3), (2, 1.2, 1.1), bisel=.14); caja(mat(0x3a8cff, 'vinil'), (.5, .2, 1.95), (2.3, 1.4, .2), bisel=.08); [cil(mat(0xffe9a0, 'luz', brilla=1.6), (x, -.42, 1.4), .2, .06, rot=FR) or dona(ORO(), (x, -.45, 1.4), .21, .045, FR) for x in (-.05, .5, 1.05)]; cil(V(0xffc42e), (1.05, .2, 2.4), .26, .8); cil(M, (1.05, .2, 2.72), .27, .2); tubo(mat(0x8a5a34, 'madera'), [(-1.4, 0, .6), (-1.4, 0, 2.5), (-2.4, 0, 2.7)], .08); tubo(TINTA(), [(-2.4, 0, 2.7), (-2.4, 0, .4)], .025); [dona(V(0xffffff), (x, -.95, .35), .22, .08, FR) for x in (-.9, 1.4)]; ojos((-1.5, -.86, .5), .8, .5)
# ---------- Animales grandes de paso
def g_arrecife():
    P = V(0x5a9ad8); tubo(P, [(-4.9, 0, 0), (-3, 0, .15), (0, 0, .1), (3.6, 0, 0), (4.4, 0, 0)], 1.05, [.35, .95, 1.05, .35, .2]); bola(V(0xeaf6ff), (-1.2, -.25, -.45), 1, (3, .85, .6)); aleta(P, [(.2, .8), (1.0, 2.1), (1.4, 2.0), (1.6, .6)], .16); aleta(P, [(4, 0), (5, 1.4), (5.2, 1.3), (4.75, 0), (5.2, -1), (4.95, -1.1)], .16); aleta(P, [(-1.3, -.6), (-.3, -2.1), (0, -2.1), (-.1, -.6)], .14, (0, -.8, 0), (.3, 0, 0)); [tubo(V(0x2f5a94), [(-2.3 + i * .25, -.98, .35), (-2.2 + i * .25, -1.02, 0), (-2.3 + i * .25, -.95, -.35)], .04) for i in range(3)]; ojos((-3.7, -.82, .35), 1.7, .3); sonrisa((-3.8, -.86, -.12), 2.2, .55)
def g_algas():
    P = V(0x5a7ae0); bola(P, (0, 0, 0), 1, (1.9, .5, .62))
    for s in (-1, 1): placa(P, [(-1.6, 0), (-1.0, s * .55), (.2, s * 1.0), (2.2, s * 2.3), (3.6, s * 2.75), (2.9, s * 1.9), (2.0, s * .9), (1.6, 0)], .26, bisel=.1); placa(P, [(-1.6, s * .18), (-2.3, s * .3), (-2.35, s * .55), (-1.4, s * .55)], .2, bisel=.08); ojos((-1.5, -.42, s * .42), 1.1, .001)
    tubo(P, [(1.4, 0, 0), (3, 0, .15), (4.9, 0, -.1)], .16, [1.4, .7, .2]); [bola(V(0xc9dcff), (x, -.2 - .3 * (abs(z) < .5), z), .14, (1, .4, 1)) for x, z in ((.2, .3), (.9, -.2), (1.2, 1.1), (1.1, -1.15), (1.9, 1.5), (1.9, -1.6), (.3, -.7), (.4, .75), (2.6, 2.1), (2.6, -2.15))]; sonrisa((-1.75, -.5, .12), 1.6, .4)
def g_naufragio():
    P = V(0x3f6ac8); o = bola(P, (-1.4, 0, 0), 1, (3.6, 1.5, 1.75), seg=80); bola(V(0xeaf2ff), (-1.9, -.12, -.45), 1, (3.1, 1.45, 1.4), seg=80); tubo(P, [(1, 0, 0), (2.8, 0, -.1), (4.2, 0, .5)], .95, [1.2, .7, .3]); aleta(P, [(4, .5), (4.4, 1.5), (5.2, 1.6), (4.7, .5), (5.2, -.3), (4.3, -.1)], .24); [tubo(V(0x9ab8e8), [(-4.6 + i * .1, -.9, -.5 - i * .2), (-3, -1.5 + i * .06, -.75 - i * .2), (-1, -1.45 + i * .08, -.7 - i * .2)], .035) for i in range(4)]; aleta(P, [(-1.4, -.9), (-.6, -2.3), (-.1, -2.3), (-.2, -.9)], .2, (0, -1.35, 0), (.35, 0, 0)); ojos((-3.6, -1.18, .25), 1.7, .3); sonrisa((-3.75, -1.24, -.18), 2.3, .5)
def g_ciudad():
    P = V(0x2fb09a); f = lambda t: (-4.4 + t * 9.3, 0, math.sin(t * 9.4 + 2.8) * .95 * (1 - t * .4)); tubo(P, [f(i / 24) for i in range(25)], .56, [1 - .8 * (i / 24) ** 2.4 for i in range(25)]); [perfil(V(0xffc42e), [(.2, 0), (.01, .5)], (x, 0, z + .48 * (1 - .8 * t ** 2.4)), seg=16) for t in [i / 15 for i in range(1, 15)] for x, _, z in [f(t)]]; x, _, z = f(0); bola(P, (x - .2, 0, z + .1), .78, (1.2, .85, .9)); [perfil(V(0xffc42e), [(.12, 0), (.01, .6)], (x - .1 + s * .3, 0, z + .65), (0, s * .4, 0), seg=16) for s in (-1, 1)]; ojos((x - .45, -.62, z + .25), 1.35, .4); sonrisa((x - .5, -.66, z - .1), 1.3, .5); [bola(V(0xeafff0), (a, -.3, b - .15), .32, (1.2, .5, .6)) for t in [i / 12 for i in range(1, 10)] for a, _, b in [f(t)]]
# ---------- Escenas grandes, en blanco: el juego les da color y bruma. Devuelven lo que brilla
def e_arrecife():
    M = mat(0xffffff, 'piedra', 0xb0acc4)
    for x, r, h in ((-6, 3.8, 4.6), (.8, 4.8, 3.4), (6.6, 3.4, 5.2)): deforma(bola(M, (x, 1, -.6), 1, (r, 2, h), seg=120), lambda p: p * (1 + noise.noise(p * 2.2 + Vector((x, 0, 0))) * .24 + noise.noise(p * 7) * .05))
    for x, z, s, k in ((-6, 3.6, 1.7, 1), (-3.5, 1.3, 1.2, 2), (1.2, 2.8, 1.9, 3), (5, 3.4, 1.4, 4), (7.6, 4.2, 1.7, 5)): rama3(B(), Vector((x, 0, z)), (0, 0), 1.0 * s, .2 * s, 3, k * 7); rama3(B(), Vector((x, 0, z)), (.8, 0), .8 * s, .18 * s, 2, k * 9)
    for x, z, r in ((-7.6, 2.4, .9), (-.6, 2.1, .8), (3, 2.2, 1), (6.4, 3.3, .8)): deforma(bola(B(), (x, -.8, z), r, (1.1, .8, .8), seg=90), lambda p: p * (1 - .07 * (1 - abs(math.sin(p.x * 10 + noise.noise(p * 3) * 6)))))
    return None
def e_algas():
    for i in range(8):
        x = -9 + i * 2.6; R = random.Random(i); H = 9 + R.random() * 3; f = lambda t: Vector((x + math.sin(t * 5 + i) * .55, i % 3 * .6, -1 + t * H)); tubo(G(0xd8d8e0), [tuple(f(k / 20)) for k in range(21)], .14, [1 - .6 * k / 20 for k in range(21)])
        for k in range(2, 26): p = f(k / 26); s = (-1) ** k; l = 1.5 * (1.2 - k / 40); o = placa(B(), [(0, 0), (l * .35, .24), (l * .75, .2), (l, 0), (l * .7, -.14), (l * .3, -.12)], .07, tuple(p), (R.uniform(-.4, .4), -.6 if s > 0 else PI + .6, R.uniform(-.3, .3)), .03); bola(B(), tuple(p), .16, seg=14)
def e_naufragio():
    g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g); M = mat(0xffffff, 'madera', 0xa8a4b8, .5); T = mat(0xffffff, 'tela'); L, E = [], []; n, m = 40, 12; v = []
    for j in range(m + 1):
        t = j / m
        for i in range(n + 1): u = i / n * 2 - 1; v.append((u * (6 + 2.2 * t), -(1 - abs(u) ** 4) * 2.2 * (.3 + .7 * t ** .5), -1.4 + t * (4.2 + (1.5 * u * u if u > 0 else 1.0 * u * u)) - .12 * (j % 2)))
    L.append(malla(M, v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n) if not (12 < i < 17 and 2 < j < 8)], grosor=.16)); L += [caja(M, (6.4, .3, 3.9), (3, 2.6, 2.2), bisel=.1), caja(M, (6.4, .3, 5.1), (3.4, 2.9, .25), bisel=.08), tubo(M, [(-7.5, 0, 3.4), (-10.6, 0, 5)], .16)]
    for x, h, w in ((-3.8, 8.6, 3), (.9, 10.6, 3.8), (5.6, 7.6, 2.2)):
        L += [cil(M, (x, .4, h / 2 + .5), .2, h - .5), cil(M, (x, .2, h * .82), .12, w * 1.9, rot=(0, PI / 2, 0)), cil(M, (x, .2, h * .42), .1, w * 1.6, rot=(0, PI / 2, 0))]; k = 64; R = lambda a, b: noise.noise(Vector((a * .5 + x, b * .5, 0)))
        L.append(malla(T, [(x + (i / k - .5) * w * 1.75, -.2 - math.sin(j / k * PI) * 1.1 * math.cos((i / k - .5) * 2.4), h * (.82 - .4 * j / k)) for j in range(k + 1) for i in range(k + 1)], [(j * (k + 1) + i, j * (k + 1) + i + 1, (j + 1) * (k + 1) + i + 1, (j + 1) * (k + 1) + i) for j in range(k) for i in range(k) if R(i / 4, j / 4) < .42 and j < k * (.86 + .3 * R(i / 3, 9))], grosor=.04))
    for x in (5.5, 6.4, 7.3): E.append(caja(mat(0xffffff, 'luz', brilla=2.5), (x, -1.05, 4), (.5, .1, .75), bisel=.1)); L.append(dona(M, (x, -1.05, 4), .45, .08, FR, (1, 1.3, 1)))
    for x in (-5, -2.4, 3): E.append(bola(mat(0xffffff, 'luz', brilla=2.5), (x, -2.2, 1.3), .24)); L.append(dona(M, (x, -2.1, 1.3), .32, .08, FR))
    for o in L + E: o.parent = g
    g.rotation_euler = (0, .12, 0); return E
def e_medusas():
    for x, z, s in ((-5, 7.2, 1.7), (4.6, 5.4, 2.3), (-1, 2.6, 1.1), (1.2, 10.4, 1)):
        W = mat(0xffffff, 'goma', brilla=.3); perfil(W, [(.01, .95), (.4, .88), (.72, .6), (.86, .2), (.86, .0), (.74, -.06), (.6, .06), (.01, .2)], (x, 0, z), esc=s, seg=90, onda=lambda a, t: 1 + (.05 * math.cos(a * 10) if .5 < t < .9 else 0))
        for i in range(9): a = i / 9 * 6.28; c, y = math.cos(a) * .62, math.sin(a) * .5; tent(W, [(x + s * c, y, z), (x + s * (c * 1.2 + .2), y, z - s * .7), (x + s * (c * .7 - .2), y, z - s * 1.4), (x + s * (c + .1), y, z - s * (2 + i % 3 * .3))], .06 * s, .4)
        ojos((x, -.78 * s, z + .34 * s), s, .42)
def e_ciudad():
    M = mat(0xffffff, 'piedra', 0xb4b0c4); E = []; Z = mat(0xffffff, 'luz', brilla=2.2); caja(M, (0, 0, -1), (19, 5, 1.4)); caja(M, (0, -.4, -.2), (17, 4.4, .4)); perfil(M, [(1.9, 0), (1.8, 8), (2.1, 8.2), (1.95, 8.6), (1.4, 10), (.5, 11), (.1, 11.6), (.02, 12.3)], (0, 2.4, 0), onda=lambda a, t: 1 + .02 * math.cos(a * 16)); [E.append(caja(Z, (x, .55 + abs(x) * .25, z), (.34, .12, .8), bisel=.14)) for z in (4.4, 5.8, 7.2) for x in (-.85, 0, .85)]
    for s in (-1, 1):
        perfil(M, [(1.2, 0), (1.1, 5.6), (1.35, 5.8), (.9, 6.8), (.05, 7.8)], (s * 4, 2, 0)); [E.append(caja(Z, (s * 4, .95, z), (.32, .1, .6), bisel=.12)) for z in (3.9, 4.9)]; perfil(M, [(.9, 0), (.8, 3.6), (1.0, 3.8), (.05, 5.2)], (s * 7.6, 2.4, 0)); E.append(caja(Z, (s * 7.6, 1.65, 2.9), (.28, .1, .55), bisel=.12))
    for i in range(9):
        x = -7.2 + i * 1.8; h = 3.4 if i != 6 else 1.6; perfil(M, [(.34, 0), (.3, .1)] + [(.28 - .03 * k / 8, .1 + (h - .3) * k / 8) for k in range(9)] + [(.42, h)], (x, -1.6, 0), seg=60, onda=lambda a, t: 1 + .05 * math.cos(a * 10))
    caja(M, (-1.6, -1.4, 3.6), (13.4, 1.6, .5)); placa(M, [(-8.4, 3.85), (5.2, 3.85), (-1.6, 5.7)], 1.4, (0, -1.4, 0)); E.append(cil(Z, (-1.6, -2.15, 4.6), .42, .1, rot=FR)); return E
def e_fumarolas():
    P = mat(0xffffff, 'piedra', 0x9a96aa); E = []; Z = mat(0xffffff, 'luz', brilla=2.5)
    for k, (x, h, w) in enumerate(((-6.6, 8.4, 2.6), (-1.2, 6, 3.2), (4.6, 10, 3), (8.8, 5.2, 2))):
        o = perfil(P, [(w, -1.4), (w * .62, h * .25), (w * .36, h * .6), (w * .27, h), (w * .2, h * 1.01), (w * .15, h * .9)], (x, k % 2, 0), seg=100, sub=1); deforma(o, lambda p: Vector((p.x * (1 + noise.noise(p * .8) * .4 + noise.noise(p * 3) * .08), p.y * (1 + noise.noise(p * .8) * .3), p.z))); E.append(cil(Z, (x, k % 2, h * .98), w * .2, .15))
        for j, a in enumerate((-.7, .25, .95)): E.append(tubo(Z, [(x + math.sin(a) * w * r + math.sin(t * 9 + j) * .16, k % 2 - math.cos(a) * w * r * 1.35 - .1, h * t) for t, r in ((.98, .27), (.8, .3), (.55, .4), (.3, .56), (.1, .8))[:5 - j % 2]], .13, [1.2, 1, .8, .7, .4][:5 - j % 2]))
    return E
def e_fosa():
    M = B(.5); E = []; deforma(bola(M, (0, 1.5, 0), 1, (5, 2.6, 5.2), seg=100), lambda p: p * (1 + noise.noise(p * 2) * .07)); S = V(0xffffff)
    for P in (((-5, 1, -1.5), (-10, 0, 4), (-4, 0, 7.5), (-7.5, 0, 10.6)), ((5, 1, -1.5), (9.6, 0, 3.6), (4, 0, 7.6), (8.4, 0, 11)), ((-3, -.5, -1.5), (-5, -1.4, 2.6), (-7.5, -1.4, 1.5), (-9, -1.4, 5)), ((3, -.5, -1.5), (5.4, -1.4, 2), (7.6, -1.4, .8), (10.4, -1.4, 4.2))): tent(M, P, 1.1, .22, S, 14)
    for s in (-1, 1): E.append(bola(mat(0xffffff, 'luz', brilla=1.6), (s * 2.1, -1.0, 1.9), .95, (1, .35, .8))); bola(TINTA(), (s * 2.1, -1.4, 1.9), .7, (.24, .2, 1)); tubo(M, [(s * .9, -1.35, 2.5), (s * 2.1, -1.5, 3.0), (s * 3.3, -1.2, 3.0)], .34)
    return E
def roca_tile():
    n = 220; v = [((i / n - .5) * 10.24, 0, (j / n - .5) * 10.24) for j in range(n + 1) for i in range(n + 1)]
    def alt(x, z): p = Vector((x * .55, z * .55, 4)); d, _ = noise.voronoi(p + Vector((noise.noise(p * 2), noise.noise(p * 2 + Vector((9, 0, 0))), 0)) * .35); return min(d[1] - d[0], .28) * 2.6 + noise.noise(p * 3) * .22 + noise.noise(p * 9) * .06
    v = [(x, -alt(x, z), z) for x, _, z in v]; malla(mat(0xffffff, 'piedra', 0xc4c0d0, .8), v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)])
def hoja():
    placa(V(0x74cc3a, .4), [(0, 0), (.4, .34), (.95, .4), (1.45, .2), (1.72, 0), (1.35, -.14), (.7, -.2), (.25, -.12)], .12, bisel=.05); tubo(V(0xb4ec6a), [(.02, -.08, 0), (.8, -.1, .1), (1.5, -.08, .03)], .03); bola(V(0xa8e04a), (.02, 0, 0), .17)
def hace(n): return not solo or n in solo
if __name__ == '__main__':
    os.makedirs(sal, exist_ok=True)
    for n, (w, h, k, f) in PZ.items():
        if not hace(n) and not hace('piezas'): continue
        for v in range(k): cuadro_px(w + 20, h + 20, w / 2 + 10, h + 4, 2); f(v); saca(f'p_{n}{v}'); print('LISTO', n, v, flush=True)
    if hace('nave'): cuadro_px(200, 170, 104, 92, 2.4, 72, 0); c = nave(); saca('nave'); saca('nave_casco', c)
    if hace('cofre'): [(cuadro_px(169, 156, 84.5, 104, 1.85, 64), cofre(a), saca(f'cofre{a}')) for a in (0, 1)]
    if hace('pez'): [(cuadro_px(80, 60, 38, 30, 2, 48, 0), pez(v), saca(f'pez{v}')) for v in (0, 1)]
    if hace('barco'): cuadro_px(340, 220, 170, 160, 2); barco(); saca('barco')
    if hace('hoja'): cuadro_px(100, 40, 8, 24, 2); hoja(); saca('hoja')
    for n, f in dict(arrecife=g_arrecife, algas=g_algas, naufragio=g_naufragio, ciudad=g_ciudad).items():
        if hace('g_' + n) or hace('grandes'): cuadro_px(540, 300, 270, 150, 1.4, 48, 3); f(); saca('g_' + n); print('LISTO g', n, flush=True)
    for n, f in dict(arrecife=e_arrecife, algas=e_algas, naufragio=e_naufragio, medusas=e_medusas, ciudad=e_ciudad, fumarolas=e_fumarolas, fosa=e_fosa).items():
        if hace('e_' + n) or hace('escenas'):
            cuadro_px(1240, 760, 620, 680, 1, 48, 3); E = f(); saca('e_' + n); print('LISTO e', n, flush=True)
            if E: saca('e_' + n + '_luz', E)
    if hace('roca_tile'):
        s = empieza(int(512 * q / 100), int(512 * q / 100), 48 if fino else 16, False, 'Standard'); cielo(0xffffff, 0xffffff, .35); luz('SUN', (-3, -4, 5), (0, 0, 0), 2.6, 0xffffff, .3); c = camara((0, -30, 0), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = 10; roca_tile(); guarda('/tmp/_p.png'); Image.open('/tmp/_p.png').convert('L').save(f'{sal}/roca.webp', 'WEBP', quality=80, method=6)
