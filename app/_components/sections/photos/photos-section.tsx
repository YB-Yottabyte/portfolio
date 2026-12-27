"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { assetPath } from "@/app/_lib/asset-path";
import styles from "./photos-section.module.css";

type Photo = {
  /** File name in public/photos, without ".jpg". */
  file: string;
  caption: string;
  /** Width divided by height of the tile; the photo is cropped to fit. */
  ratio: number;
};

const TALL = 0.75;
const WIDE = 1.35;

// To use your own pictures, add JPGs to public/photos and edit these rows.
// Tiles resize themselves so each row always closes into a full circle.
const ROWS: Photo[][] = [
  [
    { file: "niagara-falls", caption: "Niagara Falls", ratio: WIDE },
    { file: "waterfall", caption: "Forest waterfall", ratio: TALL },
    { file: "white-village", caption: "White village by the sea", ratio: TALL },
    { file: "mystic-mountain", caption: "Mystic Mountain, Carina Nebula", ratio: TALL },
    { file: "cactus", caption: "Cactus in the sun", ratio: TALL },
    { file: "arizona-college-prep", caption: "Arizona College Prep High School", ratio: WIDE },
    { file: "vintage-cars", caption: "Vintage cars", ratio: TALL },
    { file: "grand-canyon", caption: "Grand Canyon from orbit", ratio: TALL },
    { file: "niagara-bridge", caption: "Bridge over the Niagara rapids", ratio: WIDE },
    { file: "blossom", caption: "Spring blossom", ratio: TALL },
    { file: "city-street", caption: "City street", ratio: TALL },
    { file: "aurora", caption: "Aurora from orbit", ratio: TALL },
    { file: "snowy-peaks", caption: "Snowy peaks", ratio: TALL },
    { file: "canal-houses", caption: "Canal houses", ratio: TALL },
    { file: "bahamas", caption: "The Bahamas from orbit", ratio: TALL },
    { file: "niagara-skyline", caption: "Niagara Falls and the skyline", ratio: WIDE },
    { file: "forest-path", caption: "Path to the trees", ratio: TALL },
    { file: "concert", caption: "Concert lights", ratio: TALL },
    { file: "orion-nebula", caption: "Orion Nebula", ratio: TALL },
    { file: "sea-rocks", caption: "Sea rocks", ratio: TALL },
  ],
  [
    { file: "clouds", caption: "Clouds over the ridge", ratio: TALL },
    { file: "himalayas", caption: "The Himalayas and Mount Everest", ratio: TALL },
    { file: "balloon", caption: "Hot-air balloon", ratio: TALL },
    { file: "asu-campus-sign", caption: "Arizona State University", ratio: WIDE },
    { file: "bicycle", caption: "Bicycle by the shed", ratio: TALL },
    { file: "bridge", caption: "Bridge at dusk", ratio: TALL },
    { file: "kaibab-plateau", caption: "Snow on the Kaibab Plateau", ratio: TALL },
    { file: "niagara-from-the-water", caption: "Niagara Falls from the water", ratio: WIDE },
    { file: "green-gorge", caption: "Green gorge", ratio: TALL },
    { file: "whirlpool-galaxy", caption: "Whirlpool Galaxy", ratio: TALL },
    { file: "red-flowers", caption: "Red flowers", ratio: TALL },
    { file: "mountain-road", caption: "Mountain road", ratio: TALL },
    { file: "grand-canyon-park", caption: "Grand Canyon National Park from orbit", ratio: TALL },
    { file: "niagara-rapids", caption: "Niagara River rapids", ratio: WIDE },
    { file: "string-lights", caption: "String lights", ratio: TALL },
    { file: "bay-skyline", caption: "Skyline across the bay", ratio: TALL },
    { file: "mountain-ridges", caption: "Himalayan ridges from orbit", ratio: TALL },
    { file: "niagara-mist", caption: "Mist over the Niagara River", ratio: WIDE },
    { file: "hurricane-helene", caption: "Hurricane Helene from orbit", ratio: TALL },
  ],
];

// Sizes are for a 1280px-wide screen; the CSS unit --u scales them to others.
const RADIUS = 590;
const GAP = 14;
const AUTO_SPEED = 0.03;
/** Degrees turned per pixel dragged: a photo keeps up with the pointer. */
const DRAG_SPEED = 0.13;

