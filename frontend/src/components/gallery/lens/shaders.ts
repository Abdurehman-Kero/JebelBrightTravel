// The whole gallery is drawn by one fragment shader on a full-screen triangle: for every pixel it undoes the lens bend,
// finds the card (or gutter) of the grid under it, and reads the photo from one picture sheet (the atlas). No geometry,
// no per-card work, so panning, zooming and the lens cost the same however many photos there are.
// The grid sums mirror lens-math.ts (the tests there pin them down); keep the two in step.

export const VERTEX = /* glsl */ `#version 300 es
void main() {
  // One big triangle covering the screen: (-1,-1), (3,-1), (-1,3).
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

uniform vec2 uRes;          // the canvas in device pixels
uniform vec2 uSize;         // the canvas in CSS pixels
uniform vec3 uView;         // world x, world y at the centre, zoom
uniform float uBend;        // the lens: 0 flat, up to 1.1
uniform vec2 uCell;         // a cell of the grid, in world pixels
uniform float uGap;
uniform float uRadius;
uniform ivec4 uA;           // old arrangement: count, columns, rows, row shift (looping)
uniform ivec4 uB;           // new arrangement
uniform ivec2 uLoop;        // 1 = looping, for old and new
uniform float uMix;         // 0 = old arrangement, 1 = new (a cross-fade while photos are re-ordered or filtered)
uniform sampler2D uAtlas;   // the photos
uniform ivec2 uAtlasGrid;   // photos across and down the atlas
uniform float uInset;       // the border of each atlas tile that is never read (keeps neighbours from bleeding in)
uniform sampler2D uOrder;   // R32F: row 0 = atlas slot of each display position (old), row 1 = (new)
uniform sampler2D uLoaded;  // R32F: when each photo finished loading (seconds), 0 = not yet
uniform float uTime;

out vec4 outColor;

int slotOf(ivec2 c, ivec4 lay, int loop) {
  int n = lay.x;
  if (n <= 0) return -1;
  if (loop == 1) {
    int v = c.x + c.y * lay.w;
    return v - n * int(floor(float(v) / float(n)));
  }
  if (c.x < 0 || c.y < 0 || c.x >= lay.y || c.y >= lay.z) return -1;
  int s = c.y * lay.y + c.x;
  return s < n ? s : -1;
}

// The card in this cell: rgb and how much of this pixel it covers (0 outside the rounded corners and in the gutter).
vec4 card(ivec2 c, vec2 local, ivec4 lay, int loop, int row, float aa, vec2 dwx, vec2 dwy) {
  int pos = slotOf(c, lay, loop);
  if (pos < 0) return vec4(0.0);
  vec2 q = local - uCell * 0.5;
  vec2 hs = uCell * 0.5 - vec2(uGap * 0.5);
  vec2 dq = abs(q) - hs + uRadius;
  float d = length(max(dq, 0.0)) + min(max(dq.x, dq.y), 0.0) - uRadius;
  float cover = 1.0 - smoothstep(-aa, aa, d);
  if (cover <= 0.0) return vec4(0.0);

  int slot = int(texelFetch(uOrder, ivec2(pos, row), 0).r + 0.5);
  vec2 uvCard = (q + hs) / (2.0 * hs);
  vec2 tile = vec2(float(slot % uAtlasGrid.x), float(slot / uAtlasGrid.x));
  vec2 span = (1.0 - 2.0 * uInset) / vec2(uAtlasGrid);
  vec2 uv = (tile + vec2(uInset)) / vec2(uAtlasGrid) + uvCard * span;
  // The slope of the texture coordinates comes from the world position, which is smooth, not from the cell-local
  // position, which jumps at every cell edge: that keeps the right level of detail up to the edge of each card.
  vec2 dudx = dwx / (2.0 * hs) * span;
  vec2 dudy = dwy / (2.0 * hs) * span;
  vec3 photo = textureGrad(uAtlas, uv, dudx, dudy).rgb;

  float loadedAt = texelFetch(uLoaded, ivec2(slot, 0), 0).r;
  float shown = loadedAt > 0.0 ? clamp((uTime - loadedAt) / 0.45, 0.0, 1.0) : 0.0;
  vec3 placeholder = mix(vec3(0.86, 0.90, 0.95), vec3(0.93, 0.95, 0.98), uvCard.y);
  return vec4(mix(placeholder, photo, shown), cover);
}

void main() {
  // n: the pixel on a -1..1 square screen, y down (like the pointer). The lens moves it outwards, more the further out.
  vec2 n = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y) * 2.0 - 1.0;
  float r2 = dot(n, n) * 0.5;
  vec2 d = n * (1.0 + uBend * r2);
  vec2 w = uView.xy + d * (uSize * 0.5) / uView.z;

  vec2 dwx = dFdx(w);
  vec2 dwy = dFdy(w);
  float aa = 0.75 * max(length(dwx), length(dwy));

  vec2 cf = w / uCell;
  vec2 fl = floor(cf);
  ivec2 c = ivec2(fl);
  vec2 local = (cf - fl) * uCell;

  vec3 bg = vec3(0.957, 0.965, 0.980);
  vec4 a = uMix < 1.0 ? card(c, local, uA, uLoop.x, 0, aa, dwx, dwy) : vec4(0.0);
  vec4 b = uMix > 0.0 ? card(c, local, uB, uLoop.y, 1, aa, dwx, dwy) : vec4(0.0);
  vec3 col = mix(mix(bg, a.rgb, a.a), mix(bg, b.rgb, b.a), uMix);

  // A little shading towards the edges makes the curve read as a curve.
  col *= 1.0 - 0.09 * smoothstep(0.35, 1.0, r2) * min(uBend, 1.0);
  outColor = vec4(col, 1.0);
}`;
