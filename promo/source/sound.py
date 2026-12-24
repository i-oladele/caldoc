"""The soundtrack, written in code. Every effect takes its time from film.py. Everything is in G major."""
import ctypes, wave
import numpy as np
import film as F
SR, N = 48000, 720000
L = F.lib(); fl = ctypes.c_float; L.svf.argtypes = [ctypes.c_void_p, ctypes.c_void_p, fl, ctypes.c_int, ctypes.c_void_p, ctypes.c_int, fl]
rng = np.random.default_rng(128)
b = F.b
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
G1, C2, D2, E2, G2 = 31, 36, 38, 40, 43
def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, fc, q=.7, mode=0):
    x = np.ascontiguousarray(x, np.float32); fc = np.ascontiguousarray(np.broadcast_to(np.asarray(fc, np.float32), x.shape)); o = np.empty_like(x); L.svf(x.ctypes.data, fc.ctypes.data, q, mode, o.ctypes.data, len(x), SR); return o
def osc(f, d, kind='sin', ph=0.):
    t = tt(d); p = ph + np.cumsum(np.broadcast_to(f, t.shape)) / SR
    if kind == 'sin': return np.sin(2 * np.pi * p)
    if kind == 'saw': return 2 * (p % 1) - 1
    if kind == 'tri': return 4 * np.abs(p % 1 - .5) - 1
    return np.where(p % 1 < .5, 1., -1.)
env = lambda d, a, k: np.minimum(tt(d) / a, 1) * np.exp(-tt(d) * k)
noise = lambda d: rng.standard_normal(int(d * SR)) * .4
class Bus:
    def __init__(s): s.x = np.zeros((2, N + SR * 4))
    def add(s, x, t, g=1., pan=0.):
        i = round(t * SR)
        if i < 0: x = x[..., -i:]; i = 0
        x = x[..., :s.x.shape[1] - i]; a = (pan + 1) * np.pi / 4
        if x.ndim == 1: s.x[0, i:i + len(x)] += g * x * np.cos(a) * 1.414; s.x[1, i:i + len(x)] += g * x * np.sin(a) * 1.414
        else: s.x[:, i:i + x.shape[1]] += g * x
drums, music, fx, wet = Bus(), Bus(), Bus(), Bus()
def put(x, t, g=1., pan=0., w=0.):
    fx.add(x, t, g, pan)
    if w: wet.add(x, t, g * w, pan)

# ---------------------------------------------------------------- instruments
def kick(): t = tt(.42); return np.tanh(1.7 * np.sin(2 * np.pi * (47 * t + 5.6 * (1 - np.exp(-t * 34)))) * np.exp(-t * 8)) + .35 * filt(noise(.42), 3500, .7, 2) * np.exp(-t * 320)
def clap():
    t = tt(.3); e = sum(np.where(t >= d, np.exp(-(t - d).clip(0) * k), 0) for d, k in ((0, 190), (.011, 190), (.022, 19))); return filt(noise(.3), 1750, 1.1, 1) * e * 1.5
def hat(d=.05): return filt(noise(d * 4), 8500, .8, 2) * np.exp(-tt(d * 4) / d * 1.6)
def sub(f0, f1, d, k): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 11)) / SR) * np.exp(-t * k) * np.minimum(t / .002, 1)
def click(f=2600, g=1.): d = .05; return g * (filt(noise(d), f, 2.4, 1) * np.exp(-tt(d) * 170) * 2.2 + osc(f * .22, d) * np.exp(-tt(d) * 130) * .5)
def mallet(m, d=.7): f = hz(m); return (osc(f, d) * env(d, .001, 8) + .42 * osc(f * 3.98, d) * env(d, .001, 24) + .16 * osc(f * 9.9, d) * env(d, .001, 60) + click(3200, .35).sum() * 0)
def bell(m, d=2.4): f = hz(m); return sum(a * osc(f * r, d) * env(d, .002, k) for r, a, k in ((1, 1, 2.2), (2.0, .5, 3.2), (3.01, .28, 5), (5.4, .13, 9)))
def beep(m, d=.10): x = filt(osc(hz(m), d, 'sq'), 3600, .8); return x * np.minimum(1, np.minimum(tt(d) / .002, (d - tt(d)) / .012)) * .42
def whoosh(rise, fall, lo, hi, q=1.3):          # peaks exactly `rise` seconds in
    d = rise + fall; t = tt(d); u = np.where(t < rise, (t / rise) ** 2.4, np.exp(-(t - rise) / fall * 4.5)); return filt(noise(d), lo + (hi - lo) * u, q, 1) * u * 1.7
