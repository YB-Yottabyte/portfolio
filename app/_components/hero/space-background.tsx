"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  r: number;
  /** 0 = far, 1 = mid, 2 = near (parallax drift speed). */
  depth: number;
  base: number;
  twinkle: number;
  phase: number;
  tint: string;
};

type Satellite = {
  kind: "classic" | "flat";
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Overall span in px (wing tip to wing tip). */
  size: number;
  angle: number;
  spin: number;
  blink: number;
  alpha: number;
};

/** A "satellite train": a row of small bright dots crossing together. */
type Train = { x: number; y: number; vx: number; vy: number; count: number; gap: number; life: number; maxLife: number };

type Streak = {
  kind: "comet" | "meteor";
  x: number;
  y: number;
  vx: number;
  vy: number;
  tail: number;
  width: number;
  life: number;
  maxLife: number;
};

type Spark = { x: number; y: number; vx: number; vy: number; life: number };

const STAR_TINTS = ["245,245,240", "245,245,240", "245,245,240", "245,245,240", "150,190,255", "150,190,255", "255,150,80", "118,199,192"];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Animated space background for the hero: a twinkling parallax starfield with a
 * faint galaxy band, comets and shooting stars streaking past the skills globe,
 * and satellites (plus the odd satellite train) drifting past.
 * Pauses when off-screen or the tab is hidden;
 * draws a single still frame when the visitor prefers reduced motion.
 */
