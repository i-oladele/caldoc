"""CalDoc, 15 seconds. One key from the logo runs through every scene. Everything is timed in beats."""
import ctypes, math, os
import numpy as np, skia
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS, BPM = 1920, 1080, 60, 128
BEAT = 60 / BPM
b = lambda n: n * BEAT
BLUE, WHITE, INK = (0x3D, 0x50, 0xB5), (255, 255, 255), (0x17, 0x19, 0x1F)
PALE = tuple(round(x + (255 - x) * .34) for x in BLUE)   # the logo's 34% white keys
DEEP = (0x2D, 0x3A, 0x8D)

# ---------------------------------------------------------------- timeline (in beats; the soundtrack reads these)
TYPED = list(zip('malaria', (0, 1, 2, 2.5, 3, 3.5, 4)))
BLINKS = (5, 5.5, 6, 6.25, 6.5, 6.75)
PRESS, DROP = 7.5, 8
HOPS = (8.75, 9.25, 9.75)            # F, N, D
SLAM_I = 10.5
FALL = 12
PUMPS = (12, 12.5, 13, 13.5, 14)
FLOOD = (15, 16)
STAMPS = (16, 16.5, 17, 17.5, 18)
PERCH = 18.75
MORPH = 20
BUBBLE, TAP, LAUNCH = 20.5, 21, 22
SLOW = 24
REVEAL = (25, 25.75)
DIGITS = (25.15, .11)
ROLL = (25.8, 26.75)
SNAP = 28
SPLIT, TAGLINE, URL, WINK = 28.5, 29, 29.5, 31

# ---------------------------------------------------------------- motion
clamp = lambda x, a=0., b_=1.: a if x < a else b_ if x > b_ else x
mix = lambda a, c, t: a + (c - a) * t
sm = lambda t: (lambda t: t * t * t * (t * (6 * t - 15) + 10))(clamp(t))
def ramp(t, a, c): return clamp((t - a) / (c - a))
def back_in(u, s=1.6): return u * u * ((s + 1) * u - s)
def expo_out(u): return 1 if u >= 1 else 1 - 2 ** (-10 * clamp(u))
def fast_mid(u, p=3.2):                       # speed ramp: slow, very fast, slow
    u = clamp(u); return .5 * (2 * u) ** p if u < .5 else 1 - .5 * (2 - 2 * u) ** p
def ring(dt, f=3.4, damp=7.): return 0. if dt < 0 else math.exp(-damp * dt) * math.sin(2 * math.pi * f * dt)
def spring(dt, f=3.2, z=.42):                 # 0 -> 1 with overshoot
    if dt <= 0: return 0.
    w = 2 * math.pi * f; wd = w * math.sqrt(1 - z * z)
    return 1 - math.exp(-z * w * dt) * (math.cos(wd * dt) + z * w / wd * math.sin(wd * dt))
def land(t, tb, dur, a, c, over=.1, f=3.4, damp=7., ease=back_in):   # wind up, hit on the beat, overshoot
    u = (t - (tb - dur)) / dur
    if u <= 0: return a
    if u < 1: return a + (c - a) * ease(u)
    return c + (c - a) * over * ring(t - tb, f, damp)
def squash(t, tb, amt=.3, f=4.2, damp=9.): return amt * math.cos(2 * math.pi * f * (t - tb)) * math.exp(-damp * (t - tb)) if t >= tb else 0.

# ---------------------------------------------------------------- type
def _face(n): return skia.Typeface.MakeFromFile(f'{HERE}/fonts/{n}.ttf')
_faces, _glyphs = {}, {}
def font(w, size):
    if w not in _faces: _faces[w] = _face(w)
    f = skia.Font(_faces[w], size); f.setSubpixel(True); f.setHinting(skia.FontHinting.kNone); f.setEdging(skia.Font.Edging.kAntiAlias); return f
def glyphs(text, w):                          # [(path, x, advance)] at size 1000, cached
    k = (text, w)
    if k not in _glyphs:
        f = font(w, 1000); g = f.textToGlyphs(text); adv = f.getWidths(g); x = 0; out = []
        for gi, a in zip(g, adv): p = f.getPath(gi) or skia.Path(); out.append((skia.Simplify(p) or p, x, a)); x += a
        _glyphs[k] = (out, x)
    return _glyphs[k]
def width(text, w, size): return glyphs(text, w)[1] * size / 1000
P = lambda c, a=1.: skia.Paint(AntiAlias=True, Color=skia.Color(*c, round(255 * clamp(a))))
def stroke(c, w, a=1.): p = P(c, a); p.setStyle(skia.Paint.kStroke_Style); p.setStrokeWidth(w); p.setStrokeJoin(skia.Paint.kRound_Join); p.setStrokeCap(skia.Paint.kRound_Cap); return p
def text(cv, s, x, y, size, w, paint, anchor=.5, each=None):
    gs, tot = glyphs(s, w); k = size / 1000
    for i, (path, gx, adv) in enumerate(gs):
        cv.save(); cv.translate(x - anchor * tot * k + gx * k, y)
        if each:
            sc = each(i)
            if sc <= .002: cv.restore(); continue
            cv.translate(adv * k / 2, 0); cv.scale(sc, sc); cv.translate(-adv * k / 2, 0)
        cv.scale(k, k); cv.drawPath(path, paint); cv.restore()
def key(cv, x, y, w, h=None, c=WHITE, rot=0., r=None, paint=None, skew=0.):
    h = w if h is None else h
    if w <= .3 or h <= .3: return
    r = min(w, h) * 56 / 184 if r is None else r
    cv.save(); cv.translate(x, y); cv.rotate(rot)
    if skew: cv.skew(skew, 0)
    cv.drawRoundRect(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), r, r, paint or P(c)); cv.restore()

# ---------------------------------------------------------------- camera
CAM_D = 1800.
def rot3(yaw, pitch, roll):
    a, c, d = (math.radians(q) for q in (yaw, pitch, roll))
    Y = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    X = np.array([[1, 0, 0], [0, math.cos(c), -math.sin(c)], [0, math.sin(c), math.cos(c)]])
    Z = np.array([[math.cos(d), -math.sin(d), 0], [math.sin(d), math.cos(d), 0], [0, 0, 1]])
    return Y @ X @ Z
