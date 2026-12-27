"""Escenario de la noche de juegos: podio de tres lugares, copa y telón. Los personajes los pone dev/noche-arte.mjs encima.
Uso: python3 tools/render/noche.py [calidad 1-100] [salida]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from objetos import *
q, sal = args(100, '/tmp/noche.png'); s = empieza(int(1800 * q / 100), int(1000 * q / 100), 110 if q > 60 else 32)
cielo(0x160a52, 0x4a1fa8, .7); luz('AREA', (-7, -11, 9), (0, 0, 2), 1500, 0xffe2b0, 4); luz('AREA', (8, -9, 5), (0, 0, 2), 500, 0x8ab8ff, 5); luz('AREA', (0, 4, 9), (0, 0, 2), 700, 0xb070ff, 6)
camara((0, -17, 3.5), (0, 0, 2.75), 38)
O = mat(0xffc23a, 'oro')
# Tarima de madera y podio
cil(mat(0xb06a34, 'madera', 0x6a3a1a), (0, 1, -.25), 9.5, .5, bisel=.1, seg=96); dona(O, (0, 1, -.06), 9.5, .1)
for i in range(44):
    a = -PI * (i + .5) / 44; bola(mat([0xffe08a, 0xff8ac0, 0x8af0ff][i % 3], 'luz', brilla=8), (math.cos(a) * 9.55, 1 + math.sin(a) * 9.55, -.27), .1, seg=14)
for x, alto, c, n in [(0, 1.75, 0xffc91f, '1'), (-3.1, 1.15, 0x20b8c4, '2'), (3.1, .75, 0xff5a86, '3')]:
    cil(mat(c, 'vinil'), (x, 0, alto / 2), 1.5, alto, bisel=.12, seg=72); cil(mat(0xfff3d6, 'vinil'), (x, 0, alto + .02), 1.36, .1, bisel=.04, seg=72); dona(O, (x, 0, alto - .03), 1.47, .06); dona(O, (x, 0, .08), 1.52, .07)
    letra(n, mat(0xfff3d6, 'vinil'), (x, -1.53, alto * .5), .95 if alto > 1 else .62, .08)
# Telón de terciopelo en ondas
def telon(x0, x1, y, z0, z1, c, ondas, abre=0):
    n, m = 140, 24; v = []; f = []
    for j in range(m + 1):
        t = j / m
        for i in range(n + 1): u = i / n; r = 1 - abre * math.sin(t * PI * .9) ** 1.5; v.append((x0 + (x1 - x0) * u * r, y + math.sin(u * ondas * 6.28) * .28, z0 + (z1 - z0) * t))
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]; malla(mat(c, 'tela'), v, f, sub=1)
telon(-16, 16, 7.5, -.5, 14, 0x3a1aa0, 15)
for s_ in (-1, 1): telon(s_ * 12.5, s_ * 5.6, 4.6, 0, 12, 0xd82848, 5, .34)
for i in range(9):
    x = (i - 4) * 2.7; bola(mat(0xd82848 if i % 2 else 0xffc91f, 'tela'), (x, 4, 8.2), 1.55, (1, .28, .92))
# Estrellas doradas colgadas y guirnalda
for x, y, z, r in [(-4.9, 3.6, 5.6, .5), (4.9, 3.6, 5.4, .55), (-2.7, 5.6, 6.3, .33), (2.6, 5.6, 6.4, .36), (-6.6, 3.6, 3.1, .3), (6.7, 3.6, 3, .32)]:
    estrella(O, r, r * .5, 5, r * .35, (x, y, z)); tubo(mat(0xffe2b0, 'vinil'), [(x, y, z + r), (x, y, z + 2), (x, y, z + 5)], .012)
# Juguetes de los juegos al pie: hongo, dado, bomba y bandera
def dado(x, y, e, giro, c):
    o = caja(mat(c, 'vinil'), (x, y, .62 * e), (1.2 * e,) * 3, (0, 0, giro), .16 * e); ca, sa = math.cos(giro), math.sin(giro)
    for u, w in [(-.3, -.3), (.3, .3), (0, 0), (-.3, .3), (.3, -.3)]: bola(mat(0xfff3d6, 'vinil'), (x + ca * u * e + sa * .6 * e, y + sa * u * e - ca * .6 * e, .62 * e + w * e), .1 * e, (1, .4, 1), (0, 0, giro), 20)
    for u, w in [(-.28, .28), (.28, -.28)]: bola(mat(0xfff3d6, 'vinil'), (x + ca * .6 * e - sa * u * e, y + sa * .6 * e + ca * u * e, .62 * e + w * e), .1 * e, (.4, 1, 1), (0, 0, giro), 20)
dado(-6.1, -1.6, 1.15, -.5, 0xf0452a); dado(-4.95, -2.9, .7, .4, 0x7a35e8)
bola(mat(0x2a2140, 'vinil'), (6, -1.7, .85), .88); cil(O, (6, -1.7, 1.72), .24, .24); tubo(mat(0xffe2b0, 'tela'), [(6, -1.7, 1.8), (6.15, -1.7, 2.1), (6.45, -1.75, 2.2)], .05); bola(mat(0xffb030, 'luz', brilla=14), (6.47, -1.75, 2.22), .13); ojos((6, -2.5, 1), 1); sonrisa((6, -2.53, .74), 1)
bola(mat(0xfff8ea, 'vinil'), (4.75, -3, .34), .34)
for i in range(70):
    random.seed(i); caja(mat([0xffc91f, 0xff5a86, 0x20b8c4, 0xa6d63a, 0xff8a1f, 0xfff3d6][i % 6], 'vinil'), (random.uniform(-7.5, 7.5), random.uniform(-3.5, 3), random.uniform(2.6, 7.4) if i % 5 else .03), (.17, .1, .02), [random.uniform(0, 3) for _ in range(3)] if i % 5 else (0, 0, i), .005)
guarda(sal)
# Copa aparte, sobre transparente, para ponerla en manos del campeón
s = empieza(int(420 * q / 100), int(420 * q / 100), 96 if q > 60 else 32, True); cielo(0x8a6aff, 0xffd9a0, 1); luz('AREA', (-4, -6, 5), (0, 0, 0), 520, 0xffe2b0, 3); luz('AREA', (5, -3, 1), (0, 0, 0), 160, 0x9ec8ff, 4); camara((0, -9, .5), (0, 0, -.05), 110); copa(); guarda(sal.replace('.png', '_copa.png'))
