"""Escenario de Sabelotodo. Saca una base neutra que el juego tiñe con el color del tema y una capa de oro y focos que conserva su color.
Uso: python3 tools/render/foro.py [calidad] [carpeta]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from taller import *
from PIL import Image
q, sal = args(100, 'public/arte')
def escena(w, h, alto):
    s = empieza(w, h, 80 if q > 60 else 24, True); a = w / h; H = 10; W = H * a; oro = []; tela = lambda c: mat(c, 'tela'); O = mat(0xffc23a, 'oro'); G = lambda o: (oro.append(o), o)[1]
    cielo(0xffffff, 0xffffff, .16); luz('AREA', (-W * .3, -9, 9), (0, 0, 4), 900, 0xffe8c8, 3); luz('AREA', (W * .35, -9, 7), (0, 0, 4), 420, 0xe8e0ff, 3); luz('SPOT', (0, -5, 11), (0, 3, 4), 2600, 0xffffff, 1.2).data.spot_size = 1.5
    # Fondo con rayos en relieve
    n = 26; cx, cz, R = 0, 5.6, max(W, H) * 1.1
    for i in range(n): t0, t1 = i / n * 2 * math.pi, (i + 1) / n * 2 * math.pi; y = 4.2 if i % 2 else 4.4; malla(mat(0xf4f0ff if i % 2 else 0xb4aad4, 'vinil', rug=.7), [(cx, y, cz), (cx + math.cos(t0) * R, y, cz + math.sin(t0) * R), (cx + math.cos(t1) * R, y, cz + math.sin(t1) * R)], [(0, 1, 2)], grosor=.16)
    for r in (2.1, 3.3)[:1 if alto else 2]: G(dona(O, (cx, 4, cz), r * min(1, a * 1.2), .045, (math.pi / 2, 0, 0)))
    # Tarima de dos escalones con focos
    rx = W * .62
    for k, (z, e) in enumerate(((-.35, 1), (.15, .84))):
        o = cil(mat(0xd8d0ee if k else 0xb0a4d4, 'vinil', rug=.25), (0, 2, z), 1, .5, seg=128, bisel=.03); o.scale = (rx * e, 3.6 * e, 1); d = dona(O, (0, 2, z + .24), 1, .012); d.scale = (rx * e, 3.6 * e, 6); oro.append(d)
        N = int(22 * a) + 9
        for i in range(N): t = math.pi + (i + .5) / N * math.pi; G(bola(mat(0xffe6a0, 'luz', brilla=5), (math.cos(t) * rx * e * 1.004, 2 + math.sin(t) * 3.6 * e * 1.01, z), .1, seg=16))
    caja(mat(0x6a5e94, 'madera', 0x4a4070), (0, 0, -.75), (W * 2, 14, .4))
    # Telones con pliegues
    an = max(1.15, W * .15)
    for s in (-1, 1):
        for capa, (y, anc, c) in enumerate(((.5, an * 1.25, 0xc4b8e4), (-.4, an, 0xffffff))):
            m, k = 90, 40; v = []
            for j in range(k + 1):
                z = j / k * 11.4 - .6; t = z / 10; cint = 1 - .5 * math.exp(-((t - .3) / .17) ** 2) * (1 if capa else .7)
                for i in range(m + 1): u = i / m; x = W / 2 + .4 - u * (anc + .4) * cint; v.append((s * x, y + math.sin(u * 7 * 2 * math.pi + math.sin(z * .7) * .3) * .2 * (.55 + cint * .45) + math.sin(z * 1.3 + u * 5) * .04, z))
            malla(tela(c), v, [(j * (m + 1) + i, j * (m + 1) + i + 1, (j + 1) * (m + 1) + i + 1, (j + 1) * (m + 1) + i) for j in range(k) for i in range(m)])
        x = W / 2 - an * .25; G(tubo(O, [(s * (W / 2 + .4), -.75, 3.5), (s * x, -.9, 2.9), (s * (W / 2 - an * .52), -.55, 3.25)], .1)); G(bola(O, (s * x, -1, 2.75), .17)); G(perfil(O, [(.06, 0), (.18, -.2), (.2, -.8), (.02, -.82)], (s * x, -1, 2.65), onda=lambda b, t: 1 + .1 * math.cos(b * 14)))
    # Bambalina en ondas
    N = max(4, round(W / 2)); l = W / N * 1.0
    for i in range(N + 1):
        x0 = -W / 2 + (i - .5) * l; m, k = 40, 16; v = []
        for j in range(k + 1):
            for u in range(m + 1): f = u / m; b = 1.05 + .75 * math.sin(f * math.pi); z = 10.4 - j / k * b * .92; v.append((x0 + f * l, -.9 - (i % 2) * .12 + math.sin((z * 6 + abs(f - .5) * 9)) * .06 * (j / k) - math.sin(f * math.pi) * .2, z))
        malla(tela(0xffffff if i % 2 else 0xd4caf0), v, [(j * (m + 1) + u, j * (m + 1) + u + 1, (j + 1) * (m + 1) + u + 1, (j + 1) * (m + 1) + u) for j in range(k) for u in range(m)]); G(tubo(O, [(x0 + t / 10 * l, -1.02 - (i % 2) * .12 - math.sin(t / 10 * math.pi) * .2, 10.4 - (1.05 + .75 * math.sin(t / 10 * math.pi)) * .92) for t in range(11)], .055))
        for t in range(1, 24): f = t / 24; tubo_z = 10.36 - (1.05 + .75 * math.sin(f * math.pi)) * .92; G(cil(O, (x0 + f * l, -1.0 - (i % 2) * .12 - math.sin(f * math.pi) * .2, tubo_z - .1), .022, .2, seg=8, bisel=0))
    d = 30; c = camara((0, -d, 9), (0, 0, 4.75), 50); c.data.sensor_fit = 'VERTICAL'; c.data.sensor_height = 36; c.data.lens = 36 * d / (H * 1.0) * .985; return oro
for nom, w, h in (('foro', 1920, 1080), ('foro_alto', 900, 1600)):
    if len(sys.argv) > 3 and nom not in sys.argv[3:]: continue
    oro = escena(int(w * q / 100), int(h * q / 100), h > w); guarda('/tmp/_f.png'); i = Image.open('/tmp/_f.png').convert('RGB'); i.save(f'{sal}/{nom}.webp', 'WEBP', quality=84, method=6)
    for o in bpy.data.objects:
        if o.type in ('MESH', 'CURVE') and o not in oro: o.is_holdout = True
    guarda('/tmp/_f.png'); Image.open('/tmp/_f.png').save(f'{sal}/{nom}_oro.webp', 'WEBP', quality=80, method=6); print('LISTO', nom, flush=True)