def gliss(m0, m1, d, kind='tri', shape=2.): u = (tt(d) / d) ** shape; return osc(hz(m0 + (m1 - m0) * u), d, kind) * np.minimum(tt(d) / .01, 1) * np.minimum((d - tt(d)) / .02, 1)
def impact(g=1.): d = 1.6; t = tt(d); return g * (1.1 * sub(150, 38, d, 3.0) + filt(noise(d), 2600 * np.exp(-t * 7) + 180, .7) * np.exp(-t * 6) * 1.5 + filt(noise(d), 5000, .7, 2) * np.exp(-t * 26) * .5)
def stabs(chord, d, cut, k=7., det=.09, a=.003):
    t = tt(d); out = np.zeros((2, len(t)))
    for m in chord:
        for j, (dt, pn) in enumerate(((-det, -.8), (-det * .4, .5), (0, 0), (det * .45, -.5), (det, .8))): x = osc(hz(m + dt), d, 'saw', rng.random()); out[0] += x * (1 - pn) * .5; out[1] += x * (1 + pn) * .5
    e = np.minimum(t / a, 1) * np.exp(-t * k) * np.minimum((d - t) / .02, 1); fc = np.asarray(cut) if np.ndim(cut) else 280 + cut * np.exp(-t * k * .9)
    return np.stack([filt(o, fc, 1.0) for o in out]) * e / len(chord) * .6

# ---------------------------------------------------------------- bars 1-2: tension
PENT = [55, 57, 59, 62, 64, 67, 71]
for (ch, bt), m in zip(F.TYPED, PENT): put(click(2300 + 90 * m % 700, 1.1), b(bt), .95, -.15, .1); put(mallet(m + 12), b(bt), .34, .1, .5); put(sub(120, 60, .12, 40), b(bt), .5)
for i, bt in enumerate(F.BLINKS): put(click(1500 + 260 * i, .9), b(bt), .8, .2, .15); put(mallet(74 + (0, 0, 5, 5, 9, 12)[i], .3), b(bt), .20, 0, .5)
d = b(7.42); t = tt(d); u = t / d
pad = stabs([40, 47, 52, 55, 59], d, 160 + 2300 * u ** 3, 0, .10, .5) * (.35 + .75 * u ** 2); pad *= np.minimum(1, (d - t) / .02); music.add(pad, 0, .75); wet.add(pad, 0, .25)
for i in range(15): drums.add(sub(82, 46, .16, 20), b(.5 * i), .30 + .025 * i)
r = b(3.42); u = tt(r) / r; put(filt(noise(r), 300 + 7000 * u ** 2.4, 2.2, 1) * u ** 2.2 * np.minimum(1, (r - tt(r)) / .02), b(4), .75, 0, .2); put(gliss(43, 67, r, 'saw', 1.6) * u ** 2 * .22, b(4), .6, 0, .3)
put(whoosh(b(.8), .2, 200, 1400), b(5) - b(.8), .5, -.2, .2); put(whoosh(b(.45), .06, 300, 2600), b(7.25) - b(.45), .7, .1)
put(click(900, 1.5), b(F.PRESS), 1.3); put(sub(95, 60, .09, 50), b(F.PRESS), 1.1)           # the press, then silence until the drop

