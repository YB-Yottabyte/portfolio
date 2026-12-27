import type { Season } from "@/app/_lib/season";

export type Particle = {
  x: number;
  y: number;
  size: number;
  /** 0 = far, 1 = near: nearer ones are bigger, faster and clearer. */
  depth: number;
  phase: number;
  spin: number;
  angle: number;
  tint: string;
};

export const SEASON_TINTS: Record<Season, string[]> = {
  winter: ["190,210,236", "172,197,230", "210,224,240"],
  spring: ["240,170,190", "246,196,208", "228,150,180"],
  summer: ["195,223,110", "240,206,110", "195,223,110"],
  autumn: ["226,138,62", "206,96,52", "232,176,84"],
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const MARGIN = 24;

type Painter = (ctx: CanvasRenderingContext2D, p: Particle, time: number) => void;

const drawSnow: Painter = (ctx, p) => {
  // Small soft flecks: two overlapping dabs, so no two look quite the same.
  ctx.fillStyle = `rgba(${p.tint},${0.45 + p.depth * 0.45})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.size, p.size * 0.72, 0, 0, Math.PI * 2);
  ctx.ellipse(p.size * 0.5, p.size * 0.35, p.size * 0.6, p.size * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
};

const drawPetal: Painter = (ctx, p, time) => {
  // Squash with a slow wobble so petals look like they turn over.
  ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(time * 0.9 + p.phase)));
  ctx.fillStyle = `rgba(${p.tint},${0.4 + p.depth * 0.4})`;
  ctx.beginPath();
  ctx.moveTo(-p.size, 0);
  ctx.bezierCurveTo(-p.size * 0.5, -p.size * 0.9, p.size * 0.7, -p.size * 0.8, p.size * 0.9, -p.size * 0.18);
  ctx.lineTo(p.size * 0.68, 0);
  ctx.lineTo(p.size * 0.9, p.size * 0.18);
  ctx.bezierCurveTo(p.size * 0.7, p.size * 0.8, -p.size * 0.5, p.size * 0.9, -p.size, 0);
  ctx.fill();
};

const drawFirefly: Painter = (ctx, p, time) => {
  const glow = Math.max(0, Math.sin(time * (0.8 + p.depth * 0.6) + p.phase * 3)) ** 1.5;
  const radius = p.size * 6;
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  halo.addColorStop(0, `rgba(${p.tint},${0.55 * glow})`);
  halo.addColorStop(1, `rgba(${p.tint},0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.fillStyle = `rgba(${p.tint},${0.18 + 0.8 * glow})`;
  ctx.beginPath();
  ctx.arc(0, 0, p.size, 0, Math.PI * 2);
  ctx.fill();
};

const drawLeaf: Painter = (ctx, p, time) => {
  const alpha = 0.6 + p.depth * 0.35;
  ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(time * 0.8 + p.phase)));
  ctx.fillStyle = `rgba(${p.tint},${alpha})`;
  ctx.beginPath();
  ctx.moveTo(-p.size, 0);
  ctx.quadraticCurveTo(-p.size * 0.1, -p.size * 0.95, p.size, 0);
  ctx.quadraticCurveTo(-p.size * 0.1, p.size * 0.95, -p.size, 0);
  ctx.fill();
  ctx.strokeStyle = `rgba(70,30,12,${alpha})`;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-p.size * 1.35, 0);
  ctx.lineTo(p.size * 0.7, 0);
  ctx.stroke();
};

/** Draws one bit of the season at the canvas origin. */
export const SEASON_PAINTERS: Record<Season, Painter> = {
  winter: drawSnow,
  spring: drawPetal,
  summer: drawFirefly,
  autumn: drawLeaf,
};

/** Snow, petals, fireflies or leaves, drawn on top of the starfield. */
export function createSeasonParticles(season: Season) {
  let particles: Particle[] = [];
  let width = 0;
  let height = 0;
  let time = 0;

  const resize = (nextWidth: number, nextHeight: number) => {
    width = nextWidth;
    height = nextHeight;
    const perParticle = { winter: 11000, spring: 30000, summer: 22000, autumn: 25000 }[season];
    const count = Math.round(Math.min(130, Math.max(14, (width * height) / perParticle)));
    particles = Array.from({ length: count }, () => {
      const depth = Math.random() ** 1.6;
      return {
        x: rand(0, width),
        y: rand(-MARGIN, height + MARGIN),
        size: { winter: 1.1 + depth * 2.3, spring: 4 + depth * 5.5, summer: 1.6 + depth * 1.8, autumn: 6 + depth * 7 }[season],
        depth,
        phase: rand(0, Math.PI * 2),
        spin: rand(-0.9, 0.9),
        angle: rand(0, Math.PI * 2),
        tint: SEASON_TINTS[season][Math.floor(Math.random() * 3)],
      };
    });
  };

  const step = (dt: number) => {
    time += dt;
    for (const p of particles) {
      const sway = Math.sin(time * 0.8 + p.phase);
      if (season === "summer") {
        // Fireflies wander instead of falling.
        p.x += Math.cos(time * 0.5 + p.phase) * (10 + p.depth * 16) * dt;
        p.y += Math.sin(time * 0.7 + p.phase * 2) * (8 + p.depth * 14) * dt - 4 * dt;
      } else {
        p.x += (sway * 16 - (season === "winter" ? 7 : 16)) * dt;
        p.y += (season === "winter" ? 24 + p.depth * 44 : 20 + p.depth * 34) * dt;
        p.angle += p.spin * dt;
      }
      if (p.y > height + MARGIN) {
        p.y = -MARGIN;
        p.x = rand(0, width);
      } else if (p.y < -MARGIN) p.y = height + MARGIN;
      if (p.x < -MARGIN) p.x = width + MARGIN;
      else if (p.x > width + MARGIN) p.x = -MARGIN;
    }
  };

  const drawOne = SEASON_PAINTERS[season];

  /** clearAt says how visible things may be at a point (0 behind text, 1 in open sky). */
  const draw = (ctx: CanvasRenderingContext2D, alpha: number, clearAt: (x: number, y: number) => number) => {
    for (const p of particles) {
      const visible = alpha * clearAt(p.x, p.y);
      if (visible <= 0) continue;
      ctx.save();
      ctx.globalAlpha = visible;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      drawOne(ctx, p, time);
      ctx.restore();
    }
  };

  return { resize, step, draw };
}