def plane(R, T=(0, 0, 0), s=1., z=0., c=(W / 2, H / 2), f=CAM_D):   # homography for the object plane at height z
    A = s * R[:, 0]; B = s * R[:, 1]; C = s * R[:, 2] * z + np.array(T, float)
    m = [[A[0] - c[0] * A[2] / f, B[0] - c[0] * B[2] / f, C[0] + c[0] * (1 - C[2] / f)],
         [A[1] - c[1] * A[2] / f, B[1] - c[1] * B[2] / f, C[1] + c[1] * (1 - C[2] / f)],
         [-A[2] / f, -B[2] / f, 1 - C[2] / f]]
    M = skia.Matrix(); M.setAll(*[float(x) for r in m for x in r]); return M
def project(p, R, T=(0, 0, 0), s=1., f=CAM_D):
    q = s * R @ np.array(p, float) + np.array(T, float); w = 1 - q[2] / f
    return W / 2 + q[0] / w, H / 2 + q[1] / w, 1 / w

# ================================================================ bars 1-2: the key is the cursor
A_SIZE = 100
def a_x(n): return width('malaria'[:n], 'Bold', A_SIZE)
def caret_x(t):
    x = 0.
    for i, (_, bt) in enumerate(TYPED): x += (a_x(i + 1) - a_x(i)) * spring(t - b(bt) + .05, 4.2, .5)
    return x + 9
def scene_a(cv, t):
    cv.clear(skia.Color(*WHITE))
    cx = caret_x(t)
    lag = sum((a_x(i + 1) - a_x(i)) * spring(t - b(bt) + .10, 1.5, .85) for i, (_, bt) in enumerate(TYPED))
    out = land(t, b(5), b(1), 0, 1, .05, 2.2, 6, sm)
    into = land(t, b(7.25), b(.5), 0, 1, .06, 3, 8)
    creep = ramp(t, b(5), b(7))
    zoom = mix(mix(6.4 - .5 * ramp(t, 0, b(4)), 1.40 + .10 * creep ** 2, out), 2.3, into)
    for _, bt in TYPED: zoom *= 1 + .035 * squash(t, b(bt), 1, 3, 9)
    for bt in BLINKS: zoom *= 1 + .012 * squash(t, b(bt), 1, 4, 10)
    camx = mix(mix(lag - 32, 588, out), cx, into); camy = mix(mix(-34, -34, out), -36, into)
    tilt = mix(-7 + 3 * ramp(t, 0, b(4)), 0, out)
    push = land(t, b(7.25), b(.45), 0, 1, 0)
    cv.save(); cv.translate(W / 2, H / 2); cv.rotate(tilt); cv.scale(zoom, zoom); cv.translate(-camx, -camy)
    # the search box
    grow = 1 + 2.4 * push
    cv.save(); cv.translate(cx, -36); cv.scale(grow, grow); cv.translate(-cx, 36)
    cv.drawRoundRect(skia.Rect.MakeXYWH(-52, -36 - 82, 1284, 164), 22, 22, stroke(BLUE, 4.5))
    cv.restore()
    # what is typed
    for i, (ch, bt) in enumerate(TYPED):
        dt = t - b(bt) + .045
        if dt <= 0: continue
        s = spring(dt, 4.6, .42); y = 0
        sx, sy = mix(1.5, 1, s), mix(.25, 1, s)
        gx = a_x(i) - push * (900 + 60 * (7 - i)); adv = a_x(i + 1) - a_x(i)
        cv.save(); cv.translate(gx + adv / 2, y); cv.scale(sx, sy); cv.translate(-adv / 2, 0); text(cv, ch, 0, 0, A_SIZE, 'Bold', P(INK), 0); cv.restore()
    # the cursor, which becomes the key
    q = land(t, b(7.25), b(.4), 0, 1, .16, 4, 9)
    w, h = mix(11, 118, q), mix(116, 118, q); kick = 0
    for _, bt in TYPED: kick += squash(t, b(bt) - .02, .28, 5, 11)
    for bt in BLINKS: kick += squash(t, b(bt), .34, 5, 10)
    w *= 1 + kick * (1 - q) * 1.6; h *= 1 - kick * .55 * (1 - q)
    press = land(t, b(PRESS), b(.2), 0, 1, .0)
    held = ramp(t, b(PRESS), b(DROP)); w *= 1 + .10 * press; h *= 1 - .24 * press
    shake = 1.1 * held ** 2 * math.sin(t * 190)
    key(cv, cx + shake, -36 + press * 14, w, h, BLUE, r=min(min(w, h) * .304, 60) if q > .02 else 3.2)
    cv.restore()
    return 118 * 2.3

# ================================================================ bar 3: FIND
NAMES = """ABI|BP Grade|Cardiac Output|CHA2DS2-VASc|CHADS2|ECG LVH|Framingham|Friedewald|HAS-BLED|HEART Score|LV Mass|MAP|QTc|Reynolds|TIMI|Blood Loss|Lactate|NEWS2|Shock Index|SOFA|BISAP|Blatchford|BMI|BSA|Blood Volume|Ideal Weight|Waist Ratio|Anaemia|Genotype|Hematocrit|Hydroxyurea|Iron Deficit|Mentzer|Neutrophils|Red Cells|Reticulocytes|Wells DVT|Acetylcysteine|APRI|Child-Pugh|FIB-4|GPR|Maddrey|MELD|SAAG|Artemether|Amodiaquine|Artesunate|Centor|Dakar|Piperaquine|Duke|Jones|Parasite Density|qSOFA|Quinine|Rabies|Severe Malaria|SIRS|TB Screen|Rehydration|Anion Gap|Calcium|Sodium|HbA1c|FINDRISC|Free Water|Osmolality|Transferrin|Winter's|CKD Stage|Creatinine|eGFR|FENa|AKI Stage|Kt/V|TRP|ABCD2|GCS|ICH Score|NIHSS|Siriraj|Amniotic Fluid|Biophysical|Bishop|Dare|Flamm|Gestation|OGTT|Hadlock|Johnson|miniPIERS|Aspirin|Robson|APGAR|Schwartz|Blantyre|BMI Centile|Young's Rule|Pneumonia|Downes|Tube Size|Exchange|Glucose Rate|Fluids|MUAC|Ballard|Child GCS|Transfusion|ReSoMal|Silverman|F-75 F-100|Thompson|Weight by Age|Dilution|Drop Rate|Infusion|Naranjo|Steroids|Dose|AUDIT-C|GAD-7|PHQ-9|AHI|Alveolar Gas|Oxygen|CRB-65|CURB-65|Cylinder|OI|Pack-Years|Peak Flow|PERC|P/F Ratio|STOP-Bang|Tidal Volume|Wells PE|Alvarado|IPSS|Kampala|Anaesthetic|Mannheim|Parkland|RCRI|Baux|SINBAD|Shock (OB)|Sodium Change|Albumin Gap""".split('|')
COLS, ROWS, PITCH = 15, 10, 216
HOME = (7, 5)
cell = lambda c, r: ((c - HOME[0]) * PITCH, (r - HOME[1]) * PITCH)
SPOTS = {'F': (4, 3), 'N': (10, 2), 'D': (6, 7)}
SLOT = {'F': -652, 'I': -217, 'N': 217, 'D': 652}
BIG = 404
CAMS = [  # beat, x, y, zoom, yaw, pitch, roll
    (8.0, 0, 0, 1.5, 0, 0, 0), (8.45, 30, -60, .56, 8, 46, -14), (8.8, *cell(4, 3), 1.32, -18, 36, 10), (9.3, *cell(10, 2), 1.4, 20, 32, -13),
    (9.8, *cell(6, 7), 1.44, -16, 38, 12), (10.45, 0, 0, 1, 0, 0, 0)]