# ---------------------------------------------------------------- bars 3-6: the drop
CH = [(E2, [55, 59, 64, 67, 71]), (C2, [55, 60, 64, 67, 72]), (G1, [55, 59, 62, 67, 74]), (D2, [54, 57, 62, 66, 74])]
for bar, (root, ch) in enumerate(CH):
    s = 8 + 4 * bar; end = 15 if bar < 3 else 13
    for k in range(4):
        if s + k < 23: drums.add(kick(), b(s + k), .95)
        if k % 2 and s + k < 23: drums.add(clap(), b(s + k), .62); wet.add(clap(), b(s + k), .12)
        for j, g in ((.25, .10), (.5, .30), (.75, .14)):
            if s + k + j < 22.9: drums.add(hat(.055 if j == .5 else .022), b(s + k + j), g, .25 * (-1) ** k)
    for k in range(16):                    # sixteenth-note bass, leaving the beat to the kick
        if k % 4 == 0 or s + k / 4 >= 22.9: continue
        m = root + (12 if k % 8 == 6 else 0); m = m + 12 if m < 33 else m; dd = b(.24); x = osc(hz(m), dd, 'saw') * .5 + osc(hz(m) * 1.004, dd, 'saw') * .4; x = filt(x, 140 + 1500 * np.exp(-tt(dd) * 26), 1.5) + .7 * osc(hz(m), dd)
        music.add(x * np.minimum(1, np.minimum(tt(dd) / .003, (dd - tt(dd)) / .01)), b(s + k / 4), .40)
    for k, g in ((0, 1), (.75, .75), (1.5, .85), (2.5, .8), (3.25, .7)):
        if s + k < 22.4: x = stabs(ch, .55, 4200 if k else 6500, 6.5); music.add(x, b(s + k), .85 * g); wet.add(x, b(s + k), .22 * g)
    for k in range(16):
        if s + k / 4 < 22.4: x = filt(osc(hz(ch[(k * 3) % 5] + 12), .2, 'sq'), 2600, 1) * env(.2, .002, 24); music.add(x, b(s + k / 4), .055, .6 * (-1) ** k); wet.add(x, b(s + k / 4), .05)
put(impact(1.), b(F.DROP), .95, 0, .3); put(whoosh(.02, .7, 300, 5200), b(F.DROP), .55, 0, .3)
prev = 8.1
for bt, m, pn in zip(F.HOPS, (71, 74, 76), (-.35, .4, -.2)):
    r = b(bt - prev) * .5; put(whoosh(r, r, 500, 3400), b(bt) - 2 * r, .62, pn, .1); put(mallet(m), b(bt), .75, pn, .4); put(sub(170, 62, .2, 17), b(bt), .75); put(click(2100), b(bt), .8, pn); prev = bt + .12
put(gliss(55, 79, b(.6), 'tri', .8) * .25, b(9.9), .6, 0, .3); put(whoosh(b(.5), .1, 300, 3000), b(F.SLAM_I) - b(.5), .75)
put(impact(.8), b(F.SLAM_I), .85, 0, .2); [put(mallet(m), b(F.SLAM_I), .38, p, .4) for m, p in ((64, -.4), (71, .4), (79, 0))]; put(click(1700), b(10.77), .7, 0, .2)
put(gliss(76, 40, b(.62), 'sin', 1.5) * .5, b(11.38), .75, .3, .2); put(whoosh(b(.55), .15, 250, 2600), b(F.FALL) - b(.55), .8, .3)
for i, bt in enumerate(F.PUMPS):           # water: a bubble's pitch bends up
    m = (60, 64, 67, 71, 76)[i]; d = .19; f = hz(m) * (.55 + .75 * (tt(d) / d) ** .7); put(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, .004, 11), b(bt), .80, .35, .25); put(filt(noise(.3), 500 + 900 * i / 4, 3, 1) * env(.3, .01, 12), b(bt), .8, -.1); put(click(1900 + 200 * i, .8), b(bt), .5, .5)
