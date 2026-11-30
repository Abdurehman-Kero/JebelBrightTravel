import { describe, expect, it } from "vitest";
import {
  CELL, GAP, MAX_ZOOM, MIN_ZOOM, bendFor, clampToGrid, clampZoom, distort, glide, layoutFor, loopStep, pickAt, screenToWorld, slotAt, slotOfCell, startView,
  viewWithPointAt, zoomAround, type Size,
} from "./lens-math";

const size: Size = { w: 1000, h: 600 };

describe("the lens bend", () => {
  it("leaves the middle alone and flat at lens 0", () => {
    expect(distort(0, 0, 0.8)).toEqual([0, 0]);
    expect(distort(0.7, -0.4, 0)).toEqual([0.7, -0.4]);
  });

  it("moves points further out the further they are from the middle", () => {
    const near = distort(0.2, 0, 1)[0] / 0.2;
    const far = distort(0.9, 0, 1)[0] / 0.9;
    expect(far).toBeGreaterThan(near);
    expect(near).toBeGreaterThan(1);
    // A corner is moved by 1 + bend.
    expect(distort(1, 1, 1)[0]).toBeCloseTo(2, 10);
  });

  it("maps the lens slider 0..1 onto the bend, and keeps it in range", () => {
    expect(bendFor(0)).toBe(0);
    expect(bendFor(1)).toBeGreaterThan(bendFor(0.5));
    expect(bendFor(5)).toBe(bendFor(1));
    expect(bendFor(-1)).toBe(0);
  });
});

describe("screen and world", () => {
  const view = { x: 500, y: 300, zoom: 1 };

  it("shows the view's own point in the middle of the screen, at any bend", () => {
    for (const bend of [0, 0.5, 1.1]) expect(screenToWorld(500, 300, view, size, bend)).toEqual([500, 300]);
  });

  it("is a plain scaled offset when flat, and zoom makes the world look bigger", () => {
    expect(screenToWorld(600, 300, view, size, 0)).toEqual([600, 300]);
    expect(screenToWorld(600, 300, { ...view, zoom: 2 }, size, 0)).toEqual([550, 300]);
  });

  it("reads the world further out at the edges of the screen when the lens is on", () => {
    const flat = screenToWorld(1000, 300, view, size, 0)[0];
    const bent = screenToWorld(1000, 300, view, size, 1)[0];
    expect(bent).toBeGreaterThan(flat);
  });

  it("keeps the photo under the finger while dragging, however strong the lens is", () => {
    for (const bend of [0, 0.6, 1.1]) {
      const world = screenToWorld(820, 130, view, size, bend);
      const moved = viewWithPointAt(world, 640, 410, 1.5, size, bend);
      const [wx, wy] = screenToWorld(640, 410, moved, size, bend);
      expect(wx).toBeCloseTo(world[0], 8);
      expect(wy).toBeCloseTo(world[1], 8);
    }
  });

  it("zooms around the pointer", () => {
    const before = screenToWorld(300, 200, view, size, 0.7);
    const after = zoomAround(view, 1.6, 300, 200, size, 0.7);
    const point = screenToWorld(300, 200, after, size, 0.7);
    expect(after.zoom).toBeCloseTo(1.6, 10);
    expect(point[0]).toBeCloseTo(before[0], 8);
    expect(point[1]).toBeCloseTo(before[1], 8);
  });

  it("never zooms beyond the range", () => {
    expect(clampZoom(0.01)).toBe(MIN_ZOOM);
    expect(clampZoom(40)).toBe(MAX_ZOOM);
    expect(zoomAround({ x: 0, y: 0, zoom: 1.9 }, 3, 500, 300, size, 0).zoom).toBe(MAX_ZOOM);
    expect(zoomAround({ x: 0, y: 0, zoom: 0.3 }, 0.1, 500, 300, size, 0).zoom).toBe(MIN_ZOOM);
  });
});

