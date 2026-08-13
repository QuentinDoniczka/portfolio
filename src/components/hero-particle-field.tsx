"use client";

import { useEffect, useRef } from "react";

/**
 * Particle field (constellation) painted behind the home hero, ported from a pasted "Aether Flow
 * Hero" canvas2D reference. Only the field is kept — free-drifting particles reflecting off the
 * edges, pairs within a radius joined by a segment whose alpha falls off with distance, and a
 * pointer that pushes particles away. The reference's own hero markup, its `framer-motion`
 * entrance and its `lucide-react` icons are not ported and no dependency was added.
 *
 * This layer is decorative and additive: the hero is already a finished black band with legible
 * copy without it (--hero-bg in globals.css). Remove this element from the DOM and the page is
 * plain, never broken — which is what lets the mount gate and any missing 2D context be silent
 * no-ops rather than failure states.
 *
 * The host is addressed by `hostId`, not by `parentElement`: it owns the pointer listeners, the
 * intersection test, the coordinate origin AND the measured box, so wrapping this canvas in a
 * layout <div> must not be able to silently detach any of them. The canvas fills the host as an
 * absolutely positioned child, so the host must be the canvas's positioned ancestor and stay
 * inert itself.
 *
 * ONE RULE HOLDS THIS FILE TOGETHER: the canvas is never an input to its own size. A <canvas> is
 * a replaced element — with `width: auto`, CSS resolves its used width from its intrinsic size
 * (the `width`/`height` content attributes) and IGNORES the over-constrained `right`/`bottom`, so
 * `inset-0` alone does not stretch it the way it stretches a <div>. Feeding its own observed box
 * back into those attributes multiplied it by the device ratio on every notification: a
 * self-amplifying loop that reached a 33 554 432 px document. Hence `size-full` on the element,
 * and the host — never the canvas — as the thing measured and observed.
 */

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Reference density: one particle per 9000 CSS px². Kept, then clamped — the link pass is O(n²),
 * so density and cost are not linear. 1920x800 uncapped gives 170 particles / 14 400 pair tests;
 * a 2560-wide hero would give 300 / 45 000. PARTICLE_CAP holds the worst case at 180 particles,
 * 16 110 pair tests and ~900 stroked segments per frame, whatever the display. Small viewports
 * need no second cap: the same density on a 390x700 hero already lands on ~30 particles.
 */
const PARTICLE_AREA = 9000;
const PARTICLE_CAP = 180;

const PARTICLE_SIZE_MIN = 1;
const PARTICLE_SIZE_SPAN = 2;
const PARTICLE_ALPHA = 0.8;
/** CSS px per second. The reference drifts 0.2 px per *frame*, i.e. 2.4x faster at 144Hz. */
const PARTICLE_DRIFT = 12;

/**
 * A constant, in CSS px. The reference compares a squared distance against `(w/7) * (h/7)` — a
 * product of two dimensions, so the threshold has the wrong unit and silently drifts with the
 * viewport. The alpha ramp is derived from this same constant, so it reaches 0 exactly at the
 * cutoff instead of going negative past the reference's magic 20000.
 */
const LINK_RADIUS = 150;
const LINK_RADIUS_SQ = LINK_RADIUS * LINK_RADIUS;
/** Alpha is quantised so the ~900 segments of a frame index a table instead of each allocating
 *  an `rgb()` string. 32 steps is below the perceptual threshold on a 1px stroke. */
const LINK_ALPHA_STEPS = 32;

const POINTER_RADIUS = 200;
const POINTER_RADIUS_SQ = POINTER_RADIUS * POINTER_RADIUS;
/** CSS px per second at the pointer's centre (reference: 5 px per frame). */
const POINTER_PUSH = 300;

const MAX_DPR = 2;
/**
 * Backstop, not the fix — the fix is that the host is what gets measured and observed. This only
 * guarantees that a future regression of the runaway shape degrades into a canvas that looks
 * wrong, instead of a document scrolling for tens of millions of pixels. 8192 is the texture side
 * most GPUs stop at, and a 4K-wide hero at DPR 2 needs 7680, so it never binds in practice.
 */
