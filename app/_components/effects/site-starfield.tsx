"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  r: number;
  /** Parallax factor: how much the star moves as you scroll (far = small). */
  depth: number;
  base: number;
  twinkle: number;
  phase: number;
  tint: string;
};

type Meteor = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number };

// White, pale blue, warm orange and a little teal, like a real night sky.
const TINTS = ["245,245,240", "245,245,240", "245,245,240", "245,245,240", "150,190,255", "150,190,255", "255,150,80", "118,199,192"];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Fixed starfield behind every section below the hero: sparse coloured stars
 * with small clusters, gentle twinkle, scroll parallax, and a rare shooting
 * star. Runs at a low frame rate, pauses when the tab is hidden, and stays
 * still for visitors who prefer reduced motion.
 */
export function SiteStarfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    // The star layer is taller than the screen so parallax can scroll through it.
    let fieldHeight = 0;
    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let nextMeteor = rand(6, 12);
    let frameId = 0;
    let lastTime = 0;
    let lastDraw = 0;
    let time = 0;

    const createStars = () => {
      fieldHeight = height * 3;
      const count = Math.round(Math.min(700, Math.max(160, (width * fieldHeight) / 5200)));
      stars = [];
      const addStar = (x: number, y: number, bright: boolean) => {
        const depth = Math.random() < 0.6 ? rand(0.04, 0.1) : rand(0.12, 0.22);
        stars.push({
          x,
          y,
          r: bright ? rand(1, 1.7) : rand(0.4, 1),
          depth,
          base: bright ? rand(0.7, 1) : rand(0.25, 0.65),
          twinkle: rand(0.5, 2),
          phase: rand(0, Math.PI * 2),
          tint: TINTS[Math.floor(Math.random() * TINTS.length)],
        });
      };
      for (let i = 0; i < count; i += 1) {
        addStar(rand(0, width), rand(0, fieldHeight), Math.random() < 0.08);
      }
      // A few small clusters.
      const clusters = Math.round(fieldHeight / 700);
      for (let c = 0; c < clusters; c += 1) {
        const cx = rand(0, width);
        const cy = rand(0, fieldHeight);
        const n = 5 + Math.floor(Math.random() * 6);
        for (let i = 0; i < n; i += 1) addStar(cx + rand(-28, 28), cy + rand(-22, 22), Math.random() < 0.3);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const scroll = window.scrollY;

      for (const star of stars) {
        let y = (star.y - scroll * star.depth) % fieldHeight;
        if (y < 0) y += fieldHeight;
        if (y > height + 4) continue;
        const flicker = reducedMotion.matches ? 1 : 0.7 + 0.3 * Math.sin(time * star.twinkle + star.phase);
        ctx.fillStyle = `rgba(${star.tint},${star.base * flicker})`;
        if (star.r < 0.9) {
          ctx.fillRect(star.x, y, star.r * 1.6, star.r * 1.6);
        } else {
          ctx.beginPath();
          ctx.arc(star.x, y, star.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const meteor of meteors) {
        const fade = Math.min(1, meteor.life * 4, (meteor.maxLife - meteor.life) * 4);
        const speed = Math.hypot(meteor.vx, meteor.vy) || 1;
        const tx = meteor.x - (meteor.vx / speed) * 110;
        const ty = meteor.y - (meteor.vy / speed) * 110;
        const gradient = ctx.createLinearGradient(meteor.x, meteor.y, tx, ty);
        gradient.addColorStop(0, `rgba(245,245,240,${0.8 * fade})`);
        gradient.addColorStop(1, "rgba(245,245,240,0)");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
    };

    const loop = (now: number) => {
      frameId = 0;
      if (document.hidden || reducedMotion.matches) return;
      const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      time += dt;

      nextMeteor -= dt;
      if (nextMeteor <= 0) {
        const fromRight = Math.random() < 0.6;
        const speed = rand(650, 900);
        const angle = rand(0.35, 0.7);
        meteors.push({
          x: fromRight ? rand(width * 0.4, width) : rand(0, width * 0.6),
          y: rand(-20, height * 0.3),
          vx: Math.cos(angle) * speed * (fromRight ? -1 : 1),
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: rand(0.6, 1),
        });
        nextMeteor = rand(9, 16);
      }
      for (const meteor of meteors) {
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        meteor.life += dt;
      }
      meteors = meteors.filter((meteor) => meteor.life < meteor.maxLife);

      // Twinkle only needs ~24 fps; meteors get every frame while visible.
      if (meteors.length > 0 || now - lastDraw > 42) {
        lastDraw = now;
        draw();
      }
      frameId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (frameId || document.hidden || reducedMotion.matches) return;
      lastTime = 0;
      frameId = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const changed = Math.abs(window.innerWidth - width) > 40 || Math.abs(window.innerHeight - height) > 120;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (changed || stars.length === 0) createStars();
      draw();
    };

    // Parallax still follows scrolling when animation is reduced/paused.
    const onScroll = () => {
      if (!frameId) requestAnimationFrame(draw);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => (reducedMotion.matches ? (stop(), draw()) : start());

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="site-starfield" aria-hidden="true" />;
}
