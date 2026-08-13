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
 * plain, never broken — which is what lets the mount gate, the governor and any missing 2D
 * context be silent no-ops rather than failure states.
 *
 * The host is addressed by `hostId`, not by `parentElement`: it owns the pointer listeners, the
 * intersection test and the coordinate origin, so wrapping this canvas in a layout <div> must not
 * be able to silently detach all three. The canvas still fills the host as an `absolute inset-0`
 * child, so the host must be the canvas's positioned ancestor and stay inert itself.
 */

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const COMPACT_QUERY = "(width < 48rem)";

/**
 * Reference density: one particle per 9000 CSS px². Kept, then clamped — the link pass is O(n²),
 * so density and cost are not linear. 1920x800 uncapped gives 170 particles / 14 400 pair tests;
 * a 2560-wide hero would give 300 / 45 000. PARTICLE_CAP holds the worst case at 180 particles,
 * 16 110 pair tests and ~900 stroked segments per frame, whatever the display.
 */
const PARTICLE_AREA = 9000;
const PARTICLE_CAP = 180;
/**
 * Below 48rem the same density lands on a phone GPU with a hero barely a third of the area, so
 * the pair count per painted pixel doubles for a field nobody can spread out. Pointer repulsion
 * still runs there — a touch drag emits `pointermove` — it is the budget that halves, not the
 * interaction.
 */
const PARTICLE_CAP_COMPACT = 70;
/** The governor's single degradation step never goes under this. */
const PARTICLE_CAP_FLOOR = 40;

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
const TAU = Math.PI * 2;
/** A stalled frame must not poison the integration: cap the step the physics sees. */
const MAX_STEP_S = 0.1;

/** Frames skipped before sampling: first paint, JIT and font swap are not representative. */
const GOVERNOR_WARMUP_FRAMES = 20;
/** Odd, so `sort()[length >> 1]` is a true median rather than a lower mid-point. */
const GOVERNOR_SAMPLE = 61;
/**
 * Budget for THIS LAYER'S WORK, not for the frame interval. Sampling `now - last` measures how
 * often rAF fires, which a 30Hz panel, Low Power Mode, a throttled compositor, an occluded
 * window or a remote session all cap independently of us — a median near 33ms would then retire
 * a field that costs nothing, permanently, on hardware that is not struggling. Timing `draw`
 * itself asks the only question the governor can act on: is our own cost the problem? 8ms leaves
 * the rest of a 16.7ms frame to the compositor and to everything else on the page.
 */
const GOVERNOR_BUDGET_MS = 8;
/** Cutting density by root 2 halves the particles and quarters the pair tests — the dominant
 *  cost. Cutting DPR would remove zero pair tests: this family is stroke-bound, not fill-bound. */
const DENSITY_CUT = Math.SQRT2;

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

    // Unmask BEFORE measuring: an element in `display: none` reports a 0x0 rect, and sizing the
    // drawing buffer from it gives a permanently blank canvas.
    canvas.hidden = false;

    const compactQuery = window.matchMedia(COMPACT_QUERY);
    const particles: Particle[] = [];
    const pointer = { x: 0, y: 0, active: false };
    const origin = { x: 0, y: 0 };

    let width = 0;
    let height = 0;
    let degraded = false;

    /** Derived, never stored: a session degraded on a wide viewport must still drop to the
     *  compact budget when the window narrows, and vice versa. */
    const currentCap = () => {
      const base = compactQuery.matches ? PARTICLE_CAP_COMPACT : PARTICLE_CAP;

      return degraded ? Math.max(Math.round(base / DENSITY_CUT), PARTICLE_CAP_FLOOR) : base;
    };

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
     * The pointer origin, in DOCUMENT coordinates. Pairing a cached `rect.left` with
     * `event.clientX` is wrong by exactly the scroll offset, and invisible until someone scrolls
     * before moving the mouse. A resize is not the only thing that moves the hero, so this is
     * refreshed on every re-entry as well.
     */
    const readOrigin = (): DOMRect => {
      const rect = canvas.getBoundingClientRect();

      origin.x = rect.left + window.scrollX;
      origin.y = rect.top + window.scrollY;

      return rect;
    };

    /**
     * One coordinate space throughout: CSS px. The backing store is the only thing that carries
     * the device ratio, applied with `setTransform` — `ctx.scale` multiplies the existing matrix
     * and draws everything at 4x after two resizes.
     */
    const measure = () => {
      const rect = readOrigin();

      width = rect.width;
      height = rect.height;

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      reconcile(Math.min(Math.round((width * height) / PARTICLE_AREA), currentCap()));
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
    let frames = 0;
    let running = false;
    let onScreen = false;
    let settled = false;
    let retired = false;
    const samples: number[] = [];

    const stop = () => {
      if (!running) {
        return;
      }

      running = false;
      cancelAnimationFrame(loopFrame);
    };

    const start = () => {
      if (running || retired || !onScreen || document.hidden) {
        return;
      }

      running = true;
      last = performance.now();
      // A resume is not a measurement: a pause always costs one long frame.
      frames = 0;
      samples.length = 0;
      loopFrame = requestAnimationFrame(frame);
    };

    const hide = () => {
      canvas.hidden = true;
    };

    /** Terminal, deliberate, and never reached by a single slow frame — see the governor below.
     *  `transitionend` rather than a mirrored timeout: --duration-page collapses to 1ms under
     *  `prefers-reduced-motion`, and a hardcoded 450ms would then hold a fully transparent canvas
     *  in the layout for 449ms of nothing. */
    const retire = () => {
      if (retired) {
        return;
      }

      stop();
      retired = true;
      canvas.addEventListener("transitionend", hide, { once: true });
      canvas.style.opacity = "0";
    };

    function frame(now: number) {
      const elapsed = now - last;
      last = now;

      const startedAt = performance.now();
      draw(Math.min(elapsed / 1000, MAX_STEP_S));
      const cost = performance.now() - startedAt;

      frames += 1;

      if (!settled && frames > GOVERNOR_WARMUP_FRAMES) {
        samples.push(cost);

        if (samples.length >= GOVERNOR_SAMPLE) {
          // Median, not mean: one stalled frame (a tab switch, a dev-server rebuild) must not
          // decide anything. It also takes a second failing window to retire, never the first.
          const median = [...samples].sort((a, b) => a - b)[samples.length >> 1];
          samples.length = 0;

          if (median <= GOVERNOR_BUDGET_MS) {
            settled = true;
          } else if (!degraded) {
            degraded = true;
            measure();
          } else {
            retire();
            return;
          }
        }
      }

      loopFrame = requestAnimationFrame(frame);
    }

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

    const sizeObserver = new ResizeObserver(measure);
    sizeObserver.observe(canvas);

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

    const onCompactChange = () => {
      measure();
    };

    const reduceQuery = window.matchMedia(REDUCE_QUERY);
    const onReduceChange = () => {
      if (reduceQuery.matches) {
        retire();
      }
    };

    document.addEventListener("visibilitychange", onDocumentVisibility);
    compactQuery.addEventListener("change", onCompactChange);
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

      canvas.removeEventListener("transitionend", hide);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onDocumentVisibility);
      compactQuery.removeEventListener("change", onCompactChange);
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
      className="hero-fx pointer-events-none absolute inset-0 -z-20 opacity-0 transition-opacity duration-(--duration-page) ease-standard"
    />
  );
}