const MAX_BACKING_SIDE = 8192;
const TAU = Math.PI * 2;
/** A stalled frame must not poison the integration: cap the step the physics sees. */
const MAX_STEP_S = 0.1;

type Rgb = readonly [number, number, number];

type Palette = {
  particle: Rgb;
  link: Rgb;
  hot: Rgb;
};

/**
 * One keyed source of truth: the CSS variable, its fallback and the role it fills travel together.
 * The previous shape — a vars array, a fallbacks array and a consumer reading `palette[1]` — was
 * joined only by index, so reordering either array painted the links with the particle colour and
 * nothing failed.
 *
 * Fallbacks are used only if a triplet is missing or malformed: the layer must never draw
 * `rgb(NaN…)`.
 */
const PALETTE_SOURCE: Record<keyof Palette, { readonly var: string; readonly fallback: Rgb }> = {
  particle: { var: "--fx-particle-rgb", fallback: [191, 128, 255] },
  link: { var: "--fx-link-rgb", fallback: [200, 150, 255] },
  hot: { var: "--fx-link-hot-rgb", fallback: [255, 255, 255] },
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
};

function readTriplet(style: CSSStyleDeclaration, name: string, fallback: Rgb): Rgb {
  const parts = style.getPropertyValue(name).trim().split(/\s+/).map(Number);

  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) {
    return fallback;
  }

  return [parts[0], parts[1], parts[2]];
}

function readPalette(canvas: HTMLCanvasElement): Palette {
  const style = getComputedStyle(canvas);

  return {
    particle: readTriplet(style, PALETTE_SOURCE.particle.var, PALETTE_SOURCE.particle.fallback),
    link: readTriplet(style, PALETTE_SOURCE.link.var, PALETTE_SOURCE.link.fallback),
    hot: readTriplet(style, PALETTE_SOURCE.hot.var, PALETTE_SOURCE.hot.fallback),
  };
}

function rgbWithAlpha([r, g, b]: Rgb, alpha: number): string {
  return `rgb(${r} ${g} ${b} / ${alpha})`;
}

function buildStrokeTable(color: Rgb): string[] {
  const table: string[] = [];

  for (let step = 0; step < LINK_ALPHA_STEPS; step += 1) {
    table.push(rgbWithAlpha(color, step / (LINK_ALPHA_STEPS - 1)));
  }

  return table;
}

type HeroParticleFieldProps = {
  hostId: string;
};

