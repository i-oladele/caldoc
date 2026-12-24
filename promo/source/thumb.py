"""The thumbnail: the glossy keypad with the last key about to drop in."""
import ctypes, sys, numpy as np, skia, film, render
from film import *
sub = int(sys.argv[1]); L = film.lib(); s = .77
R = rot3(25, 25, -9); cx, cy = 500, -14; T = np.array([cx, cy, 0.]); o = T / s
so = o + R @ np.array([-225, 118, 300.]); SR = R @ rot3(-16, -12, 10)
arr = lambda a: (ctypes.c_float * len(a))(*a)
sc = film.Scene(arr(o), arr(R.flatten()), arr(so), arr(SR.flatten()), 46, 0, 0)
x0, y0, w, h = 840, 0, 1080, 1080; acc = np.zeros((h * w * 3), np.float32); A = np.zeros((h, w), np.float32); buf = np.empty((h, w, 4), np.uint8); ink = np.array([*INK, 255], np.uint8)
for k in range(sub):
    L.trace(ctypes.byref(sc), buf.ctypes.data, w, h, x0, y0, (k * .7548776662) % 1, (k * .5698402910) % 1, CAM_D, s); buf[buf[..., 3] == 0] = ink; L.accum(buf.ctypes.data, acc.ctypes.data, w * h)
out = np.zeros((h, w, 3), np.uint8); L.finish(acc.ctypes.data, out.ctypes.data, w * h, sub, 5)
S = skia.Surface(W, H); cv = S.getCanvas(); cv.clear(skia.Color(*INK)); cv.drawImage(skia.Image.fromarray(np.ascontiguousarray(np.dstack([out, np.full((h, w), 255, np.uint8)])), skia.ColorType.kRGBA_8888_ColorType), x0, y0)
text(cv, 'CalDoc', 104, 540, 232, 'Bold', P(WHITE), 0)
text(cv, '150 clinical', 112, 662, 84, 'SemiBold', P(WHITE), 0); text(cv, 'calculators', 112, 762, 84, 'SemiBold', P(WHITE), 0)
S.makeImageSnapshot().save('thumbnail.png', skia.kPNG)