def cam_b(t):
    for a, c in zip(CAMS, CAMS[1:]):
        if t < b(c[0]):
            u = fast_mid(ramp(t, b(a[0]), b(c[0])), 2.6 if a[0] > 8 else 1.8); return [mix(p, q, u) for p, q in zip(a[1:], c[1:])]
    d = t - b(SLAM_I); k = ring(d, 3.2, 8) if d > 0 else 0
    return [0, 0, 1 + .05 * k, 0, 6 * k, 1.5 * k]
def star_b(t):    # plane x, y, height, size, spin, squash
    x, y, z, size, spin, sq = 0, 0, 0, 184 * spring(t - b(8) - .02, 3, .4), 0, 0
    pts = [(8.05, 0, 0)] + [(bt, *cell(*SPOTS[ch])) for bt, ch in zip(HOPS, 'FND')]
    for i in range(1, 4):
        t0, t1 = b(pts[i - 1][0] + (.12 if i > 1 else .2)), b(pts[i][0])
        if t >= t0:
            u = ramp(t, t0, t1); e = fast_mid(u, 1.6); x, y = mix(pts[i - 1][1], pts[i][1], e), mix(pts[i - 1][2], pts[i][2], e)
            z = 330 * math.sin(math.pi * u) if u < 1 else 0; spin = (0 if u >= 1 else 180 * e * (1 if i % 2 else -1)); sq = squash(t, t1, .3)
    t0, t1 = b(9.9), b(SLAM_I)
    if t >= t0:
        u = ramp(t, t0, t1); x, y = mix(x, SLOT['I'], sm(u * 1.15)), mix(y, 0, sm(u * 1.15)); size = mix(184, BIG, sm(u * 1.3)); z = 620 * math.sin(math.pi * u ** 1.7) if u < 1 else 0
        spin = 0 if u >= 1 else -360 * sm(u); sq = squash(t, t1, .26, 3.6, 8)
    return x, y, z, size, spin, sq
def scene_b(cv, t):
    cv.clear(skia.Color(*BLUE))
    fall = back_in(ramp(t, b(11.35), b(12)), 1.2) * 1500
    cx, cy, zm, yaw, pitch, roll = cam_b(t)
    R = rot3(yaw, pitch, roll); off = R @ np.array([-cx * zm, -cy * zm, 0]); T = (off[0], off[1] - fall, off[2])
    M = lambda z: plane(R, T, zm, z)
    gone = ramp(t, b(9.85), b(10.35))
    word = {ch: land(t, b(10.25 + .06 * i), b(.42), 0, 1, .07, 3, 8, sm) for i, ch in enumerate('FND')}
    spots = {v: k for k, v in SPOTS.items()}; hop = dict(zip('FND', HOPS))
    def tile(x, y, s, c, h, top=None, spin=0):          # a key with a little depth
        cv.save(); cv.concat(M(0)); key(cv, x, y + 10, s, s, DEEP, spin); cv.restore()
        cv.save(); cv.concat(M(h)); key(cv, x, y, s, s, c, spin)
        if top: top(x, y, s)
        cv.restore()
    for r in range(ROWS):
        for c in range(COLS):
            ch = spots.get((c, r)); x, y = cell(c, r); d = math.hypot(x, y)
            if (c, r) == HOME or ch: continue
            s = 184 * spring(t - b(8) - .03 - d / 9500, 3, .45); g = clamp(gone * 2.2 - (d / 1700) * .9)
            s *= 1 - back_in(g, 2.2) if g > 0 else 1
            if s < 2: continue
            wave = 60 * ring(t - b(8) - d / 4200, 2.2, 5); nm = NAMES[(r * COLS + c) % len(NAMES)]
            for bt, sp in zip(HOPS, 'FND'):
                sx, sy = cell(*SPOTS[sp]); e = math.hypot(x - sx, y - sy); wave += 46 * math.exp(-e / 500) * ring(t - b(bt) - e / 3600, 3, 7)
            def label(x, y, s, nm=nm):
                parts = nm.split(' ') if len(nm) > 8 and ' ' in nm else [nm]; size = min(46, *(150 / max(width(p, 'Bold', 1), .1) for p in parts)) * s / 184
                for i, p in enumerate(parts): text(cv, p, x, y + size * (.36 + (i - (len(parts) - 1) / 2) * 1.08), size, 'Bold', P(WHITE))
            tile(x, y, s, PALE, 16 + wave, label)
    for i, ch in enumerate('FND'):
        (gx, gy), w = cell(*SPOTS[ch]), word[ch]; hit = t >= b(hop[ch] + .13); away = hit or t < b(hop[ch]) - .02; s0 = 184 * spring(t - b(8) - .1, 3, .45)
        bump = ring(t - b(SLAM_I) - abs(SLOT[ch] - SLOT['I']) / 9000, 3, 7) if t > b(SLAM_I) else 0
        x, y, s = mix(gx, SLOT[ch], w), mix(gy, 0, w), mix(s0, BIG, w)
        x += math.copysign(26, SLOT[ch] - SLOT['I']) * bump
        def letter(x, y, s, ch=ch, k=spring(t - b(hop[ch] + .13), 4, .45)): text(cv, ch, x, y + s * .27 * k, s * .76 * k, 'Black', P(BLUE)) if k > .01 else None
        if away: tile(x, y, s, WHITE if hit else PALE, 16 + 200 * math.sin(math.pi * clamp(w)) + 70 * bump, letter if hit else None, 5 * bump)
    if t < b(11.35):
        x, y, z, s, spin, sq = star_b(t)
        if s > 1:
            if z > 20: cv.save(); cv.concat(M(17)); key(cv, x, y, s * .9, s * .9, DEEP, spin); cv.restore()
            else: cv.save(); cv.concat(M(0)); key(cv, x, y + 10, s * (1 + sq), s * (1 - sq), DEEP, spin); cv.restore()
            cv.save(); cv.concat(M(18 + z)); key(cv, x, y, s * (1 + sq), s * (1 - sq), WHITE, spin)
            if t > b(10.05): text(cv, 'I', x, y + s * .27, s * .76 * spring(t - b(10.05), 3, .5), 'Black', P(BLUE))
            cv.restore()
    else: tile(SLOT['I'], 0, BIG, PALE, 16)
    s = spring(t - b(10.75), 3.4, .5)                    # true: the app lists 150
    if s > .01:
        cv.save(); cv.translate(W / 2, 868 - fall); cv.scale(s, s); text(cv, '150 calculators', 0, 0, 84, 'Bold', P(WHITE)); cv.restore()
    return fall

