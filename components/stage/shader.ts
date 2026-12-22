export const vertex = /* glsl */ `
varying vec2 vSt;
void main() {
  vSt = vec2(uv.x, 1.0 - uv.y);          // top-left origin, like CSS
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

/** Two pictures (A leaving, B arriving), each with its own camera and motion map. */
export const fragment = /* glsl */ `
precision highp float;
varying vec2 vSt;

uniform sampler2D tA, tB, mA, mB;
uniform vec4 cA, cB;        // camera: focus x, focus y, zoom, lift
uniform vec2 iA, iB;        // picture: aspect, medium (0 still, 1 water, 2 smoke)
uniform vec2 uRes;          // panel size in CSS px
uniform vec2 uPointer;      // -1..1, eased
uniform vec3 uDrops[6];     // pointer ripples: x, y (panel space), age in seconds
uniform float uTime, uProgress, uDir;

const vec3 INK = vec3(0.0392, 0.0431, 0.0392);
const vec3 COPPER = vec3(0.93, 0.70, 0.47);

float hash(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.03 + 7.1) * .28 + noise(p * 4.1 + 3.7) * .17; }

// Same maths as object-fit: cover + object-position + scale(), so the canvas
// lands exactly on top of the <img> it replaces.
vec2 frame(vec2 st, vec4 c, float ia) {
  st.y /= (1.0 - c.w);
  float pa = uRes.x / (uRes.y * (1.0 - c.w));
  vec2 w = vec2(min(1.0, pa / ia), min(1.0, ia / pa)) / c.z;
  return c.xy * (1.0 - w) + st * w;
}

vec3 shoot(sampler2D tex, sampler2D map, vec2 st, vec4 c, vec2 info) {
  vec2 uv = frame(st, c, info.x);
  float depth = texture2D(map, uv).g;
  uv += uPointer * vec2(.011, .008) * (depth - .28) / c.z;
  vec3 m = texture2D(map, uv).rgb;
  float glint = 0.0;

  if (info.y > .5 && info.y < 1.5) {
    // River: ripples are wide, flat and drift with the current
    vec2 q = uv * vec2(13.0, 58.0);
    float a = noise(q + vec2(uTime * .26, -uTime * .62));
    float b = noise(q * vec2(1.9, 2.3) + vec2(-uTime * .34, -uTime * .95));
    vec2 rip = vec2(a - .5, (b - .5) * .8) * .0088;
    for (int i = 0; i < 6; i++) {
      vec3 d = uDrops[i];
      if (d.z < 2.6) {
        vec2 v = (st - d.xy) * vec2(uRes.x / uRes.y, 2.1);   // rings lie on the water, so squash them
        float r = length(v), t = d.z;
        float ring = sin((r - t * .16) * 95.0) * exp(-abs(r - t * .16) * 26.0) * exp(-t * 1.7);
        rip += normalize(v + 1e-4) * ring * .010;
        glint += ring * .5;
      }
    }
    // Never borrow pixels from the window frame: fade out where the sample would leave the water
    float hold = m.r * smoothstep(.35, .95, texture2D(map, uv + rip).r);
    uv += rip * hold;
    glint = (glint + (noise(uv * vec2(70.0, 260.0) + vec2(uTime * .5, -uTime * 1.6)) - .5) * .62 + (b - .5) * .30) * m.r;
  } else if (info.y > 1.5) {
    // Smoke and steam: slow curl, always rising
    vec2 q = uv * vec2(5.2, 3.8);
    vec2 curl = vec2(fbm(q + vec2(0.0, uTime * .17)), fbm(q + vec2(5.2, uTime * .22))) - .5;
    uv += curl * vec2(.085, .055) * m.r;
    glint = (fbm(uv * vec2(4.0, 3.0) + vec2(1.7, uTime * .20)) - .5) * .9 * m.r;
  }

  vec3 col = texture2D(tex, uv).rgb;
  col *= 1.0 + glint * (.35 + dot(col, vec3(.3, .5, .2)));

  // Candle and lamps: an uneven flame, never a blink
  float flame = noise(vec2(uTime * 2.7, 1.0)) * .6 + noise(vec2(uTime * 6.9, 4.0)) * .4;
  col *= 1.0 + m.b * (flame - .5) * .42;

  // Title space: the picture sinks into the page
  float fade = c.w > .001 ? 1.0 - smoothstep(.80, 1.0, st.y / (1.0 - c.w)) : 1.0;
  return mix(INK, col, fade);
}

void main() {
  vec2 st = vSt;
  // Film grain, which also hides banding in the near-blacks
  float grain = (hash(st * uRes + fract(uTime) * 61.0) - .5) * .022;
  if (uProgress <= 0.0) { gl_FragColor = vec4(shoot(tA, mA, st, cA, iA) + grain, 1.0); return; }

  // The next picture rises (or drains) like water in a lock.
  float p = uProgress, amp = sin(p * 3.14159);
  float up = 1.0 - st.y;
  float k = uRes.x / 900.0;
  float wave = (sin(st.x * 6.4 * k + uTime * 1.9) * .5 + sin(st.x * 14.2 * k - uTime * 2.7 + 1.3) * .26
              + (noise(vec2(st.x * 4.2 * k, uTime * .9)) - .5) * 1.2) * .030 * amp;
  float level = mix(-.03, 1.03, uDir > 0.0 ? p : 1.0 - p) + wave;
  float d = level - up;                                  // > 0 means under the surface
  float near = exp(-abs(d) * 10.0) * amp;
  float churn = exp(-max(d, 0.0) * 2.6) * amp;
  vec2 rip = vec2(noise(vec2(st.x * 7.0 * k, up * 17.0 - uTime * 1.4)), noise(vec2(st.x * 6.0 * k + 9.0, up * 19.0 - uTime * 1.9))) - .5;

  vec2 below = st + rip * vec2(.085, .060) * churn;
  vec2 above = st + vec2(rip.x * .020, .022) * near;
  vec3 a = shoot(tA, mA, uDir > 0.0 ? above : below, cA, iA);
  vec3 b = shoot(tB, mB, uDir > 0.0 ? below : above, cB, iB);
  vec3 under = uDir > 0.0 ? b : a, over = uDir > 0.0 ? a : b;
  under *= 1.0 - .42 * churn;
  vec3 col = mix(over, under, smoothstep(-.0015, .0030, d));

  // Lamp light caught on the surface line
  float px = 1.0 / uRes.y;
  float edge = exp(-pow((d - 1.5 * px) / (2.2 * px), 2.0));
  col += COPPER * (edge * .55 + exp(-max(d, 0.0) * 34.0) * step(0.0, d) * .13) * amp * (.55 + .9 * noise(vec2(st.x * 9.0 * k, uTime * 1.3)));
  gl_FragColor = vec4(col + grain, 1.0);
}`
