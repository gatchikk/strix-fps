"""Etapa 2: junta os dois soldados em modelos/soldados.bin e grava as texturas com a cor do time.

Uso: python3 tools/meshy_etapa2.py pasta_da_etapa1 modelos
Precisa de `pip install numpy pillow`.

Formato do .bin: uint32 com o tamanho do cabeçalho, cabeçalho JSON (múltiplo de 4) e os vetores.
Cada malha tem, em ordem: pos int16x4 (metros*16000), normal int8x4, uv uint16x2, osso uint8x4,
peso uint8x4, índice uint16. A lista de ossos e articulações está em js/models.js.
"""
import json, os, sys, numpy as np
from PIL import Image

SRC, OUT = sys.argv[1:3]
BONES = ['pl', 'l1', 'k1', 'l2', 'k2', 'ra', 're', 'la', 'le']
os.makedirs(OUT, exist_ok=True)

def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def texture(who):
    c = np.load(f'{SRC}/{who}_cor.npy').astype('f4').clip(0, 1); p = np.load(f'{SRC}/{who}_pos.npy').astype('f4'); ao = np.load(f'{SRC}/{who}_ao.npy').astype('f4')[..., :1]
    r, g, b = c[..., 0], c[..., 1], c[..., 2]; mx, mn = c.max(-1), c.min(-1); sat = (mx - mn) / (mx + 1e-4); lum = (c @ np.array([.3, .59, .11], 'f4'))[..., None]
    navy = ((b - np.maximum(r, g)) > .015)[..., None]
    olive = ((np.minimum(r, g) >= b - .01) & (sat < .5) & (mx < .62))[..., None]
    if who == 'azul':   # as costas vieram camufladas de verde: viram azul; os bolsos da frente ficam verdes
        bag = ((p[..., 1] < -.02) & (np.abs(p[..., 0]) < .33) & (p[..., 2] > .72) & (p[..., 2] < 1.32))[..., None]
        boot = (p[..., 2] < .2)[..., None]
        glove = ((np.abs(p[..., 0]) > .31) & (p[..., 2] < .86) & (p[..., 2] > .45))[..., None]
        phone = ((np.abs(p[..., 0]) > .21) & (p[..., 2] > 1.36) & (p[..., 2] < 1.75))[..., None]
        c = np.where(olive & ~bag & ~boot & ~glove & ~phone, lum * np.array([.66, .98, 1.75]) * 1.0, c)
        c = np.where(olive & boot, lum * .6, c)
        c = np.where(navy, lum * np.array([.66, 1.0, 1.8]) * 1.5, c)
    else:               # os detalhes azul-marinho viram vermelho, para não confundir os times
        radio = ((p[..., 0] > .1) & (p[..., 1] < -.02) & (p[..., 2] > 1.05))[..., None]
        helm = (p[..., 2] > 1.36)[..., None]
        c = np.where(navy & (helm | radio), lum * np.array([1.05, 1.02, .85]), c)
        c = np.where(navy & ~helm & ~radio, lum * np.array([2.1, .62, .52]) * 1.35, c)
    c = c * (.62 + .38 * ss(0, .8, ao))
    Image.fromarray((c.clip(0, 1) * 255).astype('u1')).save(f'{OUT}/{who}.jpg', quality=84)

def edges(P):
    """arestas de borda (sem triângulo vizinho), pela posição dos vértices"""
    _, v = np.unique(np.round(P * 1e5).astype(int), axis=0, return_inverse=True); v = v.ravel(); cnt = {}
    for t in range(0, len(v), 3):
        for i, j in ((0, 1), (1, 2), (2, 0)):
            a, b = v[t + i], v[t + j]
            if (b, a) in cnt: del cnt[b, a]
            else: cnt[a, b] = (t + i, t + j)
    return cnt

