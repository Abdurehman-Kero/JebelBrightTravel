import { atlasSpec, coverRect, TILE_WIDTH, type AtlasSpec } from "./atlas";
import { FRAGMENT, VERTEX } from "./shaders";
import {
  CELL, GAP, RADIUS, bendFor, clampToGrid, clampZoom, glide, layoutFor, pickAt, screenToWorld, startView, viewWithPointAt, zoomAround, type Layout, type LensView,
} from "./lens-math";

export type EnginePhoto = { id: string; url: string; position: string };

export type EngineHost = {
  /** A card was clicked or opened with the keyboard. */
  onPick: (id: string) => void;
  /** The zoom changed (a number, 1 = 100%): for the % read-out. */
  onZoom: (zoom: number) => void;
  /** The first time the visitor touches the canvas (the hint can go). */
  onFirstUse: () => void;
  /** The graphics card was taken away: the page falls back to the plain grid. */
  onLost: () => void;
};

type Pointer = { x: number; y: number };

const FADE_SECONDS = 0.45;
const CROSSFADE_MS = 500;
const CLICK_MOVE = 8;
const CLICK_MS = 500;

let supported: boolean | null = null;

/** Whether this browser can run the lens gallery (WebGL 2). Checked once, on a throwaway canvas that is released again. */
export function lensSupported(): boolean {
  if (supported !== null) return supported;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    supported = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    supported = false;
  }
  return supported;
}

/**
 * The lens gallery's drawing and touch handling. Nothing here runs unless something moves: the frame loop starts when a
 * drag, glide, zoom, cross-fade or photo fade-in needs it and stops when it is done, so an idle gallery costs nothing.
 */
export class LensEngine {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly uniforms: Record<string, WebGLUniformLocation | null> = {};
  private readonly atlas: WebGLTexture;
  private readonly orderTexture: WebGLTexture;
  private readonly loadedTexture: WebGLTexture;
  private readonly spec: AtlasSpec;
  private readonly slotOfId = new Map<string, number>();
  private readonly loadedAt: Float32Array;
  private readonly orderData: Float32Array;
  private readonly t0 = performance.now();

