"use client";

import { useEffect, useRef } from "react";
import { getSeason, subscribeSeason } from "@/app/_lib/season";
import { isOnWords } from "./quiet-zones";

type Bit = { x: number; y: number; vx: number; vy: number; size: number; life: number; gather: boolean };
type Ball = { x: number; y: number; vx: number; vy: number; r: number; age: number; angle: number; held: boolean; bounces: number; };

/** Pressing on any of these does its normal job instead of making a snowball. */
const BUSY = ".hero__menu, .hero__topbar, a, button, input, textarea, select, summary, dialog, article, figure, nav, [role='region']";
const HOLD_MS = 160;
/** Moving further than this before the hold is up means scrolling or selecting. */
const HOLD_SLOP = 8;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Winter extra: press and hold on an empty spot to roll the falling snow into a
 * ball, then let go to drop or throw it. Draws only while a ball is in play.
 */
export function Snowball() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, at: 0 };
    let speckles: { x: number; y: number; r: number }[] = [];
    let ball: Ball | null = null;
    let bits: Bit[] = [];
    let holdTimer = 0;
    let pointerId = -1;
    let frameId = 0;
    let lastTime = 0;

    const burst = () => {
      if (!ball) return;
      const count = Math.round(8 + ball.r * 0.9);
      for (let i = 0; i < count; i += 1) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(40, 130 + ball.r * 5);
        bits.push({
          x: ball.x + Math.cos(angle) * ball.r * 0.5,
          y: ball.y + Math.sin(angle) * ball.r * 0.5,
          vx: Math.cos(angle) * speed + ball.vx * 0.15,
          vy: Math.sin(angle) * speed - rand(60, 200),
          size: rand(1.2, 2 + ball.r * 0.09),
          life: rand(0.6, 1.1),
          gather: false,
        });
      }
      ball = null;
    };

    const step = (dt: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (ball?.held) {
        const follow = Math.min(1, dt * 18);
        const dx = (pointer.x - ball.x) * follow;
        ball.x += dx;
        ball.y += (pointer.y - ball.y) * follow;
        ball.age += dt;
        if (ball.r < 46) ball.r += ((46 - ball.r) / 1.2) * dt;
        ball.angle += dt * 1.6 + dx / ball.r;
        // Snow from all around flies in and packs onto the ball.
        if (ball.age < 4 && Math.random() < dt * 70) {
          const angle = rand(0, Math.PI * 2);
          const distance = ball.r + rand(50, 130);
          bits.push({ x: ball.x + Math.cos(angle) * distance, y: ball.y + Math.sin(angle) * distance, vx: 0, vy: 0, size: rand(1.2, 3), life: 1, gather: true });
        }
      } else if (ball) {
        ball.vy += 1700 * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.angle += (ball.vx / ball.r) * dt;
        if (ball.x < ball.r || ball.x > width - ball.r) burst();
        else if (ball.y > height - ball.r) {
          ball.y = height - ball.r;
          if (ball.vy > 950 || ball.bounces > 0) burst();
          else {
            ball.vy *= -0.35;
            ball.vx *= 0.7;
            ball.bounces += 1;
          }
        }
      }

      for (const bit of bits) {
        if (bit.gather && ball?.held) {
          const dx = ball.x - bit.x;
          const dy = ball.y - bit.y;
          const distance = Math.hypot(dx, dy) || 1;
          // Pull inward with a slight swirl.
          bit.x += ((dx - dy * 0.45) / distance) * 210 * dt;
          bit.y += ((dy + dx * 0.45) / distance) * 210 * dt;
          if (distance < ball.r) bit.life = 0;
        } else {
          bit.vy += 620 * dt;
          bit.x += bit.vx * dt;
          bit.y += bit.vy * dt;
          bit.life -= dt;
        }
      }
      bits = bits.filter((bit) => bit.life > 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const bit of bits) {
        ctx.fillStyle = `rgba(196,214,236,${Math.min(0.9, bit.life * 1.4)})`;
        ctx.beginPath();
        ctx.arc(bit.x, bit.y, bit.size, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!ball) return;
      const { x, y, r } = ball;
      const shade = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      shade.addColorStop(0, "#eef4f8");
      shade.addColorStop(0.6, "#cbdbea");
      shade.addColorStop(1, "#8ea9c8");
      ctx.fillStyle = shade;
      ctx.beginPath();
      // A slightly lumpy edge, so it looks packed by hand.
      for (let i = 0; i <= 40; i += 1) {
        const angle = (i / 40) * Math.PI * 2;
        const lump = r * (1 + 0.022 * Math.sin(angle * 5 + ball.angle * 5) + 0.014 * Math.sin(angle * 9 - ball.angle * 9));
        ctx.lineTo(x + Math.cos(angle) * lump, y + Math.sin(angle) * lump);
      }
      ctx.fill();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ball.angle);
      ctx.fillStyle = "rgba(104,134,172,0.38)";
      for (const speckle of speckles) {
        ctx.beginPath();
        ctx.arc(speckle.x * r, speckle.y * r, speckle.r * r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = lastTime ? Math.min(0.04, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      step(dt);
      draw();
      frameId = ball || bits.length > 0 ? requestAnimationFrame(loop) : 0;
    };

    const begin = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      speckles = Array.from({ length: 24 }, () => {
        const angle = rand(0, Math.PI * 2);
        const distance = Math.sqrt(Math.random()) * 0.86;
        return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, r: rand(0.02, 0.06) };
      });
      // Pressing on a ball that is still around picks it up again.
      const again = ball && Math.hypot(ball.x - pointer.x, ball.y - pointer.y) < ball.r + 12 ? ball : null;
      ball = { x: pointer.x, y: pointer.y, vx: 0, vy: 0, r: 7, angle: 0, ...again, age: 0, held: true, bounces: 0 };
      root.classList.add("is-rolling-snow");
      window.getSelection()?.removeAllRanges();
      if (!frameId) {
        lastTime = 0;
        frameId = requestAnimationFrame(loop);
      }
    };

    const release = () => {
      window.clearTimeout(holdTimer);
      pointerId = -1;
      root.classList.remove("is-rolling-snow");
      if (!ball?.held) return;
      // Holding still before letting go means a drop, not a throw.
      const throwing = performance.now() - pointer.at < 90;
      const limit = (v: number) => Math.max(-1500, Math.min(1500, v));
      ball.held = false;
      ball.vx = throwing ? limit(pointer.vx) : 0;
      ball.vy = throwing ? limit(pointer.vy) : 0;
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary || reducedMotion.matches || getSeason() !== "winter") return;
      if (!(event.target instanceof Element) || event.target.closest(BUSY)) return;
      if (isOnWords(event.target, event.clientX, event.clientY)) return;
      pointerId = event.pointerId;
      Object.assign(pointer, { x: event.clientX, y: event.clientY, vx: 0, vy: 0, at: 0 });
      window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(begin, HOLD_MS);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      if (!ball?.held) {
        if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > HOLD_SLOP) release();
        return;
      }
      const now = performance.now();
      const dt = Math.max(0.008, (now - pointer.at) / 1000);
      if (pointer.at) {
        pointer.vx += ((event.clientX - pointer.x) / dt - pointer.vx) * 0.4;
        pointer.vy += ((event.clientY - pointer.y) / dt - pointer.vy) * 0.4;
      }
      Object.assign(pointer, { x: event.clientX, y: event.clientY, at: now });
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerId === pointerId) release();
    };

    // On touch screens, carry the ball instead of scrolling the page.
    const onTouchMove = (event: TouchEvent) => {
      if (ball?.held && event.cancelable) event.preventDefault();
    };

    const unsubscribeSeason = subscribeSeason(() => {
      release();
      burst();
    });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("blur", release);

    return () => {
      release();
      cancelAnimationFrame(frameId);
      unsubscribeSeason();
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", release);
    };
  }, []);

  return <canvas ref={canvasRef} className="snowball" aria-hidden="true" />;
}
