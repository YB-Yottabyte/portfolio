"use client";

import { useEffect } from "react";

const SECTION_IDS = [
  "about",
  "news",
  "education",
  "certifications",
  "experience",
  "projects",
  "contact",
];

export function SectionMotion() {
  useEffect(() => {
    const sections = SECTION_IDS.flatMap((id) => {
      const section = document.getElementById(id);
      return section ? [section] : [];
    });
    let frameId = 0;

    const update = () => {
      frameId = 0;
      const viewportHeight = window.innerHeight;
      const revealStart = viewportHeight * 0.96;
      const scrollRemaining = Math.max(
        0,
        document.documentElement.scrollHeight - viewportHeight - window.scrollY,
      );

      sections.forEach((section) => {
        const top = section.getBoundingClientRect().top;
        // A short last section can't scroll as high as the others, so it is
        // fully shown by the time the page ends.
        const revealEnd = Math.min(
          viewportHeight * 0.9,
          Math.max(viewportHeight * 0.58, top - scrollRemaining),
        );
        const linearProgress = Math.min(
          1,
          Math.max(0, (revealStart - top) / (revealStart - revealEnd)),
        );
        const progress =
          linearProgress * linearProgress * (3 - 2 * linearProgress);
        const offset = (1 - progress) * 92;
        const scale = 0.985 + progress * 0.015;

        section.style.opacity = String(0.08 + progress * 0.92);
        section.style.filter = `blur(${(1 - progress) * 7}px)`;
        section.style.transform = `translate3d(0, ${offset}px, 0) scale(${scale})`;
        section.style.transformOrigin = "50% 0%";
        section.style.willChange = "opacity, filter, transform";
      });
    };

    const requestUpdate = () => {
      if (!frameId) frameId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      sections.forEach((section) => {
        section.style.removeProperty("opacity");
        section.style.removeProperty("filter");
        section.style.removeProperty("transform");
        section.style.removeProperty("transform-origin");
        section.style.removeProperty("will-change");
      });
    };
  }, []);

  return null;
}