put(filt(noise(.8), 3800, .7, 1) * env(.8, .004, 7), b(F.PUMPS[-1]), .6, 0, .4)
for i in range(12): put(mallet((79, 83, 84, 86, 88, 91)[i % 6] + (12 if i > 7 else 0), .3), b(14) + .035 * i, .13, -.8 + 1.6 * i / 11, .5)
put(whoosh(b(.85), .15, 180, 1500, .8), b(F.FLOOD[1]) - b(.85), 1.1, 0, .2); put(gliss(43, 62, b(.8), 'sin') * .5, b(15.2), .6)
for i, bt in enumerate(F.STAMPS): m = (67, 69, 71, 74, 79)[i]; pn = -.6 + .3 * i; put(sub(190, 58, .22, 15), b(bt), .95); put(mallet(m), b(bt), .80, pn, .4); put(click(1500 + 150 * i), b(bt), .8, pn); put(gliss(m, m + 5, .1, 'sin') * .18, b(bt) + .06, .5, pn)
put(gliss(67, 91, b(.6), 'sin', .7) * .3, b(18.12), .55, .2, .4); put(mallet(83), b(F.PERCH), .6, 0, .5); put(click(2600), b(F.PERCH), .7)
for i in range(5): put(click(3300 - 250 * i, .7), b(19.6 + .05 * i), .45, -.6 + .3 * i)
put(gliss(50, 74, b(.5), 'saw', 2.6) * .3, b(F.MORPH) - b(.5), .55, 0, .25); put(whoosh(b(.45), .12, 400, 4200, 2), b(F.MORPH) - b(.45), .7); put(sub(210, 55, .3, 12), b(F.MORPH), 1.); [put(mallet(m), b(F.MORPH), .42, p, .4) for m, p in ((66, -.4), (69, .4), (74, 0))]
put(gliss(62, 81, .07, 'sin', 1) * .8, b(F.BUBBLE) - .035, .8, 0, .3); put(mallet(81), b(F.BUBBLE), .5, 0, .4)
put(click(2400, 1.3), b(F.TAP), 1.1); put(beep(86, .07), b(F.TAP), .5, 0, .3); put(gliss(50, 43, b(.65), 'tri', 1) * .22, b(21.3), .5)
put(whoosh(.05, .85, 400, 6500), b(F.LAUNCH) - .05, 1.1, .4, .35); put(sub(200, 45, .6, 6), b(F.LAUNCH), .95); put(click(2000, 1.4), b(F.LAUNCH), 1.1, .2); put(gliss(62, 98, .42, 'saw', .8) * .16 * np.exp(-tt(.42) * 5), b(F.LAUNCH), .7, .5, .4)

# ---------------------------------------------------------------- bar 7: slow motion
d = b(1.9); t = tt(d); x = stabs([54, 57, 62, 66], d, 3800 * np.exp(-t * 3.4) + 120, 1.6); warp = np.minimum((t * SR * np.maximum(0, 1 - t / d * .55)).astype(int), len(t) - 1); music.add(x[:, warp], b(22.2), .9); wet.add(x[:, warp], b(22.2), .25)      # the record slows down
put(sub(130, 33, 2., 1.7), b(F.SLOW), .95, 0, .2); put(whoosh(b(1.), .5, 150, 900, .8), b(23), .7, 0, .3)
d = b(4) - .06; t = tt(d); p = stabs([48, 55, 59, 62, 64, 67], d, 420 + 2400 * (t / d) ** 2, 0, .12, .5) * np.minimum(1, (d - t) / .05); music.add(p, b(24), .62); wet.add(p, b(24), .5); put(osc(hz(C2), d) * np.minimum(1, np.minimum(t / .2, (d - t) / .05)), b(24), .20)
for i in range(16): put(mallet((79, 83, 86, 88, 91, 95)[(i * 5) % 6], .5), b(24.2) + .036 * i, .10, .8 * np.sin(i * 2.1), .8)        # wires drawing
d = b(F.REVEAL[1] - F.REVEAL[0]) + .25; t = tt(d); put(filt(noise(d), 1800 + 7000 * np.minimum(1, t / b(.75)), 5, 1) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.5, b(F.REVEAL[0]), .9, 0, .6); put(bell(91, 2), b(F.REVEAL[0]) + b(.38), .12, .2, .9)
for i, m in enumerate((79, 83, 83, 74, 76)): put(beep(m, .075), b(F.DIGITS[0] + i * F.DIGITS[1]), .62, -.4 + .2 * i, .3)
mid = b((F.ROLL[0] + F.ROLL[1]) / 2); put(whoosh(b(.45), b(.45), 160, 1100, .9), mid - b(.45), 1., 0, .3)
put(beep(74, .10), b(26.75), .62, -.1, .35); put(beep(79, .22), b(27), .66, .1, .35)      # "hel-lo"
d = b(.78); u = tt(d) / d; put(filt(noise(d), 500 + 7000 * u ** 2, 1.4, 1) * u ** 2.6 * np.minimum(1, (d - tt(d)) / .003), b(27.2), .8, 0, .1)