def split_hands(P, N, U, W):
    """No modelo original a mão é colada no bolso da coxa: corta os triângulos que ligam as duas e fecha os buracos."""
    fore = W[:, 5:].sum(1); body = W[:, :5].sum(1)
    hand = (fore > body) & (P[:, 2] < .9)
    leg = (fore <= body) & (P[:, 2] < .9)
    W = W.copy(); W[hand, 0:5] = 0; W[leg, 5:] = 0; W[W.sum(1) < 1e-4, 0] = 1
    H, L = hand.reshape(-1, 3).any(1), leg.reshape(-1, 3).any(1); keep = np.repeat(~(H & L), 3)
    old = {(tuple(np.round(P[a], 4)), tuple(np.round(P[b], 4))) for a, b in edges(P).values()}
    P, N, U, W = P[keep], N[keep], U[keep], W[keep]
    e = [(a, b) for a, b in edges(P).values() if (tuple(np.round(P[a], 4)), tuple(np.round(P[b], 4))) not in old]
    key = lambda i: tuple(np.round(P[i], 4)); par = {}
    def find(x):
        while par.setdefault(x, x) != x: x = par[x]
        return x
    for a, b in e: par[find(key(a))] = find(key(b))
    rings = {}
    for a, b in e: rings.setdefault(find(key(a)), []).append((a, b))
    nP, nN, nU, nW = [P], [N], [U], [W]
    for r in rings.values():
        i = np.array([a for a, _ in r]); c, w = P[i].mean(0), W[i].mean(0)
        for a, b in r:
            t = np.stack([P[b], P[a], c]); n = np.cross(t[1] - t[0], t[2] - t[0]); n = n / (np.linalg.norm(n) + 1e-9)
            nP.append(t); nN.append(np.stack([n] * 3)); nU.append(np.stack([U[i[0]]] * 3)); nW.append(np.stack([W[b], W[a], w]))
    print('cortados', int((~keep).sum() // 3), 'buracos fechados', [len(r) for r in rings.values()])
    return dict(p=np.concatenate(nP).astype('f'), n=np.concatenate(nN), uv=np.concatenate(nU), w=np.concatenate(nW))

head, blob = {}, b''
for who in ('azul', 'verm'):
    texture(who)
    for lod in ('hi', 'lo'):
        d = np.load(f'{SRC}/{who}_{lod}.npz'); names = list(d['names']); w = d['w']
        W = np.stack([w[:, names.index(b)] + (w[:, names.index('head')] if b == 'pl' else 0) for b in BONES], 1)
        d = split_hands(d['p'], d['n'], d['uv'], W); W = d['w']
        k = np.argsort(-W, 1)[:, :4]; v = np.take_along_axis(W, k, 1); v /= v.sum(1, keepdims=True)
        q = np.round(v * 255).astype(int); q[:, 0] += 255 - q.sum(1)
        P, N = d['p'], d['n']; z = np.zeros(len(P))
        rec = np.zeros(len(P), dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('u', '<u2', 2), ('j', 'u1', 4), ('w', 'u1', 4)])
        rec['p'] = np.round(np.stack([P[:, 0], P[:, 2], -P[:, 1], z], 1) * 16000); rec['n'] = np.round(np.stack([N[:, 0], N[:, 2], -N[:, 1], z], 1) * 127)
        rec['u'] = np.round(d['uv'].clip(0, 1) * 65535); rec['j'] = k; rec['w'] = q
        un, ix = np.unique(rec, return_inverse=True); ix = ix.ravel().astype('<u2'); assert len(un) < 65536
        head[f'{who}_{lod}'] = dict(o=len(blob), v=len(un), i=len(ix))
        blob += b''.join(un[f].tobytes() for f in 'pnujw') + ix.tobytes(); blob += b'\0' * (-len(blob) % 4)
        print(who, lod, len(un), 'vértices', len(ix) // 3, 'triângulos')
h = json.dumps(head).encode(); h += b' ' * (-len(h) % 4)
open(f'{OUT}/soldados.bin', 'wb').write(np.uint32(len(h)).tobytes() + h + blob)
