import numpy as np, film as F, skia
v = np.fromfile('small.rgb', np.uint8).reshape(-1, 270, 480, 3); a = np.fromfile('a.raw', '<i2') / 32768
print('frames', len(v), 'audio seconds', len(a) / 48000)
d = np.abs(np.diff(v.astype(np.int16), axis=0)).mean((1, 2, 3)); hf = np.convolve(np.abs(np.diff(a, prepend=0)), np.ones(96) / 96, 'same')
ev = {**{f'letter {c}': t for c, t in F.TYPED}, 'press': F.PRESS, 'DROP': F.DROP, 'F': 8.75, 'N': 9.25, 'D': 9.75, 'FIND lands': F.SLAM_I, **{f'pump {t}': t for t in F.PUMPS}, **{f'stamp {t}': t for t in F.STAMPS}, 'perch': F.PERCH, 'morph': F.MORPH, 'bubble': F.BUBBLE, 'tap': F.TAP, 'launch': F.LAUNCH, 'SNAP': F.SNAP, 'split': F.SPLIT, 'wink': F.WINK}
for k, bt in ev.items():
    t = F.b(bt); i = int(t * 48000); lo, hi = max(0, i - 1920), i + 1920; seg = hf[lo:hi]; pre = np.concatenate([[seg[0]], seg]); on = np.argmax(np.convolve(np.diff(pre), np.ones(48), 'same')) + lo; print(f'{k}: {1000 * (on / 48000 - t):+.0f} ms', end=' | ')
s = a[int(48000 * (F.b(7.5) + .1)):int(48000 * (F.b(8) - .01))]; print('\nsilence before the drop: peak', round(np.abs(s).max(), 4)); print('biggest picture jumps (frame: beat, change):', [(int(i) + 1, round((i + 1) / 60 / F.BEAT, 2), round(float(d[i]))) for i in np.argsort(-d)[:14]])
print('still frames in a row, longest:', max(len(x) for x in ''.join('1' if q < .02 else '0' for q in d).split('0')))
for n, r in enumerate((range(0, 450, 9), range(450, 900, 9))):
    r = list(r); S = np.zeros((10 * 138, 5 * 244 * 1, 3), np.uint8) + 120
    for k, i in enumerate(r): y, x = k // 5 * 138, k % 5 * 244; S[y:y + 135, x:x + 240] = v[i][::2, ::2]
    skia.Image.fromarray(np.ascontiguousarray(np.dstack([S, np.full(S.shape[:2], 255, np.uint8)])), skia.ColorType.kRGBA_8888_ColorType).save(f'all{n}.png', skia.kPNG)