/** Places each photo around the circle, sized so the row wraps exactly once. */
const RING = ROWS.map((row, rowIndex) => {
  const totalRatio = row.reduce((sum, photo) => sum + photo.ratio, 0);
  const height = (2 * Math.PI * RADIUS - GAP * row.length) / totalRatio;
  // The second row starts slightly turned so its gaps don't line up.
  let edge = (-row[0].ratio * height) / 2 + (rowIndex === 0 ? 0 : height * 0.6);

  return row.map((photo) => {
    const width = photo.ratio * height;
    const angle = ((edge + width / 2) / RADIUS) * (180 / Math.PI);
    edge += width + GAP;

    return {
      ...photo,
      style: {
        "--tile-w": width.toFixed(2),
        "--tile-h": height.toFixed(2),
        "--tile-y": (rowIndex === 0 ? -height - GAP / 2 : GAP / 2).toFixed(2),
        "--tile-angle": `${angle.toFixed(3)}deg`,
      } as CSSProperties,
    };
  });
});

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const subscribeReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function PhotosSection() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const motion = useRef({ angle: 0, velocity: 0, dragging: false, lastX: 0 });
  const [near, setNear] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );

  // Photos load shortly before the section scrolls into view.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1000px 0px" },
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  // Turns the ring, only while it is on screen.
  useEffect(() => {
    const viewport = viewportRef.current;
    const ring = ringRef.current;
    if (!viewport || !ring) return;

    const tiles = Array.from(ring.querySelectorAll("figure"), (element) => ({
      element,
      angle: parseFloat(element.style.getPropertyValue("--tile-angle")),
      hidden: false,
    }));
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      const step = last ? Math.min(50, now - last) / 16.7 : 1;
      last = now;
      const state = motion.current;

      if (!state.dragging) {
        state.angle += state.velocity * step;
        state.velocity *= Math.pow(0.965, step);
        if (!reducedMotion) state.angle += AUTO_SPEED * step;
      }
      ring.style.setProperty("--ring-angle", `${state.angle.toFixed(3)}deg`);
      // Photos behind the camera are switched off so they can't cover others.
      for (const tile of tiles) {
        const facing = Math.cos(((tile.angle + state.angle) * Math.PI) / 180);
        const hidden = facing < -0.5;
        if (hidden !== tile.hidden) {
          tile.hidden = hidden;
          tile.element.style.visibility = hidden ? "hidden" : "";
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(viewport);

    // Sideways trackpad swipes turn the ring too; normal scrolling is untouched.
    const swipe = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      motion.current.angle += event.deltaX * DRAG_SPEED;
      motion.current.velocity = 0;
    };
    viewport.addEventListener("wheel", swipe, { passive: false });

    return () => {
      viewport.removeEventListener("wheel", swipe);
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const tile of tiles) tile.element.style.visibility = "";
    };
  }, [reducedMotion]);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    motion.current.dragging = true;
    motion.current.lastX = event.clientX;
    motion.current.velocity = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const state = motion.current;
    if (!state.dragging) return;
    const change = (state.lastX - event.clientX) * DRAG_SPEED;
    state.lastX = event.clientX;
    state.angle += change;
    // Capped so a hard flick glides instead of spinning wildly.
    state.velocity = Math.max(-4, Math.min(4, change));
  };

  const endDrag = () => {
    motion.current.dragging = false;
  };

  const turnWithKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    motion.current.velocity = event.key === "ArrowRight" ? 1.6 : -1.6;
  };

  return (
    <section id="photos" className={styles.section} aria-labelledby="photos-title">

      <h2 id="photos-title" className={styles.title}>
        Photos
      </h2>

      <div
        ref={viewportRef}
        className={styles.viewport}
        role="region"
        aria-label="Photo ring. Drag it or use the left and right arrow keys."
        tabIndex={0}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={turnWithKeys}
      >
        <div ref={ringRef} className={styles.ring}>
          {RING.map((row, rowIndex) => (
            <div key={rowIndex} className={styles.row}>
              {row.map((photo) => (
                <figure key={photo.file} className={styles.tile} style={photo.style}>
                  <Image
                    src={assetPath(`photos/${photo.file}.jpg`)}
                    alt={photo.caption}
                    fill
                    sizes="480px"
                    loading={near ? "eager" : "lazy"}
                    draggable={false}
                  />
                  <figcaption aria-hidden="true">{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>

      <p className={styles.credit}>
        A mix of my own and stock photos. More of mine coming soon.
      </p>
    </section>
  );
}
