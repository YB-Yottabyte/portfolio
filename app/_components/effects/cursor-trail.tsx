"use client";

import { useEffect, useRef } from "react";
import { getSeason, type Season } from "@/app/_lib/season";
import { isOnWords } from "./quiet-zones";
import { SEASON_PAINTERS, SEASON_TINTS, type Particle } from "./season-particles";

type Bit = Particle & { vx: number; vy: number; age: number; life: number; season: Season };

/** Pixels the mouse travels between two bits. */
const SPACING = 15;
const MAX_BITS = 60;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

const SIZE: Record<Season, [number, number]> = {
  winter: [2.6, 4.8],
  spring: [4, 7],
  summer: [1.4, 2.4],
  autumn: [5, 8.5],
};

/**
 * The mouse leaves a short trail of the season: snow, petals, firefly sparks or
 * leaves. Nothing is dropped on words. Mouse only, and off for visitors who
 * prefer reduced motion. Draws only while there is a trail.
 */
export function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let bits: Bit[] = [];
    let last: { x: number; y: number } | null = null;
    let frameId = 0;
    let lastTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drop = (x: number, y: number) => {
      const season = getSeason();
      const tints = SEASON_TINTS[season];
      const floats = season === "summer";
      bits.push({
        x: x + rand(-5, 5),
        y: y + rand(-3, 7),
        vx: rand(-16, 16),
        vy: floats ? rand(-26, -6) : rand(14, 44),
        size: rand(...SIZE[season]),
        depth: rand(0.6, 1),
        // This phase keeps a spark at full glow; the others just vary.
        phase: floats ? Math.PI / 6 : rand(0, Math.PI * 2),
        spin: rand(-2.4, 2.4),
        angle: rand(0, Math.PI * 2),
        tint: tints[Math.floor(Math.random() * tints.length)],
        age: 0,
        life: rand(0.7, 1.2),
        season,
      });
      if (bits.length > MAX_BITS) bits.shift();
    };

    const loop = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const bit of bits) {
        bit.age += dt;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        bit.angle += bit.spin * dt;
        const left = 1 - bit.age / bit.life;
        if (left <= 0) continue;
        ctx.save();
        ctx.globalAlpha = Math.min(1, left * 1.6);
        ctx.translate(bit.x, bit.y);
        ctx.rotate(bit.angle);
        SEASON_PAINTERS[bit.season](ctx, bit, bit.season === "summer" ? 0 : bit.age * 3);
        ctx.restore();
      }
      bits = bits.filter((bit) => bit.age < bit.life);
      frameId = bits.length > 0 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      const { clientX: x, clientY: y, target } = event;
      if (!last) {
        last = { x, y };
        return;
      }
      const distance = Math.hypot(x - last.x, y - last.y);
      if (distance < SPACING) return;
      const from = last;
      last = { x, y };
      // The snowball has its own snow.
      if (document.documentElement.classList.contains("is-rolling-snow")) return;
      if (target instanceof Element && isOnWords(target, x, y)) return;
      const count = Math.min(4, Math.floor(distance / SPACING));
      for (let i = 1; i <= count; i += 1) {
        drop(from.x + ((x - from.x) * i) / count, from.y + ((y - from.y) * i) / count);
      }
      if (!frameId) {
        lastTime = 0;
        frameId = requestAnimationFrame(loop);
      }
    };
    const onLeave = () => {
      last = null;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />;
}
