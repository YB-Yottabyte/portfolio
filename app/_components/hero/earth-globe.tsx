"use client";

import { useEffect, useRef } from "react";
import { LAND_DOTS } from "./land-dots";

type Vec = [number, number, number];

const LIME = [195, 223, 110] as const;
const TEAL = [118, 199, 192] as const;
const rgba = (c: readonly number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

const PERSPECTIVE = 3.4;
/** With perspective, the visible edge sits at this depth and looks this much wider. */
const HORIZON_Z = -1 / PERSPECTIVE;
const LIMB_SCALE = PERSPECTIVE / Math.sqrt(PERSPECTIVE ** 2 - 1);

/** Latitude/longitude → unit sphere (north up, longitude 0 facing the viewer). */
const toSphere = (lat: number, lon: number): Vec => {
  const phi = (lat * Math.PI) / 180;
  const lambda = (lon * Math.PI) / 180;
  return [Math.cos(phi) * Math.sin(lambda), -Math.sin(phi), -Math.cos(phi) * Math.cos(lambda)];
};

const LAND: Vec[] = [];
for (let i = 0; i < LAND_DOTS.length; i += 2) LAND.push(toSphere(LAND_DOTS[i] / 10, LAND_DOTS[i + 1] / 10));

/** Home base, marked on the globe for recruiters. */
const HOME = { point: toSphere(33.42, -111.94), label: "TEMPE, AZ" };

/**
 * Dotted Earth for the hero's right side: continents drawn as a dot grid on a
 * dark globe with a faint atmosphere. Spins slowly, tilts toward the cursor,
 * pauses when off-screen, and holds still for reduced motion.
 */
export function EarthGlobe({
  className,
  showHome = true,
}: {
  className?: string;
  /** Draw the Tempe, AZ marker. */
  showHome?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let size = 0;
    // CSS-pixel size of the canvas box (the drawing space after setTransform).
    let boxWidth = 0;
    let boxHeight = 0;
    let frameId = 0;
    let visible = true;
    let lastTime = 0;
    // Start with the Atlantic facing the viewer.
    let spin = 0.75;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const land = LAND.map(() => [0, 0, 0, 0]);
    const home = [0, 0, 0, 0];
    let labelFont = "monospace";

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = Math.min(rect.width, rect.height);
      boxWidth = rect.width;
      boxHeight = rect.height;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mono = getComputedStyle(root).getPropertyValue("--font-geist-mono").trim();
      labelFont = `600 ${Math.max(11, Math.round(size * 0.03))}px ${mono ? `${mono}, ` : ""}monospace`;
      draw();
    };

    const project = (p: Vec, out: number[], ay: number, ax: number) => {
      const ca = Math.cos(ay);
      const sa = Math.sin(ay);
      const cb = Math.cos(ax);
      const sb = Math.sin(ax);
      const x = p[0] * ca - p[2] * sa;
      let z = p[0] * sa + p[2] * ca;
      const y = p[1] * cb - z * sb;
      z = p[1] * sb + z * cb;
      const s = PERSPECTIVE / (PERSPECTIVE + z);
      const radius = size * 0.42;
      out[0] = size / 2 + x * s * radius;
      out[1] = size / 2 + y * s * radius;
      out[2] = z; // -1 = nearest the viewer, 1 = farthest
      out[3] = s;
    };

    /** 1 on the near side, fading to 0 at the visible edge. */
    const front = (z: number) => Math.max(0, Math.min(1, (HORIZON_Z - z) / 0.42));

    const draw = () => {
      // Clear in CSS pixels: the context is scaled by the pixel ratio, so
      // canvas.width would miss the right and bottom edges when it is below 1
      // (a zoomed-out browser), leaving trails that build into solid bands.
      ctx.clearRect(0, 0, boxWidth, boxHeight);
      if (!size) return;

      const ay = spin + tilt.x * 0.22;
      const ax = 0.32 + tilt.y * 0.24;
      LAND.forEach((p, i) => project(p, land[i], ay, ax));

      const c = size / 2;
      // The outline follows the perspective edge, so no land pokes out past it.
      const r = size * 0.42 * LIMB_SCALE;

      // Atmosphere: a soft glow around the rim plus a solid body that hides the stars behind it.
      const halo = ctx.createRadialGradient(c, c, r * 0.9, c, c, size / 2);
      halo.addColorStop(0, rgba(TEAL, 0.12));
      halo.addColorStop(1, rgba(TEAL, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);
      const body = ctx.createRadialGradient(c - r * 0.35, c - r * 0.35, r * 0.1, c, c, r);
      body.addColorStop(0, "rgb(21,27,25)");
      body.addColorStop(1, "rgb(7,10,10)");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(TEAL, 0.22);
      ctx.lineWidth = 1;
      ctx.stroke();

      // Land dots: the far side shows through faintly for depth.
      for (const p of land) {
        const f = front(p[2]);
        const d = 1.5 * p[3];
        // Dots crowd together near the rim, so they dim toward the edge.
        if (f > 0) {
          ctx.fillStyle = rgba(LIME, 0.12 + f * 0.72);
        } else {
          ctx.fillStyle = rgba(TEAL, 0.07);
        }
        ctx.fillRect(p[0] - d / 2, p[1] - d / 2, d, d);
      }

      // Home marker: a pulsing pin with a label while it faces the viewer.
      project(HOME.point, home, ay, ax);
      const hf = showHome ? front(home[2]) : 0;
      if (hf > 0) {
        const pulse = reducedMotion.matches ? 0.5 : (performance.now() / 1800) % 1;
        ctx.strokeStyle = rgba(LIME, hf * 0.8 * (1 - pulse));
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(home[0], home[1], 3 + pulse * 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = rgba(LIME, hf);
        ctx.shadowColor = rgba(LIME, 0.9);
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(home[0], home[1], 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.font = labelFont;
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0,0,0,0.9)";
        ctx.shadowBlur = 6;
        ctx.fillStyle = rgba([243, 238, 225], hf);
        // Slide the label back near the right edge so it is never cut off.
        const labelX = Math.min(home[0] + 12, boxWidth - ctx.measureText(HOME.label).width - 6);
        ctx.fillText(HOME.label, labelX, home[1] - 18);
        ctx.shadowBlur = 0;
      }
    };

    const step = (dt: number) => {
      spin += 0.0022 * dt;
      tilt.x += (tilt.tx - tilt.x) * 0.025 * dt;
      tilt.y += (tilt.ty - tilt.y) * 0.025 * dt;
    };

    const loop = (time: number) => {
      const dt = lastTime ? Math.min(3, (time - lastTime) / 16.67) : 1;
      lastTime = time;
      step(dt);
      draw();
      frameId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (frameId || reducedMotion.matches || !visible || document.hidden) return;
      lastTime = 0;
      frameId = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      tilt.tx = event.clientX / window.innerWidth - 0.5;
      tilt.ty = event.clientY / window.innerHeight - 0.5;
    };
    const handlePointerLeave = () => {
      tilt.tx = tilt.ty = 0;
    };
    const handleVisibility = () => (document.hidden ? stop() : start());
    const handleMotionChange = () => {
      if (reducedMotion.matches) {
        stop();
        draw();
      } else {
        start();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    intersectionObserver.observe(root);

    resize();
    start();

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotion.addEventListener("change", handleMotionChange);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotion.removeEventListener("change", handleMotionChange);
    };
  }, [showHome]);

  return (
    <div ref={rootRef} className={className} aria-hidden="true">
      <canvas ref={canvasRef} className="hero__globe-canvas" />
    </div>
  );
}