# ---------------------------------------------------------------- bar 8: the logo
put(impact(1.1), b(F.SNAP), 1.05, 0, .4); put(click(1200, 1.8), b(F.SNAP), 1.2)
d = b(4); t = tt(d); G = [55, 59, 62, 67, 71, 74]; x = stabs(G, d, 700 + 6500 * np.exp(-t * 2.6), 1.35, .11); music.add(x, b(28), 1.35); wet.add(x, b(28), .55); music.add(osc(hz(G2), d) * np.exp(-t * 1.7) + .6 * osc(hz(G1), d) * np.exp(-t * 1.5), b(28), .38)
for m, p in ((79, -.3), (83, .3), (86, 0)): put(bell(m), b(28), .13, p, .7)
for k in (29, 30): drums.add(kick(), b(k), .8)
for k in (29, 31): drums.add(clap(), b(k), .4 if k == 29 else 0); wet.add(clap(), b(k), .10 if k == 29 else 0)
for k in range(5): drums.add(hat(.05), b(28.5 + .5 * k), .22, .2)
put(whoosh(b(.28), .16, 400, 3600), b(F.SPLIT) - b(.28), .75, -.3, .2); put(sub(170, 60, .2, 16), b(F.SPLIT), .8); put(mallet(67), b(F.SPLIT), .5, -.3, .4)
for i, m in enumerate((67, 71, 74, 79, 83, 86)): put(mallet(m, .4), b(F.SPLIT + .07 * i + .05), .22, -.2 + .12 * i, .5); put(click(2300 + 150 * i, .6), b(F.SPLIT + .07 * i + .05), .4, -.2 + .12 * i)
for bt, m in ((F.TAGLINE, 74), (F.URL, 79)): put(whoosh(b(.25), .1, 500, 3000), b(bt) - b(.25), .4, .2); put(mallet(m), b(bt), .6, 0, .5); put(click(2200), b(bt), .6)
put(click(1100, 1.5), b(F.WINK), 1.1); put(bell(91, 1.2), b(F.WINK), .24, 0, .8); put(mallet(79), b(F.WINK), .5, 0, .5)

# ---------------------------------------------------------------- mix
t = np.arange(N + SR * 4) / SR; beat = (t / b(1)) % 1; on = (t >= b(8)) & (t < b(23)); duck = np.where(on, 1 - .72 * np.exp(-beat * b(1) * 9) * np.minimum(1, beat * b(1) / .002), 1.)
ir_t = tt(1.9); ir = np.stack([filt(rng.standard_normal(len(ir_t)), 5200 * np.exp(-ir_t * 1.1) + 500, .7) for _ in 'LR']) * np.exp(-ir_t * 3.3) * np.minimum(ir_t / .012, 1); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
n = 2 ** 20; rev = np.fft.irfft(np.fft.rfft(wet.x, n) * np.fft.rfft(ir, n), n)[:, :wet.x.shape[1]]; rev = np.stack([filt(r, 220, .7, 2) for r in rev])
gate = np.ones_like(t); a, z = b(F.PRESS) + .085, b(F.DROP) - .001; gate[(t > a) & (t < z)] = 0; k = (t > a - .03) & (t <= a); gate[k] = (a - t[k]) / .03        # the split second of silence
mx = drums.x * .95 + (music.x * .80 + rev * .55) * duck + fx.x * .62
mx = (mx * gate)[:, :N]; mx = np.stack([filt(m, 26, .7, 2) for m in mx]).astype(float)
mx = np.tanh(mx * .70) ; peak = np.abs(mx).max(0); win = 240; pk = np.maximum.reduce([np.roll(peak, s) for s in range(-win, win, 12)]); g = np.minimum(1, .84 / np.maximum(pk, 1e-6)); g = np.convolve(np.pad(g, win, 'edge'), np.ones(win) / win, 'same')[win:-win]; mx *= g
fade = np.minimum(1, (N - 1 - np.arange(N)) / (.22 * SR)); mx *= fade ** 1.5; mx = np.clip(mx, -.87, .87)
if __name__ == '__main__':
    with wave.open('sound.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mx.T * 32767 + rng.random((N, 2)) - .5).astype('<i2').tobytes())
    rms = [20 * np.log10(np.sqrt((mx[:, int(b(4 * k) * SR):int(b(4 * k + 4) * SR)] ** 2).mean()) + 1e-9) for k in range(8)]; print('level per bar (dB):', np.round(rms, 1), 'peak', round(np.abs(mx).max(), 3), 'limiter lowest', round(g.min(), 2))