# ---------------------------------------------------------------- the key between FIND and DOSE
MARK_X, W_TOP, W_BASE = 1662, 344, 694
def level(t):      # how full the word is, 0-1, pumped up on the beat
    v = 0
    for bt, a in zip(PUMPS, (.26, .22, .22, .16, .14)): v += a * spring(t - b(bt), 2.6, .5)
    return v
def wavy(y, t, amp, x0=0, x1=W, bottom=H + 400):
    p = skia.Path(); p.moveTo(x0, bottom); x = x0
    while x <= x1: p.lineTo(x, y + amp * (math.sin(x * .0105 + t * 9) + .55 * math.sin(x * .021 - t * 13 + 1))); x += 16
    p.lineTo(x1, bottom); p.close(); return p
def mark(t):       # the key as the level marker: x, y, w, h, rot
    if t < b(12):
        u = ramp(t, b(11.35), b(12)); e = u ** 1.5
        y = mix(H / 2, W_BASE - 40, back_in(u, 2.2)); x = mix(W / 2 + SLOT['I'], MARK_X, sm(e)); s = mix(BIG + 6, 150, sm(u * 1.25)); st = 1 + .5 * math.sin(math.pi * u) * u
        return x, y, s / math.sqrt(st), s * st, 120 * math.sin(math.pi * u) * u
    lv = level(t); y = mix(W_BASE - 40, W_TOP + 20, lv); k = sum(squash(t, b(bt), .16, 4, 10) for bt in PUMPS)
    w = mix(150, 372, spring(t - b(12.1), 3, .5)); thump = 1 + .16 * ring(t - b(14.5), 3, 6)
    return MARK_X, y, w * (1 + k) * thump, 150 * (1 - k) * thump, 0
def scene_c(cv, t, up):          # up: 1500 while the word is still below the screen, 0 once it has arrived
    cv.save(); cv.translate(0, up); cv.clipPath(wavy(-330, t, 26, -50, W + 50, H + 600), doAntiAlias=True); cv.clear(skia.Color(*WHITE))
    size = 500; lv = level(t); full = squash(t, b(14), .10, 3, 6); dip = 30 * math.sin(math.pi * ramp(t, b(14.9), b(15.25)))
    gs, tot = glyphs('DOSE', 'Black'); k = size / 1000; x0 = 712 - tot * k / 2
    word = skia.Path()
    for i, (p, gx, adv) in enumerate(gs):
        j = sum(squash(t, b(bt) + .012 * i, .05, 4, 9) for bt in PUMPS) + full; m = skia.Matrix(); m.setAll(k * (1 - j * .4), 0, x0 + gx * k + adv * k * j * .2, 0, k * (1 + j), W_BASE, 0, 0, 1)
        q = skia.Path(p); q.transform(m); word.addPath(q)
    cv.save(); cv.clipPath(word, doAntiAlias=True)
    splash = sum(ring(t - b(bt), 1.1, 3.2) for bt in PUMPS); cv.drawPath(wavy(mix(W_BASE + 30, W_TOP - 40, lv) + dip, t, 9 + 26 * abs(splash)), P(BLUE)); cv.restore()
    cv.drawPath(word, stroke(BLUE, 9))
    # the scale beside the marker
    for i in range(11):
        y = mix(W_BASE, W_TOP, i / 10); on = spring(t - b(12) - .02 * i, 4, .5); L = (76 if i % 5 == 0 else 42) * on
        if L > 1: cv.drawLine(1416 - L / 2, y, 1416 + L / 2, y, stroke(BLUE if lv * 10 + .2 > i else PALE, 8))
    s = spring(t - b(12.5), 3.2, .48)
    if s > .01: cv.save(); cv.translate(712, 868); cv.scale(s, s); text(cv, 'Artesunate: 60 kg × 2.4 mg/kg', 0, 0, 74, 'Bold', P(INK)); cv.restore()
    for i in range(12):            # key-shaped drops thrown up when it fills
        a = -1.25 + 2.5 * i / 11; dt = t - b(14); v = 900 + 330 * math.sin(i * 7.3)
        if 0 < dt < 1.2:
            x = 712 + 540 * (i / 11 - .5) * 2 + math.sin(a) * v * .5 * dt; y = W_TOP - v * dt + 2100 * dt * dt; z = 46 * (1 - ramp(dt, .36, .62)) * (1 + .3 * math.sin(i * 3))
            key(cv, x, y, z, z, BLUE, 400 * dt * (1 if i % 2 else -1))
    cv.restore()
