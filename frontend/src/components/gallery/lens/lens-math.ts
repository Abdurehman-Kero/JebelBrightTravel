// The geometry of the lens gallery, as plain functions. The WebGL shader (shaders.ts) does the same sums per pixel; these
// copies decide which photo a click or key press means, and they are unit-tested (lens-math.test.ts), so what the
// visitor sees and what a click opens can never disagree.
//
// The world is a grid of photo cards, `CELL` pixels each. The view is the world point at the middle of the screen plus a
// zoom. The lens bends the picture like a wide-angle lens: a screen point is first moved outwards from the centre
// (the further out, the more), and the world is read at the moved point, so the middle stays flat and the edges curve.

export const CELL = { w: 220, h: 165 } as const;
/** Space between two cards, and the rounding of a card's corners, in world pixels. */
export const GAP = 12;
export const RADIUS = 10;
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 2;
/** The strongest bend (lens 100%). */
export const MAX_BEND = 1.1;

export type LensView = { x: number; y: number; zoom: number };
export type Size = { w: number; h: number };

export type Layout = {
  /** Photos shown (after filters). */
  count: number;
  cols: number;
  rows: number;
  /** Looping: the grid repeats in every direction. Otherwise it is one block with edges. */
  loop: boolean;
  /** Looping: how far a row is shifted against the one above, so neighbours are never the same photo. */
  step: number;
};

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * The row shift of a looping grid. A card sits at cell (cx, cy) and shows photo (cx + cy * step) mod count, so the same photo
 * comes back at every (dx, dy) with dx + dy * step = 0 (mod count). A small step (2, say) brings it back two cards away, and a
 * screen shows the same picture three times. So the step is the one (coprime with the count, so every photo is used equally,
 * and never the mirror, count - 1) whose nearest repeat is furthest away, measured in pixels of real cards. For 71 photos that
 * is about 8 cards sideways: a normal view shows every photo once, and the loop only shows repeats once you zoom far out.
 */
export function loopStep(count: number): number {
  let best = 1;
  let bestDistance = 0;
  for (let s = 2; s < count - 1; s++) {
    if (gcd(s, count) !== 1) continue;
    let nearest = count * CELL.w; // (count, 0): the same row, all the way round
    for (let dy = 1; dy < count; dy++) {
      let dx = (-dy * s) % count;
      if (dx < 0) dx += count;
      if (dx > count / 2) dx -= count;
      nearest = Math.min(nearest, Math.hypot(dx * CELL.w, dy * CELL.h));
    }
    if (nearest > bestDistance + 1e-9) {
      best = s;
      bestDistance = nearest;
    }
  }
  return best;
}

export function layoutFor(count: number, loop: boolean): Layout {
  const cols = Math.max(1, Math.ceil(Math.sqrt(count * 1.5)));
  return { count, cols, rows: Math.max(1, Math.ceil(count / cols)), loop, step: loopStep(count) };
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const clampZoom = (zoom: number) => clamp(zoom, MIN_ZOOM, MAX_ZOOM);
export const bendFor = (lens: number) => clamp(lens, 0, 1) * MAX_BEND;

/** Moves a screen point (-1..1 on both axes) outwards: n * (1 + k r^2), r^2 = 0 in the middle and 1 in a corner. */
export function distort(nx: number, ny: number, bend: number): [number, number] {
  const scale = 1 + bend * ((nx * nx + ny * ny) / 2);
  return [nx * scale, ny * scale];
}

/** The world point shown at a screen pixel. */
export function screenToWorld(px: number, py: number, view: LensView, size: Size, bend: number): [number, number] {
  const [dx, dy] = distort((px - size.w / 2) / (size.w / 2), (py - size.h / 2) / (size.h / 2), bend);
  return [view.x + (dx * (size.w / 2)) / view.zoom, view.y + (dy * (size.h / 2)) / view.zoom];
}

/** The view that shows `world` at the screen pixel (px, py): dragging a photo keeps it under the finger, bend or no bend. */
export function viewWithPointAt(world: readonly [number, number], px: number, py: number, zoom: number, size: Size, bend: number): LensView {
  const [dx, dy] = distort((px - size.w / 2) / (size.w / 2), (py - size.h / 2) / (size.h / 2), bend);
  return { x: world[0] - (dx * (size.w / 2)) / zoom, y: world[1] - (dy * (size.h / 2)) / zoom, zoom };
}

/** Zooms by `factor`, keeping the point under (px, py) where it is. */
export function zoomAround(view: LensView, factor: number, px: number, py: number, size: Size, bend: number): LensView {
  return viewWithPointAt(screenToWorld(px, py, view, size, bend), px, py, clampZoom(view.zoom * factor), size, bend);
}

/** Which display position (index in the visible list) sits in the cell with these cell numbers, or null for an empty cell. */
export function slotOfCell(cx: number, cy: number, layout: Layout): number | null {
  if (layout.count === 0) return null;
  if (layout.loop) {
    const v = cx + cy * layout.step;
    return ((v % layout.count) + layout.count) % layout.count;
  }
  if (cx < 0 || cy < 0 || cx >= layout.cols || cy >= layout.rows) return null;
  const slot = cy * layout.cols + cx;
  return slot < layout.count ? slot : null;
}

/** The display position of the card at a world point (null in a gutter or an empty cell). */
export function slotAt(wx: number, wy: number, layout: Layout): number | null {
  const cx = Math.floor(wx / CELL.w);
  const cy = Math.floor(wy / CELL.h);
  const lx = wx - cx * CELL.w;
  const ly = wy - cy * CELL.h;
  if (lx < GAP / 2 || lx > CELL.w - GAP / 2 || ly < GAP / 2 || ly > CELL.h - GAP / 2) return null;
  return slotOfCell(cx, cy, layout);
}

export function pickAt(px: number, py: number, view: LensView, size: Size, bend: number, layout: Layout): number | null {
  const [wx, wy] = screenToWorld(px, py, view, size, bend);
  return slotAt(wx, wy, layout);
}

/** The first view: the middle of the block of cards, at this zoom. */
export function startView(layout: Layout, zoom: number): LensView {
  return { x: (layout.cols * CELL.w) / 2, y: (layout.rows * CELL.h) / 2, zoom };
}

/** A grid with edges cannot be dragged far away from its cards; a looping one has no edges. */
export function clampToGrid(view: LensView, layout: Layout): LensView {
  if (layout.loop) return view;
  const marginX = CELL.w * 0.6;
  const marginY = CELL.h * 0.6;
  return { ...view, x: clamp(view.x, -marginX, layout.cols * CELL.w + marginX), y: clamp(view.y, -marginY, layout.rows * CELL.h + marginY) };
}

/** One step of the glide after a drag is let go: the velocity (world px per ms) fades with time constant `tau` ms. */
export function glide(vx: number, vy: number, dtMs: number, tau = 325) {
  const decay = Math.exp(-dtMs / tau);
  // The distance covered while the velocity fades: v * tau * (1 - decay) (the integral of v e^(-t/tau)).
  const travel = tau * (1 - decay);
  return { dx: vx * travel, dy: vy * travel, vx: vx * decay, vy: vy * decay };
}
