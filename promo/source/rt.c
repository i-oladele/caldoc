// Ray tracer for the glossy CalDoc logo, and the linear-light frame accumulator.
#include <math.h>
#include <stdint.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { return (V){x, y, z}; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V norm(V a) { return mul(a, 1.f / sqrtf(dot(a, a) + 1e-12f)); }
static inline V mix(V a, V b, float t) { return add(mul(a, 1 - t), mul(b, t)); }
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float sstep(float a, float b, float x) { x = clampf((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }

typedef struct { float o[3], r[9], star_o[3], star_r[9], keyh, flat, press; } Scene; // object + star poses
static const V BLUE = {0.0467f, 0.0802f, 0.4621f}; // #3D50B5 in linear light

static inline float rr2(float x, float y, float h, float r) {
  float qx = fabsf(x) - h + r, qy = fabsf(y) - h + r;
  float ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, m = qx > qy ? qx : qy;
  return sqrtf(ax * ax + ay * ay) + (m < 0 ? m : 0) - r;
}
// Rounded square of half-size h extruded from z0 to z1 with a rounded edge b.
static inline float slab(float x, float y, float z, float h, float r, float z0, float z1, float b) {
  float d = rr2(x, y, h, r) + b, c = (z0 + z1) * .5f, e = fabsf(z - c) - (z1 - z0) * .5f + b;
  float ax = d > 0 ? d : 0, ay = e > 0 ? e : 0, m = d > e ? d : e;
  return sqrtf(ax * ax + ay * ay) + (m < 0 ? m : 0) - b;
}
static const float DEPTH = 150;
// Object-space distance; id 1 slab, 2 white key, 3 pale corner key.
static float mapo(const Scene *s, V p, int *id) {
  float d = slab(p.x, p.y, p.z, 512, 230, -DEPTH, 0, 30 * (1 - s->flat) + .5f);
  float pocket = slab(p.x, p.y, p.z, 98, 60, -34 * (1 - s->flat) - .5f, 60, 6);
  if (-pocket > d) d = -pocket;
  *id = 1;
  float cx = roundf(clampf(p.x / 216, -1, 1)), cy = roundf(clampf(p.y / 216, -1, 1));
  if (cx == 0 && cy == 0) { // the empty centre: nearest edge key
    if (fabsf(p.x) > fabsf(p.y)) cx = p.x > 0 ? 1 : -1; else cy = p.y > 0 ? 1 : -1;
  }
  float k = slab(p.x - cx * 216, p.y - cy * 216, p.z, 92, 56, -40, s->keyh * (1 - s->flat) + .6f, 20 * (1 - s->flat) + .3f);
  if (k < d) { d = k; *id = (cx != 0 && cy != 0) ? 3 : 2; }
  return d;
}
static inline V rotT(const float *r, V p) { return v(r[0] * p.x + r[3] * p.y + r[6] * p.z, r[1] * p.x + r[4] * p.y + r[7] * p.z, r[2] * p.x + r[5] * p.y + r[8] * p.z); }
static float map(const Scene *s, V p, int *id) {
  V q = rotT(s->r, sub(p, v(s->o[0], s->o[1], s->o[2])));
  float d = mapo(s, q, id);
  V k = rotT(s->star_r, sub(p, v(s->star_o[0], s->star_o[1], s->star_o[2])));
  float e = slab(k.x, k.y, k.z, 92, 56, -40, s->keyh * (1 - s->flat) + .6f, 20 * (1 - s->flat) + .3f);
  if (e < d) { d = e; *id = 2; }
  return d;
}
static V normal(const Scene *s, V p) {
  int i; const float e = .6f;
  float a = map(s, add(p, v(e, -e, -e)), &i), b = map(s, add(p, v(-e, -e, e)), &i), c = map(s, add(p, v(-e, e, -e)), &i), d = map(s, add(p, v(e, e, e)), &i);
  return norm(v(a - b - c + d, -a - b + c + d, -a + b - c + d));
}
static int march(const Scene *s, V o, V d, float t0, float t1, int steps, float *t, int *id) {
  float x = t0;
  for (int i = 0; i < steps && x < t1; i++) {
    float h = map(s, add(o, mul(d, x)), id);
    if (h < .35f) { *t = x; return 1; }
    x += h * .95f;
  }
  return 0;
}
static inline float box(V d, V c, V u, V w, float su, float sw, float soft) { // a soft box light seen in a direction
  float z = dot(d, c); if (z <= .05f) return 0;
  float a = fabsf(dot(d, u) / z), b = fabsf(dot(d, w) / z);
  return (1 - sstep(su - soft, su + soft, a)) * (1 - sstep(sw - soft, sw + soft, b));
}
static V env(V d) { // y is down, z towards the viewer
  V c = v(.010f, .013f, .026f);
  c = add(c, mul(v(.05f, .08f, .34f), sstep(-.2f, 1.f, -d.y) * .55f));
  V k = norm(v(-.45f, -.62f, .64f)), u = norm(v(.8f, -.6f, 0)), w = norm(v(k.y * u.z - k.z * u.y, k.z * u.x - k.x * u.z, k.x * u.y - k.y * u.x));
  c = add(c, mul(v(1, 1, 1), 6.5f * box(d, k, u, w, .75f, .13f, .03f) + 4.f * box(d, k, u, w, .75f, .36f, .02f) * (1 - box(d, k, u, w, 2, .27f, .02f))));
  V k2 = norm(v(.85f, .12f, .5f)), u2 = v(0, 1, 0), w2 = norm(v(k2.z, 0, -k2.x));
  c = add(c, mul(v(.80f, .87f, 1.f), 4.5f * box(d, k2, u2, w2, 1.1f, .09f, .04f)));
  c = add(c, mul(v(.14f, .22f, .9f), 1.6f * sstep(.55f, 1.f, d.y) * sstep(-.9f, .3f, -d.z + .2f)));
  return c;
}
static V base(int id) { return id == 1 ? BLUE : id == 2 ? v(1, 1, 1) : add(mul(BLUE, .66f), v(.2175f, .2175f, .2175f)); }
static V diffuse(const Scene *s, V p, V n, int id, int full) {
  V L = norm(v(-.42f, -.66f, .72f)); float nl = dot(n, L), sh = 1;
  if (nl > 0 && full) { float x = sinf(p.x * 12.9898f + p.y * 78.233f + p.z * 37.719f) * 43758.547f; x = 3 + 9 * (x - floorf(x)); for (int i = 0; i < 44 && x < 420; i++) { int j; float h = map(s, add(p, mul(L, x)), &j); float q = 8 * h / x; if (q < sh) sh = q; if (h < .3f) { sh = 0; break; } x += clampf(h * .7f, 2.5f, 26); } sh = clampf(sh, 0, 1); }
  float ao = 1; if (full) { float o = 0, w = 1; for (int i = 1; i <= 4; i++) { int j; float h = i * 11.f; o += (h - map(s, add(p, mul(n, h)), &j)) * w; w *= .6f; } ao = clampf(1 - o * .022f, .15f, 1); }
  float d = (nl > 0 ? nl : 0) * sh;
  V light = add(mul(v(1, .98f, .95f), 1.12f * d), mul(mix(v(.16f, .20f, .46f), v(.62f, .66f, .86f), .5f - .5f * n.y), .62f * ao));
  return had(base(id), light);
}
static inline float lin2s(float x) { return x <= .0031308f ? 12.92f * x : 1.055f * powf(x, 1 / 2.4f) - .055f; }
static uint8_t S[4096];
static float Lt[256];
void init(void) {
  for (int i = 0; i < 4096; i++) S[i] = (uint8_t)(255 * lin2s(i / 4095.f) + .5f);
  for (int i = 0; i < 256; i++) { float c = i / 255.f; Lt[i] = c <= .04045f ? c / 12.92f : powf((c + .055f) / 1.055f, 2.4f); }
}
// One ray per pixel at sub-pixel offset (jx, jy), into premultiplied RGBA. (x0, y0) is the box's corner on screen.
void trace(const Scene *s, uint8_t *out, int w, int h, float x0, float y0, float jx, float jy, float D, float scale) {
  float R = 760;
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
    uint8_t *o4 = out + 4 * (y * w + x); memset(o4, 0, 4);
    V o = v(0, 0, D / scale), d = norm(v((x0 + x + jx - 960) / scale, (y0 + y + jy - 540) / scale, -D / scale));
    V oc = sub(o, v(s->o[0], s->o[1], s->o[2])); float b = dot(oc, d), c = dot(oc, oc) - R * R, q = b * b - c;
    V os = sub(o, v(s->star_o[0], s->star_o[1], s->star_o[2])); float b2 = dot(os, d), q2 = b2 * b2 - dot(os, os) + 170 * 170;
    if (q < 0 && q2 < 0) continue;
    float t0 = 1e9f, t1 = 0;
    if (q >= 0) { q = sqrtf(q); t0 = -b - q; t1 = -b + q; }
    if (q2 >= 0) { q2 = sqrtf(q2); if (-b2 - q2 < t0) t0 = -b2 - q2; if (-b2 + q2 > t1) t1 = -b2 + q2; }
    float t; int id; if (!march(s, o, d, t0 < 1 ? 1 : t0, t1, 90, &t, &id)) continue;
    V p = add(o, mul(d, t)), n = normal(s, p); if (dot(n, d) > 0) n = mul(n, -1);
    V col = diffuse(s, p, n, id, 1), r = sub(d, mul(n, 2 * dot(d, n)));
    float f = .055f + .945f * powf(1 - clampf(-dot(n, d), 0, 1), 5), t2; int id2; V rc;
    V p2 = add(p, mul(n, 2.f));
    if (march(s, p2, r, 1, 900, 36, &t2, &id2)) { V h2 = add(p2, mul(r, t2)); V n2 = normal(s, h2); rc = diffuse(s, h2, n2, id2, 0); V r2 = sub(r, mul(n2, 2 * dot(r, n2))); rc = add(rc, mul(env(r2), .06f)); }
    else rc = env(r);
    col = add(mul(col, 1 - f), mul(rc, f * 1.5f));
    float e = .98f; col = mul(col, e);
    #define TM(x) (x < .7f ? x : .7f + .3f * (1 - expf(-(x - .7f) / .3f)))
    col = v(TM(col.x), TM(col.y), TM(col.z));
    if (s->flat > 0) col = mix(col, base(id), s->flat);
    o4[0] = S[(int)(clampf(col.x, 0, 1) * 4095)]; o4[1] = S[(int)(clampf(col.y, 0, 1) * 4095)]; o4[2] = S[(int)(clampf(col.z, 0, 1) * 4095)]; o4[3] = 255;
  }
}
void accum(const uint8_t *src, float *acc, int n) { for (int i = 0; i < n; i++) { acc[3 * i] += Lt[src[4 * i]]; acc[3 * i + 1] += Lt[src[4 * i + 1]]; acc[3 * i + 2] += Lt[src[4 * i + 2]]; } }
// Average, back to sRGB, with a little noise so flat areas do not band.
void finish(const float *acc, uint8_t *out, int n, int k, uint32_t seed) {
  uint32_t r = seed * 2654435761u + 1; float inv = 1.f / k;
  static float T[8193]; if (T[8192] == 0) for (int i = 0; i <= 8192; i++) T[i] = 255 * lin2s(i / 8192.f);
  for (int i = 0; i < 3 * n; i++) { r ^= r << 13; r ^= r >> 17; r ^= r << 5; float x = clampf(acc[i] * inv, 0, 1) * 8192; int j = (int)x; float a = T[j], b = T[j < 8192 ? j + 1 : j]; out[i] = (uint8_t)clampf(a + (b - a) * (x - j) + (r >> 8) / 16777216.f, 0, 255); }
}
// State-variable filter with a cutoff per sample: mode 0 low, 1 band, 2 high.
void svf(const float *in, const float *fc, float q, int mode, float *out, int n, float sr) {
  float a = 0, c = 0, k = 1 / q;
  for (int i = 0; i < n; i++) {
    float g = tanf(3.14159265f * clampf(fc[i], 15, sr * .45f) / sr), h = 1 / (1 + g * (g + k)), v3 = in[i] - c, v1 = h * a + g * h * v3, v2 = c + g * v1;
    a = 2 * v1 - a; c = 2 * v2 - c; out[i] = mode == 0 ? v2 : mode == 1 ? k * v1 : in[i] - k * v1 - v2;
  }
}