def number(cv, t, x, y, w, h, c):
    if t > b(12.15):
        n = round(144 * clamp(level(t) if t < b(14.25) else 1)); s = min(1, w / 372) * h / 150; cv.save(); cv.translate(x, y); cv.scale(w / 372, h / 150); text(cv, f'{n} mg', 0, 25, 74 * spring(t - b(12.15), 3, .5), 'Black', P(c)); cv.restore()

# ================================================================ bar 5: SCORE, bar 6: SHARE
S_BASE, S_SIZE = 716, 520
ITEMS = ('Confusion', 'Urea', 'Breathing', 'Pressure', 'Age 65+')
def word_x(wd):
    gs, tot = glyphs(wd, 'Black'); k = S_SIZE / 1000; return [W / 2 - tot * k / 2 + (gx + adv / 2) * k for _, gx, adv in gs]
def flood_y(t):
    u = ramp(t, b(FLOOD[0] + .2), b(FLOOD[1])); return mix(H + 90, -140, u * u * (3 - 2 * u))
def star_d(t):    # x, y, w, h, rot; the key on top of the letters
    xs = word_x('SCORE'); top = S_BASE - S_SIZE * .70 - 92; S0 = 184
    if t < b(16):
        mx, my, mw, mh, _ = mark(t); u = ramp(t, b(15.2), b(16)); fl = min(my, flood_y(t) + 30) if t > b(15.2) else my
        y = mix(fl, top, back_in(ramp(t, b(15.6), b(16)), 2.6)); return mix(mx, xs[0], fast_mid(u, 1.7)), y, mix(mw, S0, sm(u * 1.4)), mix(mh, S0, sm(u * 1.4)), -360 * fast_mid(u, 1.7)
    for i in range(5):
        t1 = b(STAMPS[i]); t2 = b(STAMPS[i + 1]) if i < 4 else b(PERCH)
        if t < t2:
            u = ramp(t, t1 + .05, t2); q = squash(t, t1, .34, 4.2, 10); st = .22 * math.sin(math.pi * u); dip = 70 * clamp(squash(t, t1, 1, 4.2, 9), 0, 1)
            if i < 4: return mix(xs[i], xs[i + 1], u), top + dip - 210 * 4 * u * (1 - u), S0 * (1 + q - st * .5), S0 * (1 - q + st), 90 * sm(u)
            return mix(xs[4], W / 2, sm(u)), mix(top + dip, 176, u) - 160 * 4 * u * (1 - u), mix(S0, 232, u) * (1 + q), mix(S0, 232, u) * (1 - q), 360 * sm(u)
    q = squash(t, b(PERCH), .16, 4, 9); return W / 2, 176, 232 * (1 + q), 232 * (1 - q), 0
_M = {}
def contours(ch):
    if ch not in _M:
        out = []; m = skia.PathMeasure(glyphs(ch, 'Black')[0][0][0], False, 1.0)
        while True:
            L = m.getLength(); n = 440
            if L > 0: out.append(np.array([[q.x(), q.y()] for q in (m.getPosTan(L * i / n)[0] for i in range(n))]))
            if not m.nextContour(): break
        _M[ch] = sorted(out, key=lambda p: -np.ptp(p[:, 0]) * np.ptp(p[:, 1]))
    return _M[ch]
def morph(a, c, u):
    path = skia.Path(); path.setFillType(skia.PathFillType.kEvenOdd)
    for p, q in zip(contours(a), contours(c)):
        area = lambda z: np.sum(z[:, 0] * np.roll(z[:, 1], -1) - np.roll(z[:, 0], -1) * z[:, 1]); q = q[::-1] if area(p) * area(q) < 0 else q
        pc, qc = p - p.mean(0), q - q.mean(0); best = min(range(0, 440, 5), key=lambda s: ((pc - np.roll(qc, -s, 0)) ** 2).sum()); z = mix(p, np.roll(q, -best, 0), u)
        path.moveTo(*map(float, z[0]))
        for x, y in z[1:]: path.lineTo(float(x), float(y))
        path.close()
    return path
def launch(t): return t - b(LAUNCH)
def scene_de(cv, t):
    cv.clear(skia.Color(*BLUE))
    A, B = 'SCORE', 'SHARE'; xa, xb = word_x(A), word_x(B); k = S_SIZE / 1000; mo = land(t, b(MORPH), b(.5), 0, 1, .10, 3.2, 8, back_in)
    crouch = sm(ramp(t, b(21.3), b(21.95))) if t < b(LAUNCH) else 0
    for i in range(5):
        x = mix(xa[i], xb[i], mo); rise = land(t, b(15.95), b(.55 - .05 * i), 700, 0, .04, 3, 8, sm); on = t >= b(STAMPS[i]); q = squash(t, b(STAMPS[i]), .42, 3.8, 8)
        sx, sy, rot, y, sk = 1 + q * .35, 1 - q, 0., S_BASE + rise, 0.
        pop = squash(t, b(MORPH), .12, 3.6, 8); sx *= 1 + pop; sy *= 1 - pop
        tp = squash(t, b(TAP) + .02 * abs(i - 2), .10, 4, 9); sy *= 1 - tp
        sx *= 1 + .10 * crouch; sy *= 1 - .30 * crouch; sk = .22 * crouch; x -= 34 * crouch * (1 + .2 * i)
        dt = launch(t) - .055 * (4 - i)
        if dt > 0:
            d = 700 * dt + 9000 * dt * dt; x += d * .80; y -= d * .62 + 60 * math.sin(dt * 9); st = min(1.1, dt * 6); rot = 24 * min(1, dt * 7); sx *= 1 + st; sy *= 1 / (1 + st * .7); sk = -.3
        elif t > b(LAUNCH): sk, sy, sx = .22, sy * .7, sx * 1.1
        if x > 4200: continue
        ch = A[i] if mo <= 0 else B[i]; adv = glyphs(ch, 'Black')[0][0][2]
        cv.save(); cv.translate(x, y); cv.rotate(-rot); cv.skew(-sk, 0); cv.scale(k * sx, k * sy)
        if 0 < mo and t < b(MORPH) + .8 and A[i] != B[i]:
            wA, wB = glyphs(A[i], 'Black')[0][0][2], glyphs(B[i], 'Black')[0][0][2]; cv.translate(-mix(wA, wB, mo) / 2, 0); cv.drawPath(morph(A[i], B[i], mo), P(WHITE))
        else: cv.translate(-adv / 2, 0); cv.drawPath(glyphs(ch, 'Black')[0][0][0], P(WHITE if on else PALE))
        cv.restore()
        s = spring(t - b(STAMPS[i]) - .02, 4, .5) * (1 - back_in(ramp(t, b(19.25 + .05 * i), b(19.6 + .05 * i)), 2.4))
        if s > .01: cv.save(); cv.translate(xa[i], 838); cv.scale(s, s); text(cv, ITEMS[i], 0, 0, 60, 'Bold', P(WHITE)); cv.restore()
