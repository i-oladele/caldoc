"""render.py sheet OUT beat beat ...  |  render.py frames FIRST LAST OUT.rgb SUBFRAMES"""
import sys, math, os, time
import numpy as np, skia, film
from film import *
N = W * H
class Frame:
    def __init__(s): s.buf = np.zeros((H, W, 4), np.uint8); s.surf = skia.Surface(s.buf, colorType=skia.kRGBA_8888_ColorType); s.acc = np.zeros(N * 3, np.float32); s.out = np.zeros((H, W, 3), np.uint8)
    def render(s, i, sub, shutter=.62):
        L = film.lib(); s.acc[:] = 0; cv = s.surf.getCanvas()
        for k in range(sub):
            h1 = ((k + .5) * .7548776662 + i * .37) % 1; h2 = ((k + .5) * .5698402910 + i * .71) % 1       # sub-pixel jitter
            t = (i + .5 + ((k + .5) / sub - .5) * shutter) / FPS
            cv.resetMatrix(); cv.save(); cv.translate(h1 - .5 if 0 else 0, 0); film.draw(cv, min(max(t, 0), 15 - 1e-6), (h1, h2)); cv.restore()
            L.accum(s.buf.ctypes.data, s.acc.ctypes.data, N)
        L.finish(s.acc.ctypes.data, s.out.ctypes.data, N, sub, i + 7); return s.out
def png(a, path): skia.Image.fromarray(np.dstack([a, np.full(a.shape[:2], 255, np.uint8)]), skia.ColorType.kRGBA_8888_ColorType).save(path, skia.kPNG)
if __name__ == '__main__':
    f = Frame()
    if sys.argv[1] == 'sheet':
        beats = [float(x) for x in sys.argv[3:]]; c = 4; r = math.ceil(len(beats) / c); tw, th = 480, 270; S = np.full((r * (th + 6), c * (tw + 6), 3), 120, np.uint8)
        for n, bt in enumerate(beats):
            a = f.render(min(899, int(bt * BEAT * FPS)), 8); im = a.reshape(th, 4, tw, 4, 3).mean((1, 3)).astype(np.uint8); y, x = n // c * (th + 6), n % c * (tw + 6); S[y:y + th, x:x + tw] = im
        png(S, sys.argv[2])
    elif sys.argv[1] == 'still': png(f.render(int(sys.argv[2]), int(sys.argv[4])), sys.argv[3])
    else:
        a, z, out, sub = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5])
        with open(out + '.part', 'wb') as fh:
            for i in range(a, z): fh.write(f.render(i, sub).tobytes())
        os.rename(out + '.part', out)