export function HeroParticleField({ hostId }: HeroParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = document.getElementById(hostId);

    if (!canvas || !host) {
      return;
    }

    // Mount gate. Under `reduce` the effect does not exist: no loop, no listener, no memory.
    if (window.matchMedia(REDUCE_QUERY).matches) {
      return;
    }

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      return;
    }

    let particleFill = "";
    let linkStrokes: string[] = [];
    let hotStrokes: string[] = [];

    const applyPalette = () => {
      const palette = readPalette(canvas);
      particleFill = rgbWithAlpha(palette.particle, PARTICLE_ALPHA);
      linkStrokes = buildStrokeTable(palette.link);
      hotStrokes = buildStrokeTable(palette.hot);
    };

    applyPalette();
    canvas.hidden = false;

    const particles: Particle[] = [];
    const pointer = { x: 0, y: 0, active: false };
    const origin = { x: 0, y: 0 };

    let width = 0;
    let height = 0;

    const spawn = (): Particle => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() * 2 - 1) * PARTICLE_DRIFT,
      vy: (Math.random() * 2 - 1) * PARTICLE_DRIFT,
      size: PARTICLE_SIZE_MIN + Math.random() * PARTICLE_SIZE_SPAN,
    });

    /**
     * Adds or removes particles to reach the target count instead of re-seeding the whole field:
     * the reference calls its `init()` on every resize, which restarts the composition under
     * the visitor on each pixel of a window drag.
     */
    const reconcile = (target: number) => {
      while (particles.length > target) {
        particles.pop();
      }

      while (particles.length < target) {
        particles.push(spawn());
      }

      for (const particle of particles) {
        particle.x = Math.min(Math.max(particle.x, 0), width);
        particle.y = Math.min(Math.max(particle.y, 0), height);
      }
    };

    /**
     * THE HOST'S box, in DOCUMENT coordinates. The canvas fills it exactly (`absolute inset-0
     * size-full` over a padding-box that starts at the host's border edge), so the host answers
     * both questions — where the pointer origin is and how big to draw — without the canvas ever
     * appearing on the right-hand side of its own sizing.
     *
     * Pairing a cached `rect.left` with `event.clientX` is wrong by exactly the scroll offset, and
     * invisible until someone scrolls before moving the mouse. A resize is not the only thing that
     * moves the hero, so this is refreshed on every re-entry as well.
     */
    const readOrigin = (): DOMRect => {
      const rect = host.getBoundingClientRect();

      origin.x = rect.left + window.scrollX;
      origin.y = rect.top + window.scrollY;

      return rect;
    };

    /**
     * One coordinate space throughout: CSS px. The backing store is the only thing that carries
     * the device ratio, applied with `setTransform` — `ctx.scale` multiplies the existing matrix
     * and draws everything at 4x after two resizes.
     *
     * `width`/`height` are derived back from the CLAMPED backing store, so physics, clearRect and
     * paint can never disagree about how big the field is.
     */
    const measure = () => {
      const rect = readOrigin();

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const backingWidth = Math.min(Math.round(rect.width * dpr), MAX_BACKING_SIDE);
      const backingHeight = Math.min(Math.round(rect.height * dpr), MAX_BACKING_SIDE);

      width = backingWidth / dpr;
      height = backingHeight / dpr;

      canvas.width = backingWidth;
      canvas.height = backingHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      reconcile(Math.min(Math.round((width * height) / PARTICLE_AREA), PARTICLE_CAP));
    };

    measure();

    const integrate = (step: number) => {
      for (const particle of particles) {
        if (pointer.active) {
          const px = pointer.x - particle.x;
          const py = pointer.y - particle.y;
          const pd2 = px * px + py * py;

          if (pd2 > 0 && pd2 < POINTER_RADIUS_SQ) {
            const pd = Math.sqrt(pd2);
            const push = ((POINTER_RADIUS - pd) / POINTER_RADIUS) * POINTER_PUSH * step;
            particle.x -= (px / pd) * push;
            particle.y -= (py / pd) * push;
          }
        }

        particle.x += particle.vx * step;
        particle.y += particle.vy * step;

        // Reflect AND clamp: the reference only flips the direction, so a particle pushed past
        // the edge by the pointer keeps flipping every frame and vibrates against the wall.
        if (particle.x <= 0) {
          particle.x = 0;
          particle.vx = Math.abs(particle.vx);
        } else if (particle.x >= width) {
          particle.x = width;
          particle.vx = -Math.abs(particle.vx);
        }

        if (particle.y <= 0) {
          particle.y = 0;
          particle.vy = Math.abs(particle.vy);
        } else if (particle.y >= height) {
          particle.y = height;
          particle.vy = -Math.abs(particle.vy);
        }
      }
    };

    /** Every particle in a single path, so 180 arcs cost one fill instead of 180. */
    const paintParticles = () => {
      ctx.fillStyle = particleFill;
      ctx.beginPath();

      for (const particle of particles) {
        ctx.moveTo(particle.x + particle.size, particle.y);
        ctx.arc(particle.x, particle.y, particle.size, 0, TAU);
      }

      ctx.fill();
    };

    const paintLinks = () => {
      ctx.lineWidth = 1;

      for (let a = 0; a < particles.length; a += 1) {
        const first = particles[a];
        // Explicit presence flag: the reference's `mouse.x && …` treats x === 0 as "no pointer".
        const hx = first.x - pointer.x;
        const hy = first.y - pointer.y;
        const table =
          pointer.active && hx * hx + hy * hy < POINTER_RADIUS_SQ ? hotStrokes : linkStrokes;

        // `b = a + 1`, not the reference's `b = a`, which strokes a zero-length segment each.
        for (let b = a + 1; b < particles.length; b += 1) {
          const second = particles[b];
          const dx = first.x - second.x;
          const dy = first.y - second.y;
          const d2 = dx * dx + dy * dy;

          if (d2 >= LINK_RADIUS_SQ) {
            continue;
          }

          const level = Math.round((1 - d2 / LINK_RADIUS_SQ) * (LINK_ALPHA_STEPS - 1));

          if (level === 0) {
            continue;
          }

          ctx.strokeStyle = table[level];
          ctx.beginPath();
          ctx.moveTo(first.x, first.y);
          ctx.lineTo(second.x, second.y);
          ctx.stroke();
        }
      }
    };

    const draw = (step: number) => {
      ctx.clearRect(0, 0, width, height);
      integrate(step);
      paintParticles();
      paintLinks();
    };

    let loopFrame = 0;
    let revealFrame = 0;
    let last = 0;
    let running = false;
    let onScreen = false;

    const frame = (now: number) => {
      const elapsed = now - last;
      last = now;

      draw(Math.min(elapsed / 1000, MAX_STEP_S));

      loopFrame = requestAnimationFrame(frame);
    };

    const stop = () => {
      if (!running) {
        return;
      }

      running = false;
      cancelAnimationFrame(loopFrame);
    };

    const start = () => {
      if (running || !onScreen || document.hidden) {
        return;
      }

      running = true;
      last = performance.now();
      loopFrame = requestAnimationFrame(frame);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.pageX - origin.x;
      pointer.y = event.pageY - origin.y;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave, { passive: true });

    // THE HOST, never the canvas. `measure()` writes the canvas's `width`/`height` attributes,
    // which are exactly what drives a replaced element's layout size — observing the canvas here
    // closes that circle and the box grows by `dpr` on every notification until the document is
    // tens of millions of pixels tall.
    const sizeObserver = new ResizeObserver(measure);
    sizeObserver.observe(host);

    const screenObserver = new IntersectionObserver((entries) => {
      onScreen = entries.some((entry) => entry.isIntersecting);

      if (onScreen) {
        // The hero can be pushed down the document without ever being resized — a route change
        // restoring a scroll position, an element expanding above it. Re-entry is the moment the
        // pointer origin is about to matter again, so re-read it here too.
        readOrigin();
        start();
      } else {
        stop();
      }
    });
    screenObserver.observe(host);

    const onDocumentVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    const reduceQuery = window.matchMedia(REDUCE_QUERY);
    const onReduceChange = () => {
      if (reduceQuery.matches) {
        stop();
        canvas.hidden = true;
      }
    };

    document.addEventListener("visibilitychange", onDocumentVisibility);
    reduceQuery.addEventListener("change", onReduceChange);

    revealFrame = requestAnimationFrame(() => {
      // Flush the pending unmask so `opacity: 0` is a resolved start value: unhiding and setting
      // the target opacity inside one style recalc fires no transition at all.
      void canvas.offsetWidth;
      canvas.style.opacity = "1";
    });

    return () => {
      stop();
      cancelAnimationFrame(revealFrame);

      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onDocumentVisibility);
      reduceQuery.removeEventListener("change", onReduceChange);

      sizeObserver.disconnect();
      screenObserver.disconnect();

      // Release the backing store and stop there. `loseContext()` is a WebGL idiom; on a 2D
      // canvas it permanently poisons the element, which Strict Mode's mount/unmount/mount
      // turns into a blank hero in development.
      canvas.hidden = true;
      canvas.style.opacity = "";
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [hostId]);

  return (
    <canvas
      ref={canvasRef}
      hidden
      aria-hidden="true"
      // `size-full` is load-bearing, not redundant with `inset-0`: a replaced element resolves its
      // used size from its intrinsic `width`/`height` attributes and drops the over-constrained
      // `right`/`bottom`. Without it the canvas renders at its 300x150 default, whatever the insets.
      className="hero-fx pointer-events-none absolute inset-0 -z-20 size-full opacity-0 transition-opacity duration-(--duration-page) ease-standard"
    />
  );
}