BUB_Y = 190
def bubble(t):                  # x, y, w, h, rot, tail
    g = land(t, b(BUBBLE), b(.35), 0, 1, .10, 3.2, 8); q = squash(t, b(TAP), .14, 4, 9)
    x, y, w, h, rot = W / 2, mix(176, BUB_Y, g), mix(232, 1010, g) * (1 + q * .5), mix(232, 210, g) * (1 - q), 0
    c = sm(ramp(t, b(21.3), b(21.95))); x -= 90 * c; y += 60 * c; rot = 7 * c; w *= 1 - .06 * c
    d = launch(t)
    if d > 0: s = 700 * d + 9000 * d * d; x += s * .85; y -= s * .5; rot = mix(7, -28, min(1, d * 9)); w *= 1 + min(.5, d * 3); h *= 1 - min(.3, d * 2)
    return x, y, w, h, rot, g
def star_de(cv, t):
    if t < b(20.1):
        x, y, w, h, rot = star_d(t)
        inside = t < b(16) and y > flood_y(t) + 10
        if t < b(16):           # blue above the flood, white inside it
            mark_num = t < b(15.5)
            key(cv, x, y, w, h, BLUE, rot, r=min(w, h) * .304)
            if mark_num: number(cv, t, x, y, w, h, WHITE)
            cv.save(); cv.clipPath(wavy(flood_y(t), t, 34, -40, W + 40), doAntiAlias=True); key(cv, x, y, w, h, WHITE, rot, r=min(w, h) * .304)
            if mark_num: number(cv, t, x, y, w, h, BLUE)
            cv.restore(); return
        key(cv, x, y, w, h, WHITE, rot); n = sum(t >= b(s) for s in STAMPS)
        cv.save(); cv.translate(x, y); cv.rotate(rot); cv.scale(w / 184, h / 184); text(cv, str(n), 0, 46, 130, 'Black', P(BLUE)); cv.restore(); return
    x, y, w, h, rot, g = bubble(t)
    if x > 3600: return
    cv.save(); cv.translate(x, y); cv.rotate(rot)
    p = skia.Path(); L = 46 * clamp(g, 0, 1.2); p.moveTo(-w * .5 + 70, h * .5 - 12); p.lineTo(-w * .5 + 60, h * .5 + L); p.lineTo(-w * .5 + 160, h * .5 - 12); p.close()
    if g > .4: cv.drawPath(p, P(WHITE))
    r = mix(71, 70, clamp(g)); cv.drawRoundRect(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), r, r, P(WHITE))
    u = clamp(g); full, k = 'CURB-65: 5 points', 104
    cv.clipRect(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h)); cv.scale(w / mix(232, 1010, u), h / mix(232, 210, u))
    if u < .02: text(cv, '5', 0, 58, 164, 'Black', P(BLUE))
    else:                       # the 5 slides into its place in the sentence
        gs, tot = glyphs(full, 'Black'); kk = k / 1000
        for i, (path, gx, adv) in enumerate(gs):
            home = -tot * kk / 2 + (gx + adv / 2) * kk; hero = i == 9; s = mix(1.577, 1, u) if hero else spring(t - b(20.38) - .008 * abs(i - 9), 4.5, .55)
            if s > .01: cv.save(); cv.translate(mix(0, home, u) if hero else home, mix(58, 37, u)); cv.scale(kk * s, kk * s); cv.translate(-adv / 2, 0); cv.drawPath(path, P(BLUE)); cv.restore()
    cv.restore()

# ================================================================ bar 7: slow motion, wireframe to glass
OBJ = 600 / 1024
def pose(t):       # yaw, pitch, roll, scale, push
    if t < b(SLOW): return 0., 0., 0., OBJ, 0.
    u = sm(ramp(t, b(24), b(25.2))); out = land(t, b(SNAP), b(.7), 0, 1, 0, ease=lambda q: sm(q) ** 1.3); drift = ramp(t, b(24), b(28))
    roll = 180 * land(t, b(ROLL[1]), b(ROLL[1] - ROLL[0]), 0, 1, .035, 1.7, 4.5, lambda q: fast_mid(q, 1.9)); amt = u * (1 - out)
    yaw = (-34 + 62 * sm(drift * 1.12)) * amt; pitch = (30 - 9 * math.sin(drift * 3.4)) * amt
    hit = ring(t - b(SNAP), 3, 8) if t > b(SNAP) else 0
    return yaw, pitch, roll, OBJ * (1 + .09 * u * (1 - out)), -150 * hit
def star_pose(t):  # object-space offset (x, y, z) of the loose key and its own tilt
    back = land(t, b(24), b(1.05), 1, 0, .05, 1.2, 4, lambda q: 1 - (1 - q) ** 3); wind = sm(ramp(t, b(27.2), b(27.75))); hit = ramp(t, b(27.78), b(28)) ** 2.4
    z = mix(mix(300, 520, wind), 0, hit); fl = (1 - hit) * (1 - .6 * wind); s = t * 2.1
    return (26 * math.sin(s) * fl + 1500 * back, 20 * math.cos(s * 1.3) * fl - 1050 * back, z), (16 * math.sin(s * .9) * fl + 200 * back, -18 * math.cos(s * .8) * fl, 14 * math.sin(s * .7) * fl - 300 * back)
