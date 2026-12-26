"""Arma los datos de Garabato a partir de Quick, Draw! (Google, CC BY 4.0): dibujos para los bots y la red que reconoce lo que dibuja la gente.
Uso: python3 tools/garabatos.py lista.json carpeta_temporal  (la lista son los nombres en inglés, en el orden de shared/palabras-dibujo.ts)"""
import sys, json, os, gzip, base64, urllib.request, urllib.parse, concurrent.futures as cf
import numpy as np
N = 14; O = 4
if len(sys.argv) > 2: cats = json.load(open(sys.argv[1])); tmp = sys.argv[2]
def baja(c):
    f = os.path.join(tmp, c.replace(' ', '_') + '.nd')
    if not os.path.exists(f):
        r = urllib.request.Request('https://storage.googleapis.com/quickdraw_dataset/full/simplified/' + urllib.parse.quote(c) + '.ndjson', headers={'Range': 'bytes=0-1100000'}); open(f, 'wb').write(urllib.request.urlopen(r, timeout=120).read())
    out = []
    for l in open(f, 'rb').read().split(b'\n')[:-1]:
        try: d = json.loads(l)
        except Exception: continue
        if d.get('recognized'): out.append(d['drawing'])
    return out
def rasgos(d):
    """Mismo cálculo que server/ojo.ts: tinta por orientación en una rejilla de 14x14, centrada y a escala."""
    xs = [x for s in d for x in s[0]]; ys = [y for s in d for y in s[1]]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); k = (N - 2) / max(x1 - x0, y1 - y0, 1e-6); ox = N / 2 - (x0 + x1) / 2 * k; oy = N / 2 - (y0 + y1) / 2 * k
    g = np.zeros((O, N + 1, N + 1), np.float32); P = []; W = []; H = []
    for s in d:
        X = np.asarray(s[0], np.float32) * k + ox; Y = np.asarray(s[1], np.float32) * k + oy; dx = np.diff(X); dy = np.diff(Y); L = np.hypot(dx, dy)
        for i in range(len(L)):
            n = max(1, int(np.ceil(L[i] / .35))); t = (np.arange(n) + .5) / n; P.append(np.stack([X[i] + dx[i] * t, Y[i] + dy[i] * t])); W.append(np.full(n, L[i] / n, np.float32)); a = (np.arctan2(dy[i], dx[i]) / np.pi * O) % O; H.append(np.full(n, a, np.float32))
    if not P: return np.zeros(O * N * N, np.float32)
    p = np.concatenate(P, 1) - .5; w = np.concatenate(W); a = np.concatenate(H); a0 = np.floor(a).astype(int); fa = a - a0; fx = np.floor(p[0]).astype(int); fy = np.floor(p[1]).astype(int); ux = p[0] - fx; uy = p[1] - fy
    for ia, wa in ((a0 % O, 1 - fa), ((a0 + 1) % O, fa)):
        for ddx, wx in ((0, 1 - ux), (1, ux)):
            for ddy, wy in ((0, 1 - uy), (1, uy)):
                x = fx + ddx; y = fy + ddy; m = (x >= 0) & (x < N) & (y >= 0) & (y < N); np.add.at(g, (ia[m], y[m], x[m]), (w * wa * wx * wy)[m])
    g = np.minimum(g[:, :N, :N], 1.5); return g.reshape(-1) / (np.linalg.norm(g) + 1e-6) * 10
def una(a):
    i, c = a; ds = baja(c); r = np.random.default_rng(i); F = []; sel = ds[:900]
    for d in sel:
        F.append(rasgos(d))
        if len(d) > 2: F.append(rasgos(d[:max(2, int(len(d) * r.uniform(.5, .9)))]))  # a medio dibujar
    # Muestras para los bots: detalladas, ni garabatos ni kilométricas
    b = []
    for d in ds[900:]:
        n = sum(len(s[0]) for s in d)
        if 18 <= n <= 110 and 2 <= len(d) <= 16: b.append(d)
    return i, np.asarray(F, np.float32), len(sel), b[:160]
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(16) as e: list(e.map(baja, cats))
    with cf.ProcessPoolExecutor(4) as e: R = sorted(e.map(una, enumerate(cats), chunksize=8), key=lambda r: r[0])
    np.savez(os.path.join(tmp, 'f.npz'), X=np.concatenate([r[1] for r in R]).astype(np.float16), y=np.concatenate([np.full(len(r[1]), r[0]) for r in R])); json.dump([r[3] for r in R], open(os.path.join(tmp, 'muestras.json'), 'w')); print('listo', [len(r[3]) for r in R][:10], min(len(r[3]) for r in R), min(r[2] for r in R))
