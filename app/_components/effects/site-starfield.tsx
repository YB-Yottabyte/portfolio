"use client";

import { useEffect, useRef } from "react";
import { getSeason, subscribeSeason } from "@/app/_lib/season";
import { createQuietZones } from "./quiet-zones";
import { createSeasonParticles } from "./season-particles";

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

// White, pale blue, warm orange and gold.
const TINTS = ["245,245,240", "245,245,240", "245,245,240", "150,190,255", "150,190,255", "255,160,95", "180,215,255", "255,214,140"];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Fixed starfield behind every section below the hero: sparse coloured stars
 * that drift across the sky (near ones faster), with small clusters, gentle
 * twinkle, scroll parallax and regular shooting stars, plus a light seasonal
 * layer (snow, petals, fireflies or leaves). Stars and weather fade out
 * around words and cards so the page stays easy to read. Pauses when the tab is hidden, and stays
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
    // The last one is the season on show; earlier ones are fading out.
    let seasons = [{ particles: createSeasonParticles(getSeason()), alpha: 1 }];
    const quiet = createQuietZones();
    let meteors: Meteor[] = [];
    let nextMeteor = rand(1.5, 3);
    let frameId = 0;
    let lastTime = 0;
    let time = 0;
    /** Total travel; each star moves by drift × its depth. */
    let drift = 0;

    const createStars = () => {
      fieldHeight = height * 3;
      const count = Math.round(Math.min(700, Math.max(160, (width * fieldHeight) / 5200)));
      stars = [];
      const addStar = (x: number, y: number, bright: boolean) => {
        const depth = bright ? rand(0.16, 0.26) : rand(0.05, 0.14);
        stars.push({
          x,
          y,
          r: bright ? rand(1.5, 2.5) : rand(0.6, 1.3),
          depth,
          base: bright ? rand(0.85, 1) : rand(0.4, 0.8),
          twinkle: rand(0.5, 2),
          phase: rand(0, Math.PI * 2),
          tint: TINTS[Math.floor(Math.random() * TINTS.length)],
        });
      };
      for (let i = 0; i < count; i += 1) {
        addStar(rand(0, width), rand(0, fieldHeight), Math.random() < 0.2);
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
      quiet.refresh();
      ctx.clearRect(0, 0, width, height);
      const scroll = window.scrollY;

      for (const star of stars) {
        let y = (star.y + (drift * 0.4 - scroll) * star.depth) % fieldHeight;
        if (y < 0) y += fieldHeight;
        if (y > height + 4) continue;
        let x = (star.x - drift * star.depth) % width;
        if (x < 0) x += width;
        const clear = quiet.clearAt(x, y);
        if (clear === 0) continue;
        const flicker = reducedMotion.matches ? 1 : 0.7 + 0.3 * Math.sin(time * star.twinkle + star.phase);
        ctx.fillStyle = `rgba(${star.tint},${star.base * flicker * clear})`;
        if (star.r < 0.9) {
          ctx.fillRect(x, y, star.r * 1.6, star.r * 1.6);
        } else {
          ctx.beginPath();
          ctx.arc(x, y, star.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const meteor of meteors) {
        const fade = Math.min(1, meteor.life * 4, (meteor.maxLife - meteor.life) * 4);
        const speed = Math.hypot(meteor.vx, meteor.vy) || 1;
        const tx = meteor.x - (meteor.vx / speed) * 190;
        const ty = meteor.y - (meteor.vy / speed) * 190;
        const gradient = ctx.createLinearGradient(meteor.x, meteor.y, tx, ty);
        gradient.addColorStop(0, `rgba(243,238,225,${0.95 * fade})`);
        gradient.addColorStop(0.3, `rgba(190,215,255,${0.55 * fade})`);
        gradient.addColorStop(1, "rgba(150,190,255,0)");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }

      for (const layer of seasons) {
        layer.particles.draw(ctx, Math.max(0, layer.alpha), quiet.clearAt);
      }
    };

    const loop = (now: number) => {
      frameId = 0;
      if (document.hidden || reducedMotion.matches) return;
      const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      time += dt;
      drift += dt * 270;
      seasons.forEach((layer, i) => {
        layer.particles.step(dt);
        const change = dt / 0.9;
        layer.alpha = i === seasons.length - 1 ? Math.min(1, layer.alpha + change) : layer.alpha - change;
      });
      seasons = seasons.filter((layer) => layer.alpha > 0);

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
        nextMeteor = rand(3.5, 7);
      }
      for (const meteor of meteors) {
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        meteor.life += dt;
      }
      meteors = meteors.filter((meteor) => meteor.life < meteor.maxLife);

      draw();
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
      if (changed || stars.length === 0) {
        createStars();
        for (const layer of seasons) layer.particles.resize(width, height);
      }
      draw();
    };

    // Parallax still follows scrolling when animation is reduced/paused.
    const onScroll = () => {
      if (!frameId) requestAnimationFrame(draw);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => (reducedMotion.matches ? (stop(), draw()) : start());

    const onSeasonChange = () => {
      const particles = createSeasonParticles(getSeason());
      particles.resize(width, height);
      if (reducedMotion.matches) {
        seasons = [{ particles, alpha: 1 }];
        draw();
      } else {
        // A hair above zero, so the new layer survives the clean-up in the loop.
        seasons.push({ particles, alpha: 0.001 });
      }
    };

    resize();
    start();
    const unsubscribeSeason = subscribeSeason(onSeasonChange);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      stop();
      unsubscribeSeason();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="site-starfield" aria-hidden="true" />;
}