SEG = {'0': 'abcdef', '7': 'abc', '3': 'abcdg', '4': 'bcfg'}
def seven(cv, s, t):           # drawn, not a font: turned over, 0.7734 reads hELLO
    w, h, th = 104, 178, 25; pos = {'a': (0, -h / 2, 0), 'd': (0, h / 2, 0), 'g': (0, 0, 0), 'f': (-w / 2, -h / 4, 1), 'b': (w / 2, -h / 4, 1), 'e': (-w / 2, h / 4, 1), 'c': (w / 2, h / 4, 1)}
    n = 0
    for i, ch in enumerate(s):
        x = (i - 2) * 172; on = spring(t - b(DIGITS[0] + i * DIGITS[1]), 4, .5); off = 1 - ramp(t, b(27.66) + .012 * i, b(27.84) + .012 * i) ** 2
        for sg, (px, py, vert) in pos.items():
            L = (h / 2 if vert else w) - 9; c = WHITE if sg in SEG[ch] else None
            if not c or on * off <= .01: continue
            a, z = L * on * off, th * min(1, on) * off; key(cv, x + px, py, z if vert else a, a if vert else z, c, r=th / 2 * off)
        if i == 0 and on * off > .01: key(cv, x + 90, h / 2, 30 * on * off, None, WHITE, r=15 * on * off)
def rr(h, r): return skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-h, -h, 2 * h, 2 * h), r, r)
def wires(cv, t, R, T, s):
    pp = lambda p: project(p, R, T, s)[:2]
    lines = []; n = 40
    def loop(cx, cy, h, r, z):
        pts = []
        for qx, qy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for i in range(11): a = math.radians(a0 + 9 * i); pts.append((cx + qx * (h - r) + r * math.cos(a), cy + qy * (h - r) + r * math.sin(a), z))
        return pts + pts[:1]
    def grow(pts, u, width_, c):
        m = max(2, int(len(pts) * clamp(u)))
        if u <= 0: return
        path = skia.Path(); path.moveTo(*pp(pts[0]))
        for q in pts[1:m]: path.lineTo(*pp(q))
        cv.drawPath(path, stroke(c, width_))
    e = lambda a, d=.7: sm(ramp(t, b(a), b(a + d)))
    for z, a in ((-150, 24.35), (0, 23.9)): grow(loop(0, 0, 512, 230, z), e(a), 6, WHITE if z == 0 else PALE)
    for i, p in enumerate(loop(0, 0, 512, 230, 0)[:-1]):
        if i % 11 in (0, 5, 10): grow([p, (p[0], p[1], -150)], e(24.45, .3), 4, PALE)
    j = 0
    for gy in (-1, 0, 1):
        for gx in (-1, 0, 1):
            if (gx, gy) != (0, 0):
                a = 24.3 + .07 * j; j += 1
                for z in (0, 46): grow(loop(gx * 216, gy * 216, 92, 56, z), e(a + z * .003, .45), 4.5 if z else 3, WHITE)
_rt = None
class Scene(ctypes.Structure): _fields_ = [('o', ctypes.c_float * 3), ('r', ctypes.c_float * 9), ('so', ctypes.c_float * 3), ('sr', ctypes.c_float * 9), ('keyh', ctypes.c_float), ('flat', ctypes.c_float), ('press', ctypes.c_float)]
def lib():
    global _rt
    if _rt is None:
        _rt = ctypes.CDLL(f'{HERE}/rt.dylib'); _rt.init(); f = ctypes.c_float; _rt.trace.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_int, ctypes.c_int] + [f] * 6
        _rt.accum.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_int]; _rt.finish.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_uint32]
    return _rt
def raytraced(cv, t, jit, flat, R, T, s):
    o = np.array(T) / s; (ox, oy, oz), (ya, pi, ro) = star_pose(t); so = o + R @ np.array([ox, oy, oz]); SR = R @ rot3(ya, pi, ro)
    sc = Scene((ctypes.c_float * 3)(*o), (ctypes.c_float * 9)(*R.flatten()), (ctypes.c_float * 3)(*so), (ctypes.c_float * 9)(*SR.flatten()), 46, flat, 0)
    x0, y0, w, h = 500, 70, 920, 940; buf = np.empty((h, w, 4), np.uint8)
    lib().trace(ctypes.byref(sc), buf.ctypes.data, w, h, x0, y0, jit[0], jit[1], CAM_D, s)
    cv.drawImage(skia.Image.fromarray(buf, skia.ColorType.kRGBA_8888_ColorType), x0, y0)
def sweep(t):
    u = ramp(t, b(REVEAL[0]), b(REVEAL[1])); return mix(330, 1700, sm(u))
def flat_logo(cv, x, y, size, rot=0., press=0., hole=False):
    s = size / 1024; cv.save(); cv.translate(x, y); cv.rotate(rot); cv.scale(s, s); cv.drawRRect(rr(512, 230), P(BLUE))
    for gy in (-1, 0, 1):
        for gx in (-1, 0, 1):
            if hole and gx == gy == 0: continue
            q = 1 - press if gx == gy == 0 else 1; key(cv, gx * 216, gy * 216, 184 * q, 184 * q, PALE if gx and gy else WHITE)
    cv.restore()
def scene_f(cv, t, jit):
    cv.clear(skia.Color(*INK))
    yaw, pitch, roll, s, push = pose(t); R = rot3(yaw, pitch, roll); T = (0, 0, push)
    if t >= b(SNAP): white_out(cv, t)
    drain = ramp(t, b(24.05), b(24.8)) ** 1.6            # the flat blue runs out like the liquid did
    if drain < 1:
        cv.save(); cv.concat(plane(R, T, s)); cv.clipRRect(rr(512, 230), doAntiAlias=True); p = wavy(mix(-560, 560, drain), t, 16 * min(1, drain * 8), -540, 540, 700); cv.drawPath(p, P(BLUE)); cv.restore()
    x = sweep(t); cut = skia.Path(); cut.moveTo(-200, -200); cut.lineTo(x + 170, -200); cut.lineTo(x - 170, H + 200); cut.lineTo(-200, H + 200); cut.close()
    traced = t >= b(REVEAL[0])
    if t < b(REVEAL[1]) + .02:
        cv.save()
        if traced: cv.clipPath(cut, skia.ClipOp.kDifference, True)
        wires(cv, t, R, T, s); (ox, oy, oz), (ya, pi, ro) = star_pose(t); SR = R @ rot3(ya, pi, ro); q = s * R @ np.array([ox, oy, oz]) + np.array(T)
        cv.save(); cv.concat(plane(SR, q, s, 46)); key(cv, 0, 0, 184, None, WHITE); cv.restore(); cv.restore()
    if traced:
        cv.save()
        if t < b(REVEAL[1]): cv.clipPath(cut, doAntiAlias=True)
        raytraced(cv, t, jit, sm(ramp(t, b(28), b(28.4))), R, T, s); cv.restore()
        if t < b(REVEAL[1]): cv.drawLine(x + 170, -200, x - 170, H + 200, stroke(WHITE, 7))
    if b(25.2) < t < b(27.95):
        cv.save(); cv.concat(plane(R, T, s)); cv.translate(0, -640); seven(cv, '07734', t); cv.restore()