  private size = { w: 1, h: 1 };
  private dpr = 1;
  private view: LensView = { x: 0, y: 0, zoom: 1 };
  private bend = bendFor(0.5);
  private loop = true;
  private ids: string[] = [];
  private layoutA: Layout = layoutFor(0, true);
  private layoutB: Layout = layoutFor(0, true);
  private mix = 1;
  private mixStarted = 0;
  private zoomTarget = 1;
  private anchor: Pointer = { x: 0, y: 0 };
  private velocity = { x: 0, y: 0 };
  private pointers = new Map<number, Pointer>();
  private drag: { world: [number, number]; startX: number; startY: number; startedAt: number; moved: number; samples: { t: number; x: number; y: number }[] } | null = null;
  private pinch: { distance: number } | null = null;
  private frame = 0;
  private running = false;
  private lastFrame = 0;
  private fadeUntil = 0;
  private mipsDirty = false;
  private used = false;
  private destroyed = false;
  private reducedMotion: boolean;

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
    private readonly photos: EnginePhoto[],
    private readonly host: EngineHost,
    options: { reducedMotion: boolean; saveData: boolean },
  ) {
    this.gl = gl;
    this.reducedMotion = options.reducedMotion;
    this.spec = atlasSpec(photos.length, Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number), options.saveData ? 320 : TILE_WIDTH);
    this.loadedAt = new Float32Array(photos.length);
    this.orderData = new Float32Array(photos.length * 2);
    photos.forEach((photo, slot) => this.slotOfId.set(photo.id, slot));

    this.program = this.link();
    gl.useProgram(this.program);
    for (const name of ["uRes", "uSize", "uView", "uBend", "uCell", "uGap", "uRadius", "uA", "uB", "uLoop", "uMix", "uAtlas", "uAtlasGrid", "uInset", "uOrder", "uLoaded", "uTime"]) {
      this.uniforms[name] = gl.getUniformLocation(this.program, name);
    }
    gl.uniform2f(this.uniforms.uCell!, CELL.w, CELL.h);
    gl.uniform1f(this.uniforms.uGap!, GAP);
    gl.uniform1f(this.uniforms.uRadius!, RADIUS);
    gl.uniform2i(this.uniforms.uAtlasGrid!, this.spec.cols, this.spec.rows);
    // A few pixels of each tile are never read, so the mip levels of one photo do not bleed into the next.
    gl.uniform1f(this.uniforms.uInset!, 6 / this.spec.tileW);
    gl.uniform1i(this.uniforms.uAtlas!, 0);
    gl.uniform1i(this.uniforms.uOrder!, 1);
    gl.uniform1i(this.uniforms.uLoaded!, 2);

    const levels = Math.floor(Math.log2(Math.max(this.spec.width, this.spec.height))) + 1;
    this.atlas = this.texture(0, gl.RGBA8, this.spec.width, this.spec.height, levels, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
    this.orderTexture = this.texture(1, gl.R32F, Math.max(1, photos.length), 2, 1, gl.NEAREST, gl.NEAREST);
    this.loadedTexture = this.texture(2, gl.R32F, Math.max(1, photos.length), 1, 1, gl.NEAREST, gl.NEAREST);

    canvas.style.cursor = "grab";
    canvas.addEventListener("webglcontextlost", this.onContextLost);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointercancel", this.onPointerUp);
    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.resize();
    void this.loadPhotos();
  }

  /** Starts the engine, or returns null when this browser cannot (the caller then shows the plain grid). */
  static create(canvas: HTMLCanvasElement, photos: EnginePhoto[], host: EngineHost, options: { reducedMotion: boolean; saveData: boolean }): LensEngine | null {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) return null;
    try {
      return new LensEngine(canvas, gl, photos, host, options);
    } catch (error) {
      console.warn("The lens gallery could not start:", error);
      return null;
    }
  }

  // ── Setup ────────────────────────────────────────────────────────────────────────────────────────────────────

  private link(): WebGLProgram {
    const gl = this.gl;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader error");
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link error");
    return program;
  }

  private texture(unit: number, format: number, width: number, height: number, levels: number, min: number, mag: number): WebGLTexture {
    const gl = this.gl;
    const texture = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, levels, format, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  /** Fetches the photos a few at a time and paints each into its tile; each fades in as soon as it is there. */
  private async loadPhotos() {
    const queue = this.photos.map((photo, slot) => ({ photo, slot }));
    const tile = document.createElement("canvas");
    tile.width = this.spec.tileW;
    tile.height = this.spec.tileH;
    const context = tile.getContext("2d")!;
    const worker = async () => {
      for (let next = queue.shift(); next && !this.destroyed; next = queue.shift()) {
        try {
          const image = new Image();
          image.decoding = "async";
          image.src = next.photo.url;
          await image.decode();
          if (this.destroyed) return;
          const { sx, sy, sw, sh } = coverRect(image.naturalWidth, image.naturalHeight, tile.width, tile.height, next.photo.position);
          context.drawImage(image, sx, sy, sw, sh, 0, 0, tile.width, tile.height);
          this.putTile(next.slot, tile);
        } catch {
          // A photo that does not load keeps its placeholder; the others are not held up.
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  }

  private putTile(slot: number, tile: HTMLCanvasElement) {
    const gl = this.gl;
    const x = (slot % this.spec.cols) * this.spec.tileW;
    const y = Math.floor(slot / this.spec.cols) * this.spec.tileH;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, tile);
    this.loadedAt[slot] = this.now();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.loadedTexture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.photos.length, 1, gl.RED, gl.FLOAT, this.loadedAt);
    this.mipsDirty = true;
    this.fadeUntil = performance.now() + FADE_SECONDS * 1000 + 50;
    this.request();
  }

  private now() {
    return (performance.now() - this.t0) / 1000 + 1;
  }

  // ── What the page controls ───────────────────────────────────────────────────────────────────────────────────

  /** The photos to show, in order (by id). The old arrangement cross-fades into the new one. */
  setVisible(ids: string[]) {
    if (ids.length === this.ids.length && ids.every((id, i) => id === this.ids[i]) && this.layoutB.loop === this.loop) return;
    const first = this.ids.length === 0 && this.layoutB.count === 0;
    const previousRow = this.orderData.slice(this.photos.length, this.photos.length * 2);
    this.orderData.set(previousRow, 0);
    this.layoutA = this.layoutB;
    this.ids = ids;
    this.layoutB = layoutFor(ids.length, this.loop);
    ids.forEach((id, position) => (this.orderData[this.photos.length + position] = this.slotOfId.get(id) ?? 0));
    this.uploadOrder();
    if (first) {
      this.layoutA = this.layoutB;
      this.orderData.copyWithin(0, this.photos.length, this.photos.length * 2);
      this.uploadOrder();
      this.view = startView(this.layoutB, this.view.zoom);
      this.mix = 1;
    } else {
      this.startMix();
      if (!this.loop) this.view = startView(this.layoutB, this.view.zoom);
    }
    this.velocity = { x: 0, y: 0 };
    this.request();
  }

  setLoop(loop: boolean) {
    if (loop === this.loop) return;
    this.loop = loop;
    this.setVisible([...this.ids]);
  }

  setLens(lens: number) {
    this.bend = bendFor(lens);
    this.request();
  }

  setZoom(zoom: number, animated = true) {
    this.anchor = { x: this.size.w / 2, y: this.size.h / 2 };
    this.zoomTarget = clampZoom(zoom);
    if (!animated || this.reducedMotion) this.applyZoom(this.zoomTarget);
    this.request();
  }

  zoomBy(factor: number) {
    this.setZoom(this.zoomTarget * factor);
  }

  /** Moves the view by a number of screen pixels (the keyboard). */
  panBy(dx: number, dy: number) {
    this.view = clampToGrid({ ...this.view, x: this.view.x + dx / this.view.zoom, y: this.view.y + dy / this.view.zoom }, this.layoutB);
    this.request();
  }

  /** Draws a fresh frame (for when the canvas scrolls into view: a browser without a graphics card keeps its picture in tiles that can be stale). */
  redraw() {
    this.request();
  }

  pickCenter(): string | null {
    const position = pickAt(this.size.w / 2, this.size.h / 2, this.view, this.size, this.bend, this.layoutB);
    return position === null ? null : (this.ids[position] ?? null);
  }

  setReducedMotion(value: boolean) {
    this.reducedMotion = value;
  }

  resize() {
    const css = this.canvas.getBoundingClientRect();
    this.size = { w: Math.max(1, css.width), h: Math.max(1, css.height) };
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.size.w * this.dpr);
    this.canvas.height = Math.round(this.size.h * this.dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    // Setting the canvas size clears it: draw again at once, so a resize (or a phone turning round) never shows a blank frame.
    this.draw();
    this.request();
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    const c = this.canvas;
    c.removeEventListener("webglcontextlost", this.onContextLost);
    c.removeEventListener("pointerdown", this.onPointerDown);
    c.removeEventListener("pointermove", this.onPointerMove);
    c.removeEventListener("pointerup", this.onPointerUp);
    c.removeEventListener("pointercancel", this.onPointerUp);
    c.removeEventListener("wheel", this.onWheel);
    // The canvas keeps its context (a canvas cannot get a new one), so release what this engine made and let a later engine reuse it.
    this.gl.deleteTexture(this.atlas);
    this.gl.deleteTexture(this.orderTexture);
    this.gl.deleteTexture(this.loadedTexture);
    this.gl.deleteProgram(this.program);
  }

  // ── Drawing ──────────────────────────────────────────────────────────────────────────────────────────────────

  private uploadOrder() {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.orderTexture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.photos.length, 2, gl.RED, gl.FLOAT, this.orderData);
  }

  private startMix() {
    if (this.reducedMotion) {
      this.mix = 1;
      return;
    }
    this.mix = 0;
    this.mixStarted = performance.now();
  }

  private applyZoom(zoom: number) {
    this.view = clampToGrid(zoomAround(this.view, zoom / this.view.zoom, this.anchor.x, this.anchor.y, this.size, this.bend), this.layoutB);
    this.host.onZoom(this.view.zoom);
  }

  /** Asks for a frame; the loop restarts itself from idle and keeps going while anything moves. */
  private request() {
    if (this.destroyed || this.frame) return;
    if (!this.running) {
      this.running = true;
      this.lastFrame = performance.now();
    }
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (time: number) => {
    this.frame = 0;
    const dt = Math.min(64, Math.max(1, time - this.lastFrame));
    this.lastFrame = time;
    let busy = false;

    if (!this.drag && !this.pinch && (Math.abs(this.velocity.x) > 0.002 || Math.abs(this.velocity.y) > 0.002)) {
      const step = glide(this.velocity.x, this.velocity.y, dt);
      this.view = clampToGrid({ ...this.view, x: this.view.x + step.dx, y: this.view.y + step.dy }, this.layoutB);
      this.velocity = { x: step.vx, y: step.vy };
      busy = true;
    }
    if (Math.abs(this.zoomTarget - this.view.zoom) > this.view.zoom * 0.002) {
      this.applyZoom(this.view.zoom + (this.zoomTarget - this.view.zoom) * (1 - Math.exp(-dt / 90)));
      busy = true;
    }
    if (this.mix < 1) {
      this.mix = Math.min(1, (time - this.mixStarted) / CROSSFADE_MS);
      busy = true;
    }
    if (performance.now() < this.fadeUntil) busy = true;

    this.draw();
    if (busy || this.drag || this.pinch) this.request();
    else this.running = false;
  };

  private draw() {
    const gl = this.gl;
    if (this.mipsDirty) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.atlas);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.mipsDirty = false;
    }
    const u = this.uniforms;
    gl.uniform2f(u.uRes!, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.uSize!, this.size.w, this.size.h);
    gl.uniform3f(u.uView!, this.view.x, this.view.y, this.view.zoom);
    gl.uniform1f(u.uBend!, this.bend);
    gl.uniform4i(u.uA!, this.layoutA.count, this.layoutA.cols, this.layoutA.rows, this.layoutA.step);
    gl.uniform4i(u.uB!, this.layoutB.count, this.layoutB.cols, this.layoutB.rows, this.layoutB.step);
    gl.uniform2i(u.uLoop!, this.layoutA.loop ? 1 : 0, this.layoutB.loop ? 1 : 0);
    gl.uniform1f(u.uMix!, this.mix);
    gl.uniform1f(u.uTime!, this.now());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (process.env.NODE_ENV !== "production") {
      // Readouts for the browser tests (development builds only): where the view is, and which photo is in the middle.
      this.canvas.dataset.view = `${Math.round(this.view.x)},${Math.round(this.view.y)},${this.view.zoom.toFixed(3)}`;
      this.canvas.dataset.centerId = this.pickCenter() ?? "";
    }
  }

  // ── Fingers, mouse and wheel ─────────────────────────────────────────────────────────────────────────────────

  private local(event: PointerEvent | WheelEvent): Pointer {
    const box = this.canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  private markUsed() {
    if (this.used) return;
    this.used = true;
    this.host.onFirstUse();
  }

  private onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    this.canvas.setPointerCapture(event.pointerId);
    const point = this.local(event);
    this.pointers.set(event.pointerId, point);
    this.velocity = { x: 0, y: 0 };
    this.zoomTarget = this.view.zoom;
    if (this.pointers.size === 1) {
      this.drag = { world: screenToWorld(point.x, point.y, this.view, this.size, this.bend), startX: point.x, startY: point.y, startedAt: performance.now(), moved: 0, samples: [{ t: performance.now(), x: this.view.x, y: this.view.y }] };
      this.canvas.style.cursor = "grabbing";
    } else if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()] as [Pointer, Pointer];
      this.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y) };
      this.drag = null;
    }
    this.request();
  };

  private onPointerMove = (event: PointerEvent) => {
    if (!this.pointers.has(event.pointerId)) return;
    const point = this.local(event);
    this.pointers.set(event.pointerId, point);

    if (this.pinch && this.pointers.size >= 2) {
      const [a, b] = [...this.pointers.values()] as [Pointer, Pointer];
      const distance = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const centre = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this.anchor = centre;
      this.markUsed();
      const before = screenToWorld(centre.x, centre.y, this.view, this.size, this.bend);
      const zoom = clampZoom(this.view.zoom * (distance / this.pinch.distance));
      this.view = clampToGrid(viewWithPointAt(before, centre.x, centre.y, zoom, this.size, this.bend), this.layoutB);
      this.zoomTarget = this.view.zoom;
      this.pinch.distance = distance;
      this.host.onZoom(this.view.zoom);
      return;
    }
    if (!this.drag) return;
    this.drag.moved = Math.max(this.drag.moved, Math.hypot(point.x - this.drag.startX, point.y - this.drag.startY));
    if (this.drag.moved > CLICK_MOVE) this.markUsed();
    // The photo that was under the finger stays under the finger, lens or no lens.
    this.view = clampToGrid(viewWithPointAt(this.drag.world, point.x, point.y, this.view.zoom, this.size, this.bend), this.layoutB);
    const now = performance.now();
    this.drag.samples.push({ t: now, x: this.view.x, y: this.view.y });
    while (this.drag.samples.length > 2 && now - this.drag.samples[0]!.t > 90) this.drag.samples.shift();
  };

  private onPointerUp = (event: PointerEvent) => {
    const point = this.pointers.get(event.pointerId);
    this.pointers.delete(event.pointerId);
    if (this.canvas.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
    this.canvas.style.cursor = "grab";
    if (this.pinch) {
      if (this.pointers.size < 2) this.pinch = null;
      return;
    }
    const drag = this.drag;
    if (!drag || !point) return;
    this.drag = null;
    const duration = performance.now() - drag.startedAt;
    if (event.type === "pointerup" && drag.moved <= CLICK_MOVE && duration < CLICK_MS) {
      this.markUsed();
      const position = pickAt(point.x, point.y, this.view, this.size, this.bend, this.layoutB);
      const id = position === null ? undefined : this.ids[position];
      if (id) this.host.onPick(id);
      return;
    }
    // Let go while moving: glide on in the same direction (not with reduced motion).
    const first = drag.samples[0]!;
    const last = drag.samples[drag.samples.length - 1]!;
    const span = last.t - first.t;
    if (!this.reducedMotion && span > 8 && performance.now() - last.t < 60) {
      this.velocity = { x: (last.x - first.x) / span, y: (last.y - first.y) / span };
      this.request();
    }
  };

  private onWheel = (event: WheelEvent) => {
    event.preventDefault();
    this.markUsed();
    const point = this.local(event);
    this.anchor = point;
    // A trackpad pinch arrives as small wheel steps with ctrlKey; a mouse wheel steps are larger.
    const step = event.ctrlKey ? 0.01 : 0.0016;
    const lines = event.deltaMode === 1 ? 33 : 1;
    this.zoomTarget = clampZoom(this.zoomTarget * Math.exp(-event.deltaY * lines * step));
    if (this.reducedMotion) this.applyZoom(this.zoomTarget);
    this.request();
  };

  private onContextLost = (event: Event) => {
    event.preventDefault();
    this.host.onLost();
  };
}