describe("the grid", () => {
  it("arranges any number of photos in a block about one and a half times as wide as tall", () => {
    expect(layoutFor(10, false)).toMatchObject({ count: 10, cols: 4, rows: 3 });
    expect(layoutFor(1, false)).toMatchObject({ cols: 2, rows: 1 });
    expect(layoutFor(0, false).cols).toBe(1);
    const big = layoutFor(120, false);
    expect(big.cols * big.rows).toBeGreaterThanOrEqual(120);
  });

  it("shifts each row of a looping grid so that neighbours are different photos", () => {
    expect(loopStep(3)).toBe(1);
    for (const n of [4, 5, 6, 7, 10, 12, 25, 48]) {
      const layout = layoutFor(n, true);
      for (let cy = -3; cy < 4; cy++) {
        for (let cx = -3; cx < 4; cx++) {
          const here = slotOfCell(cx, cy, layout);
          expect(slotOfCell(cx + 1, cy, layout), `${n} right of ${cx},${cy}`).not.toBe(here);
          expect(slotOfCell(cx, cy + 1, layout), `${n} below ${cx},${cy}`).not.toBe(here);
        }
      }
    }
  });

  it("keeps the same photo far apart in a looping grid, so a view of 71 photos never shows one twice", () => {
    const layout = layoutFor(71, true);
    expect(layout.step).toBeGreaterThan(5);
    // Any two cards that show the same photo are at least 6 cards apart (a normal view is about 6 cards wide and 4 tall).
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if ((dx === 0 && dy === 0) || slotOfCell(dx, dy, layout) !== slotOfCell(0, 0, layout)) continue;
        expect(Math.hypot(dx * CELL.w, dy * CELL.h), `repeat at ${dx},${dy}`).toBeGreaterThan(6 * CELL.w - 1);
      }
    }
    // And every photo still gets the same number of cards.
    const seen = new Set<number>();
    for (let cx = 0; cx < 71; cx++) seen.add(slotOfCell(cx, 0, layout)!);
    expect(seen.size).toBe(71);
  });

  it("repeats a looping grid in every direction, forever", () => {
    const layout = layoutFor(10, true);
    const seen = new Set<number | null>();
    for (let cx = -50; cx < 50; cx++) seen.add(slotOfCell(cx, 7, layout));
    expect([...seen].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(slotOfCell(-1, -1, layout)).not.toBeNull();
  });

  it("has edges and empty cells when it does not loop", () => {
    const layout = layoutFor(10, false); // 4 columns, 3 rows: the last row holds two photos
    expect(slotOfCell(0, 0, layout)).toBe(0);
    expect(slotOfCell(3, 1, layout)).toBe(7);
    expect(slotOfCell(1, 2, layout)).toBe(9);
    expect(slotOfCell(2, 2, layout)).toBeNull();
    expect(slotOfCell(-1, 0, layout)).toBeNull();
    expect(slotOfCell(4, 0, layout)).toBeNull();
    expect(slotOfCell(0, 3, layout)).toBeNull();
  });

  it("finds the card under a world point, and none in a gutter", () => {
    const layout = layoutFor(10, false);
    expect(slotAt(CELL.w / 2, CELL.h / 2, layout)).toBe(0);
    expect(slotAt(CELL.w * 1.5, CELL.h / 2, layout)).toBe(1);
    expect(slotAt(CELL.w - GAP / 4, CELL.h / 2, layout)).toBeNull(); // the gutter between card 0 and 1
    expect(slotAt(-50, 50, layout)).toBeNull();
  });

  it("picks the photo at a screen point, through the lens", () => {
    const layout = layoutFor(10, false);
    const view = startView(layout, 1);
    const centre = pickAt(size.w / 2, size.h / 2, view, size, 0.7, layout);
    const [wx, wy] = [view.x, view.y];
    expect(centre).toBe(slotAt(wx, wy, layout));
  });

  it("starts in the middle of the block, and stops a grid with edges from being dragged away", () => {
    const layout = layoutFor(10, false);
    expect(startView(layout, 0.8)).toEqual({ x: (4 * CELL.w) / 2, y: (3 * CELL.h) / 2, zoom: 0.8 });
    const far = clampToGrid({ x: 99999, y: -99999, zoom: 1 }, layout);
    expect(far.x).toBeLessThan(5 * CELL.w);
    expect(far.y).toBeGreaterThan(-CELL.h);
    const loop = { x: 99999, y: -99999, zoom: 1 };
    expect(clampToGrid(loop, layoutFor(10, true))).toBe(loop);
  });
});

describe("gliding after a drag", () => {
  it("covers the distance the velocity promises, and slows down", () => {
    const first = glide(1, 0, 16);
    expect(first.dx).toBeGreaterThan(0);
    expect(first.vx).toBeLessThan(1);
    // Over a long time the total distance is velocity * tau.
    let x = 0;
    let vx = 2;
    for (let i = 0; i < 400; i++) {
      const step = glide(vx, 0, 16, 300);
      x += step.dx;
      vx = step.vx;
    }
    expect(x).toBeCloseTo(2 * 300, 0);
  });

  it("gives the same distance whatever the frame rate", () => {
    const run = (dt: number) => {
      let x = 0;
      let vx = 1.5;
      for (let t = 0; t < 3000; t += dt) {
        const step = glide(vx, 0, dt);
        x += step.dx;
        vx = step.vx;
      }
      return x;
    };
    expect(run(8)).toBeCloseTo(run(33), 0);
  });
});
