"""make-near.py 和 make-town.py 共用：折線加密與化簡、雨水沖刷山坡。"""
import math
import numpy as np
from numba import njit

def dens(P, step=.004):
    o = []
    for a, b in zip(P, P[1:]):
        n = max(1, math.ceil(math.dist(a[:2], b[:2]) / step)); o += [[a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n] for k in range(n)]
    return np.array(o + [list(P[-1][:2])])
def simp(Q, e):
    """折線化簡"""
    if len(Q) < 3: return [0, len(Q) - 1]
    a, b = Q[0], Q[-1]; v = b - a; L = np.hypot(*v) or 1; d = np.abs(v[0] * (Q - a)[:, 1] - v[1] * (Q - a)[:, 0]) / L if np.hypot(*v) > 1e-6 else np.hypot(*(Q - a).T); m = int(d.argmax())
    return [0, len(Q) - 1] if d[m] < e else simp(Q[:m + 1], e)[:-1] + [m + i for i in simp(Q[m:], e)]

@njit(cache=True)
def order_flow(z, free):
    """每格流向最低的鄰格；回傳接收格與由低到高的次序"""
    ny, nx = z.shape; rec = np.arange(ny * nx); ds = np.ones(ny * nx)
    for j in range(1, ny - 1):
        for i in range(1, nx - 1):
            if not free[j, i]: continue
            best = 0.; k = j * nx + i
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    if a or b:
                        d = 1.41421 if a and b else 1.; s = (z[j, i] - z[j + a, i + b]) / d
                        if s > best: best = s; rec[k] = (j + a) * nx + i + b; ds[k] = d
    return rec, ds
@njit(cache=True)
def step(z, rec, ds, order, free, U, K, dx, tmax):
    n = z.size; A = np.ones(n); f = z.ravel(); fr = free.ravel(); u = U.ravel()
    for q in range(n - 1, -1, -1):
        k = order[q]
        if rec[k] != k: A[rec[k]] += A[k]
    for q in range(n):
        k = order[q]
        if not fr[k]: continue
        r = rec[k]; h = f[k] + u[k]
        if r != k:
            c = K * (A[k] * dx * dx) ** .45 / (dx * ds[k]); h = (h + c * f[r]) / (1 + c)
            h = min(h, f[r] + tmax * dx * ds[k])
        f[k] = h
    return A