export function SpaceBackground({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dust = document.createElement("canvas");
    const dustCtx = dust.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let satellites: Satellite[] = [];
    let trains: Train[] = [];
    let nextTrain = 6;
    let streaks: Streak[] = [];
    let sparks: Spark[] = [];
    // Globe centre/radius in canvas coordinates, so comets can aim near it.
    let globe = { x: 0, y: 0, r: 0 };
    let nextComet = 1.2;
    let nextMeteor = 2.5;
    let frameId = 0;
    let visible = true;
    let lastTime = 0;
    let time = 0;

    const measureGlobe = () => {
      const globeEl = canvas.parentElement?.parentElement?.querySelector(".hero__globe");
      const canvasRect = canvas.getBoundingClientRect();
      if (!globeEl) {
        globe = { x: width * 0.72, y: height * 0.52, r: Math.min(width, height) * 0.2 };
        return;
      }
      const rect = globeEl.getBoundingClientRect();
      globe = {
        x: rect.left - canvasRect.left + rect.width / 2,
        y: rect.top - canvasRect.top + rect.height / 2,
        r: rect.width * 0.42,
      };
    };

    const makeSatellite = (anywhere: boolean): Satellite => {
      const near = Math.random() < 0.4;
      const size = near ? rand(34, 52) : rand(18, 28);
      const fromRight = Math.random() < 0.5;
      return {
        kind: Math.random() < 0.5 ? "classic" : "flat",
        x: anywhere ? rand(0, width) : fromRight ? width + size : -size,
        y: rand(height * 0.06, height * 0.94),
        vx: (fromRight ? -1 : 1) * rand(near ? 16 : 8, near ? 30 : 16),
        vy: rand(-6, 6),
        size,
        angle: rand(-0.6, 0.6),
        spin: rand(-0.08, 0.08),
        blink: rand(0, 3),
        alpha: near ? 1 : 0.75,
      };
    };

    const buildDust = () => {
      if (!dustCtx) return;
      dust.width = Math.round(width * dpr);
      dust.height = Math.round(height * dpr);
      dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dustCtx.clearRect(0, 0, width, height);

      // Faint galaxy band running diagonally behind everything.
      dustCtx.save();
      dustCtx.translate(width / 2, height / 2);
      dustCtx.rotate(-0.42);
      const band = dustCtx.createLinearGradient(0, -height * 0.32, 0, height * 0.32);
      band.addColorStop(0, "rgba(118,199,192,0)");
      band.addColorStop(0.5, "rgba(150,190,200,0.06)");
      band.addColorStop(1, "rgba(118,199,192,0)");
      dustCtx.fillStyle = band;
      dustCtx.fillRect(-width, -height * 0.32, width * 2, height * 0.64);
      dustCtx.restore();

      // Thousands of tiny static stars, denser along the band.
      const count = Math.round((width * height) / 700);
      for (let i = 0; i < count; i += 1) {
        let x: number;
        let y: number;
        if (Math.random() < 0.55) {
          const t = rand(-1, 1);
          const spread = (Math.random() + Math.random() - 1) * height * 0.22;
          x = width / 2 + t * width * 0.75 + spread * Math.sin(0.42);
          y = height / 2 - t * width * 0.75 * Math.tan(0.42) * 0.9 + spread * Math.cos(0.42);
        } else {
          x = rand(0, width);
          y = rand(0, height);
        }
        dustCtx.fillStyle = `rgba(243,238,225,${rand(0.08, 0.32)})`;
        dustCtx.fillRect(x, y, rand(0.4, 1.1), rand(0.4, 1.1));
      }
    };

    const createScene = () => {
      const area = width * height;
      const starCount = Math.round(Math.min(420, Math.max(120, area / 2600)));
      stars = Array.from({ length: starCount }, () => {
        const depth = Math.random() < 0.55 ? 0 : Math.random() < 0.7 ? 1 : 2;
        return {
          x: rand(0, width),
          y: rand(0, height),
          r: depth === 2 ? rand(1.1, 1.9) : depth === 1 ? rand(0.7, 1.2) : rand(0.35, 0.8),
          depth,
          base: depth === 2 ? rand(0.65, 1) : rand(0.3, 0.75),
          twinkle: rand(0.6, 2.4),
          phase: rand(0, Math.PI * 2),
          tint: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
        };
      });
      const satelliteCount = width < 768 ? 2 : 4;
      satellites = Array.from({ length: satelliteCount }, () => makeSatellite(true));
      trains = [];
      streaks = [];
      sparks = [];
      buildDust();
    };

    const spawnStreak = (kind: Streak["kind"]) => {
      // Comets usually aim to pass close to the globe; meteors fly anywhere.
      const aimAtGlobe = kind === "comet" && Math.random() < 0.7;
      const target = aimAtGlobe
        ? {
            x: globe.x + rand(-1.3, 1.3) * globe.r,
            y: globe.y + rand(-1.1, 1.1) * globe.r,
          }
        : { x: rand(width * 0.15, width * 0.95), y: rand(height * 0.15, height * 0.85) };
      const fromRight = Math.random() < 0.65;
      const start = {
        x: fromRight ? rand(width * 0.55, width * 1.15) : rand(-width * 0.15, width * 0.4),
        y: -40,
      };
      if (Math.random() < 0.35) {
        start.x = fromRight ? width + 40 : -40;
        start.y = rand(-40, height * 0.35);
      }
      const dx = target.x - start.x;
      const dy = target.y - start.y;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = kind === "comet" ? rand(260, 420) : rand(700, 1000);
      const travel = Math.hypot(width, height) * 1.4;
      streaks.push({
        kind,
        x: start.x,
        y: start.y,
        vx: (dx / dist) * speed,
        vy: (dy / dist) * speed,
        tail: kind === "comet" ? rand(150, 260) : rand(70, 130),
        width: kind === "comet" ? rand(2.2, 3.4) : rand(0.9, 1.4),
        life: 0,
        maxLife: travel / speed,
      });
    };

    const drawStars = () => {
      for (const star of stars) {
        const flicker = 0.65 + 0.35 * Math.sin(time * star.twinkle + star.phase);
        const alpha = star.base * flicker;
        ctx.fillStyle = `rgba(${star.tint},${alpha})`;
        if (star.r < 0.9) {
          ctx.fillRect(star.x, star.y, star.r * 1.6, star.r * 1.6);
        } else {
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
          ctx.fill();
          if (star.depth === 2 && flicker > 0.85) {
            // Brightest stars get a small cross-shaped glint.
            ctx.strokeStyle = `rgba(${star.tint},${alpha * 0.35})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(star.x - star.r * 3.5, star.y);
            ctx.lineTo(star.x + star.r * 3.5, star.y);
            ctx.moveTo(star.x, star.y - star.r * 3.5);
            ctx.lineTo(star.x, star.y + star.r * 3.5);
            ctx.stroke();
          }
        }
      }
    };

    const drawPanel = (x: number, y: number, w: number, h: number) => {
      // Solar array: deep blue cells with a fine grid and a lit edge.
      const panel = ctx.createLinearGradient(x, y, x + w, y + h);
      panel.addColorStop(0, "#2a4f8f");
      panel.addColorStop(0.5, "#16305e");
      panel.addColorStop(1, "#0d1d3a");
      ctx.fillStyle = panel;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(160,190,255,0.35)";
      ctx.lineWidth = 0.5;
      const cells = Math.max(2, Math.round(w / 5));
      ctx.beginPath();
      for (let i = 1; i < cells; i += 1) {
        ctx.moveTo(x + (w / cells) * i, y);
        ctx.lineTo(x + (w / cells) * i, y + h);
      }
      ctx.moveTo(x, y + h / 2);
      ctx.lineTo(x + w, y + h / 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(200,220,255,0.55)";
      ctx.strokeRect(x, y, w, h);
    };

    const drawSatellite = (sat: Satellite) => {
      const s = sat.size;
      ctx.save();
      ctx.translate(sat.x, sat.y);
      ctx.rotate(sat.angle);
      ctx.globalAlpha = sat.alpha;

      if (sat.kind === "classic") {
        // Gold-foil body, two solar wings on booms, and a small dish.
        const wingW = s * 0.36;
        const wingH = s * 0.2;
        const bodyW = s * 0.2;
        const bodyH = s * 0.26;
        ctx.strokeStyle = "rgba(200,200,190,0.7)";
        ctx.lineWidth = Math.max(0.8, s * 0.025);
        ctx.beginPath();
        ctx.moveTo(-s / 2 + wingW, 0);
        ctx.lineTo(s / 2 - wingW, 0);
        ctx.stroke();
        drawPanel(-s / 2, -wingH / 2, wingW, wingH);
        drawPanel(s / 2 - wingW, -wingH / 2, wingW, wingH);
        const foil = ctx.createLinearGradient(-bodyW / 2, -bodyH / 2, bodyW / 2, bodyH / 2);
        foil.addColorStop(0, "#f2d27a");
        foil.addColorStop(0.5, "#b8862f");
        foil.addColorStop(1, "#6e4c17");
        ctx.fillStyle = foil;
        ctx.fillRect(-bodyW / 2, -bodyH / 2, bodyW, bodyH);
        // Dish on top.
        ctx.beginPath();
        ctx.moveTo(0, -bodyH / 2);
        ctx.lineTo(0, -bodyH / 2 - s * 0.08);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -bodyH / 2 - s * 0.1, s * 0.08, s * 0.035, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#d9dbd6";
        ctx.fill();
      } else {
        // Flat-panel satellite (Starlink style): slim chassis + one long array.
        const chassisW = s * 0.3;
        const chassisH = s * 0.12;
        const arrayW = s * 0.62;
        const arrayH = s * 0.18;
        const chassis = ctx.createLinearGradient(0, -chassisH / 2, 0, chassisH / 2);
        chassis.addColorStop(0, "#e6e8e4");
        chassis.addColorStop(1, "#7d827e");
        ctx.fillStyle = chassis;
        ctx.fillRect(-s / 2, -chassisH / 2, chassisW, chassisH);
        ctx.strokeStyle = "rgba(200,200,190,0.7)";
        ctx.lineWidth = Math.max(0.8, s * 0.02);
        ctx.beginPath();
        ctx.moveTo(-s / 2 + chassisW, 0);
        ctx.lineTo(s / 2 - arrayW, 0);
        ctx.stroke();
        drawPanel(s / 2 - arrayW, -arrayH / 2, arrayW, arrayH);
      }

      // Blinking navigation light.
      const on = Math.sin(time * 3 + sat.blink) > 0.6;
      if (on) {
        const lx = sat.kind === "classic" ? 0 : -s / 2;
        const glow = ctx.createRadialGradient(lx, 0, 0, lx, 0, 6);
        glow.addColorStop(0, "rgba(255,90,70,0.95)");
        glow.addColorStop(1, "rgba(255,90,70,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, 0, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawTrain = (train: Train) => {
      const fade = Math.min(1, train.life * 1.5, (train.maxLife - train.life) * 1.5);
      const speed = Math.hypot(train.vx, train.vy) || 1;
      for (let i = 0; i < train.count; i += 1) {
        const x = train.x - (train.vx / speed) * train.gap * i;
        const y = train.y - (train.vy / speed) * train.gap * i;
        ctx.fillStyle = `rgba(245,245,240,${0.85 * fade})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawStreak = (streak: Streak) => {
      const speed = Math.hypot(streak.vx, streak.vy) || 1;
      const ux = streak.vx / speed;
      const uy = streak.vy / speed;
      // Fade in at the start and out at the end of the flight.
      const fade = Math.min(1, streak.life * 3, (streak.maxLife - streak.life) * 2);
      const tailX = streak.x - ux * streak.tail;
      const tailY = streak.y - uy * streak.tail;
      const nx = -uy;
      const ny = ux;

      const gradient = ctx.createLinearGradient(streak.x, streak.y, tailX, tailY);
      if (streak.kind === "comet") {
        gradient.addColorStop(0, `rgba(243,238,225,${0.9 * fade})`);
        gradient.addColorStop(0.25, `rgba(195,223,110,${0.45 * fade})`);
        gradient.addColorStop(1, "rgba(118,199,192,0)");
      } else {
        gradient.addColorStop(0, `rgba(243,238,225,${0.85 * fade})`);
        gradient.addColorStop(1, "rgba(243,238,225,0)");
      }

      // Tapered tail: wide at the head, a point at the end.
      ctx.beginPath();
      ctx.moveTo(streak.x + nx * streak.width, streak.y + ny * streak.width);
      ctx.lineTo(tailX, tailY);
      ctx.lineTo(streak.x - nx * streak.width, streak.y - ny * streak.width);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      if (streak.kind === "comet") {
        const glow = ctx.createRadialGradient(streak.x, streak.y, 0, streak.x, streak.y, 16);
        glow.addColorStop(0, `rgba(243,238,225,${fade})`);
        glow.addColorStop(0.3, `rgba(195,223,110,${0.5 * fade})`);
        glow.addColorStop(1, "rgba(195,223,110,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(streak.x, streak.y, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (dust.width) ctx.drawImage(dust, 0, 0, width, height);
      drawStars();
      for (const train of trains) drawTrain(train);
      for (const sat of satellites) drawSatellite(sat);
      for (const spark of sparks) {
        ctx.fillStyle = `rgba(195,223,110,${Math.max(0, spark.life) * 0.8})`;
        ctx.fillRect(spark.x, spark.y, 1.4, 1.4);
      }
      for (const streak of streaks) drawStreak(streak);
    };

    const step = (dt: number) => {
      time += dt;

      for (const star of stars) {
        star.x -= (star.depth + 1) * 1.6 * dt;
        if (star.x < -2) star.x = width + 2;
      }

      satellites = satellites.map((sat) => {
        sat.x += sat.vx * dt;
        sat.y += sat.vy * dt;
        sat.angle += sat.spin * dt;
        const out = sat.x < -sat.size * 1.5 || sat.x > width + sat.size * 1.5;
        return out ? makeSatellite(false) : sat;
      });

      nextTrain -= dt;
      if (nextTrain <= 0) {
        const fromLeft = Math.random() < 0.5;
        const speed = rand(45, 70);
        const angle = rand(-0.35, 0.35);
        const travel = width * 1.4;
        trains.push({
          x: fromLeft ? -20 : width + 20,
          y: rand(height * 0.1, height * 0.5),
          vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
          vy: Math.sin(angle) * speed,
          count: 10 + Math.floor(Math.random() * 8),
          gap: rand(12, 18),
          life: 0,
          maxLife: travel / speed,
        });
        nextTrain = rand(22, 35);
      }
      for (const train of trains) {
        train.x += train.vx * dt;
        train.y += train.vy * dt;
        train.life += dt;
      }
      trains = trains.filter((train) => train.life < train.maxLife);

      nextComet -= dt;
      nextMeteor -= dt;
      if (nextComet <= 0) {
        spawnStreak("comet");
        nextComet = rand(4.5, 8);
      }
      if (nextMeteor <= 0) {
        spawnStreak("meteor");
        nextMeteor = rand(2.2, 5);
      }

      for (const streak of streaks) {
        streak.x += streak.vx * dt;
        streak.y += streak.vy * dt;
        streak.life += dt;
        if (streak.kind === "comet" && Math.random() < 0.6) {
          sparks.push({
            x: streak.x + rand(-2, 2),
            y: streak.y + rand(-2, 2),
            vx: -streak.vx * 0.05 + rand(-12, 12),
            vy: -streak.vy * 0.05 + rand(-12, 12),
            life: 1,
          });
        }
      }
      streaks = streaks.filter((streak) => streak.life < streak.maxLife);

      for (const spark of sparks) {
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.life -= dt * 1.6;
      }
      sparks = sparks.filter((spark) => spark.life > 0);
    };

    const loop = (now: number) => {
      frameId = 0;
      if (!visible || document.hidden || reducedMotion.matches) return;
      // Real elapsed time, capped so a throttled tab doesn't jump.
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      step(dt);
      draw();
      frameId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (frameId || !visible || document.hidden || reducedMotion.matches) return;
      lastTime = 0;
      frameId = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const drawStill = () => {
      // Reduced motion: one calm frame with a single comet near the globe.
      streaks = [];
      sparks = [];
      spawnStreak("comet");
      const comet = streaks[0];
      if (comet) comet.life = comet.maxLife * 0.45;
      if (comet) {
        comet.x += comet.vx * comet.maxLife * 0.45;
        comet.y += comet.vy * comet.maxLife * 0.45;
      }
      draw();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const changed = Math.abs(rect.width - width) > 40 || Math.abs(rect.height - height) > 40;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureGlobe();
      if (changed || stars.length === 0) createScene();
      else buildDust();
      if (reducedMotion.matches) drawStill();
      else draw();
    };

    const onMotionChange = () => {
      if (reducedMotion.matches) {
        stop();
        drawStill();
      } else {
        start();
      }
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);
    resize();
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
