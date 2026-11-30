import { describe, expect, it } from "vitest";
import { atlasSpec, coverRect, photoUrl } from "./atlas";

describe("atlasSpec", () => {
  it("lays ten photos out as a near-square sheet of 4:3 tiles", () => {
    const spec = atlasSpec(10, 4096);
    expect(spec).toMatchObject({ cols: 3, rows: 4, tileW: 480, tileH: 360, width: 1440, height: 1440 });
    expect(spec.cols * spec.rows).toBeGreaterThanOrEqual(10);
  });

  it("has room for every photo whatever the count", () => {
    for (const count of [1, 2, 7, 10, 24, 60, 130]) {
      const spec = atlasSpec(count, 4096);
      expect(spec.cols * spec.rows, String(count)).toBeGreaterThanOrEqual(count);
      expect(spec.width).toBeLessThanOrEqual(4096);
      expect(spec.height).toBeLessThanOrEqual(4096);
      expect(spec.tileW % 4).toBe(0);
    }
  });

  it("makes the tiles smaller only when the texture limit forces it", () => {
    expect(atlasSpec(130, 4096).tileW).toBeLessThan(480);
    expect(atlasSpec(130, 4096).tileW).toBeGreaterThanOrEqual(256);
    expect(atlasSpec(10, 1024).width).toBeLessThanOrEqual(1024);
    expect(atlasSpec(10, 4096, 320).tileW).toBe(320);
  });
});

describe("coverRect", () => {
  it("crops a wide picture to the sides it can lose, around the chosen point", () => {
    // A 2000x1000 picture in a 400x300 tile: the full height is used, the width is cut to 4:3 = 1333.
    const middle = coverRect(2000, 1000, 400, 300, "50% 50%");
    expect(middle.sh).toBeCloseTo(1000, 6);
    expect(middle.sw).toBeCloseTo(1333.33, 1);
    expect(middle.sx).toBeCloseTo((2000 - 1333.33) / 2, 1);
    expect(coverRect(2000, 1000, 400, 300, "0% 50%").sx).toBe(0);
    expect(coverRect(2000, 1000, 400, 300, "100% 50%").sx).toBeCloseTo(2000 - 1333.33, 1);
  });

  it("crops a tall picture at the top or bottom", () => {
    const top = coverRect(1000, 2000, 400, 300, "50% 0%");
    expect(top.sw).toBeCloseTo(1000, 6);
    expect(top.sh).toBeCloseTo(750, 6);
    expect(top.sy).toBe(0);
    expect(coverRect(1000, 2000, 400, 300, "50% 100%").sy).toBeCloseTo(1250, 6);
  });

  it("uses the whole picture when its shape already fits, and copes with odd positions", () => {
    const fit = coverRect(800, 600, 400, 300, "50% 50%");
    expect(fit).toMatchObject({ sx: 0, sy: 0, sw: 800, sh: 600 });
    expect(coverRect(2000, 1000, 400, 300, "nonsense").sx).toBeCloseTo((2000 - 1333.33) / 2, 1);
    expect(coverRect(2000, 1000, 400, 300, "250% -40%").sx).toBeCloseTo(2000 - 1333.33, 1);
  });
});

describe("photoUrl", () => {
  it("goes through the image service at an allowed width and the default quality", () => {
    const url = photoUrl({ src: "/_next/static/media/umrah.abc.jpg", width: 2000, height: 1300 }, 640);
    expect(url).toBe("/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fumrah.abc.jpg&w=640&q=75");
  });
});