def white_out(cv, t): u = expo_out(ramp(t, b(28), b(28.42))); s = mix(560, 3000, u); key(cv, W / 2, H / 2, s, s, WHITE, r=s * .2246)

# ---------------------------------------------------------------- the pull-back: the blue world was the logo all along
def scale_out(t): return mix(1, 0, 0) if t < b(22.15) else ramp(t, b(22.15), b(24))
def world(cv, t):
    u = scale_out(t); e = 1 - (1 - clamp(u)) ** 3.2 if u > 0 else 0; e = e * sm(u * 3.2) if u < .3125 else e
    size0 = 2900.; s = math.exp(mix(0, math.log(600 / size0), e)); rot = -90 * sm(u * 1.05); cv.clear(skia.Color(*INK))
    cv.save(); cv.translate(W / 2, H / 2); cv.rotate(rot); cv.scale(s, s); cv.clipRRect(rr(size0 / 2, size0 * 230 / 1024), doAntiAlias=True)
    cv.translate(-W / 2, -H / 2); scene_de(cv, t); cv.restore()
    cv.save(); cv.translate(W / 2, H / 2); cv.scale(max(s, .55), max(s, .55)); cv.translate(-W / 2, -H / 2); star_de(cv, t); cv.restore()
    if t > b(22.95): (ox, oy, oz), (ya, pi, ro) = star_pose(t); cv.save(); cv.concat(plane(rot3(ya, pi, ro), np.array([ox, oy, oz]) * OBJ, OBJ, 46)); key(cv, 0, 0, 184, None, WHITE); cv.restore()

# ================================================================ bar 8: the logo
def scene_g(cv, t):
    cv.clear(skia.Color(*INK)); white_out(cv, t)
    wm = 'CalDoc'; ws = 250; L = 292; tw = width(wm, 'Bold', ws); tot = L + 58 + tw; lx = W / 2 - tot / 2 + L / 2
    m = land(t, b(SPLIT), b(.3), 0, 1, .06, 3, 8, back_in); size = mix(600, L, m); x = mix(W / 2, lx, m); y = mix(H / 2, 420, m)
    cv.save(); cv.clipRect(skia.Rect.MakeLTRB(x + 4, 0, W, H)); k = ws / 1000; gs, _ = glyphs(wm, 'Bold'); bx = W / 2 + tot / 2 - tw
    for i, (p, gx, adv) in enumerate(gs):
        a = land(t, b(SPLIT + .07 * i + .05), b(.26), 0, 1, .05, 3.4, 8, lambda q: 1 - (1 - q) ** 2.2)
        if a > 0: cv.save(); cv.translate(mix(x - 160, bx + gx * k, a), 420 + 88); cv.scale(k, k); cv.drawPath(p, P(INK)); cv.restore()
    cv.restore()
    wink = 0. if t < b(WINK) - .06 else .30 * math.sin(math.pi * ramp(t, b(WINK) - .06, b(WINK) + .10)) - .10 * ring(t - b(WINK) - .10, 4, 9)
    flat_logo(cv, x, y, size, 0, wink)
    a = lambda b0: land(t, b(b0), b(.3), 1, 0, .06, 3.4, 9, lambda q: 1 - (1 - q) ** 2)
    line = 'Clinical calculators, each with its formula and references'
    if t > b(TAGLINE - .3): cv.save(); cv.clipRect(skia.Rect.MakeLTRB(0, 628, W, 724)); text(cv, line, W / 2, 694 + 110 * a(TAGLINE), 58, 'SemiBold', P(INK)); cv.restore()
    if t > b(URL - .3): cv.save(); cv.clipRect(skia.Rect.MakeLTRB(0, 756, W, 870)); text(cv, 'caldoc.kunleoladele.com', W / 2, 824 + 120 * a(URL), 70, 'Bold', P(BLUE)); cv.restore()

# ================================================================ the whole film
def draw(cv, t, jit=(.5, .5)):
    cv.save()
    if t < b(DROP): scene_a(cv, t)
    elif t < b(12):
        flood = expo_out(ramp(t, b(8), b(8.45)))
        if flood < .999:
            cv.clear(skia.Color(*WHITE)); s = mix(271, 3300, flood); cv.save(); cv.translate(W / 2, H / 2)
            q = 1 - .24 * (1 - ramp(t, b(8), b(8.1))); cv.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-s * (2 - q) / 2, -s * q / 2, s * (2 - q), s * q), s * .304, s * .304), doAntiAlias=True); cv.translate(-W / 2, -H / 2); scene_b(cv, t); cv.restore()
        else:
            fall = scene_b(cv, t)
            if fall > 0 or t > b(11.35):
                scene_c(cv, t, 1500 - fall); x, y, w, h, rot = mark(t)
                edge = wavy(1500 - fall - 330, t, 26, -50, W + 50, H + 1200); key(cv, x, y, w, h, WHITE, rot)
                k = 1 - ramp(t, b(11.4), b(11.7))
                if k > .01: cv.save(); cv.translate(x, y); cv.rotate(rot); text(cv, 'I', 0, h * .27 * k, w * .76 * k, 'Black', P(BLUE)); cv.restore()
                cv.save(); cv.clipPath(edge, doAntiAlias=True); key(cv, x, y, w, h, BLUE, rot); cv.restore()
    elif t < b(16):
        cv.clear(skia.Color(*WHITE)); scene_c(cv, t, 0)
        if t > b(15.1):
            cv.save(); cv.clipPath(wavy(flood_y(t), t, 34, -40, W + 40), doAntiAlias=True); scene_de(cv, t); cv.restore(); star_de(cv, t)
        else: x, y, w, h, rot = mark(t); key(cv, x, y, w, h, BLUE, rot, r=min(w, h) * .304); number(cv, t, x, y, w, h, WHITE)
    elif t < b(22.15): scene_de(cv, t); star_de(cv, t)
    elif t < b(24): world(cv, t)
    elif t < b(28.4): scene_f(cv, t, jit)
    else: scene_g(cv, t)
    cv.restore()
