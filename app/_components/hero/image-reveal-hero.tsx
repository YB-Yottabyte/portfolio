"use client";

import { useEffect, useRef, useState } from "react";
import { assetPath } from "@/app/_lib/asset-path";
import { SpaceBackground } from "./space-background";
import { EarthGlobe } from "./earth-globe";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "News", href: "#news" },
  { label: "Education", href: "#education" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

const RESUME_PATH = assetPath(
  "Sai%20Rithwik%20Kukunuri%20Resume.pdf",
);

export function ImageRevealHero() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navDocked, setNavDocked] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let frameId = 0;

    const updateDockedState = () => {
      frameId = 0;
      const threshold = Math.min(window.innerHeight * 0.32, 320);
      setNavDocked(window.scrollY > threshold);
    };

    const handleScroll = () => {
      if (!frameId) frameId = requestAnimationFrame(updateDockedState);
    };

    updateDockedState();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="hero"
      aria-labelledby="intro-title"
    >
      <div className="hero__media" aria-hidden="true">
        <SpaceBackground className="hero__network" />
        <div className="hero__tint" />
        <div className="hero__dither" />
        <div className="hero__shade" />
        <EarthGlobe className="hero__globe" />
      </div>

      <header
        className="hero__topbar"
        data-open={menuOpen}
        data-docked={navDocked}
      >
        <a className="hero__logo" href="#main-content" aria-label="Home">
          SR
        </a>

        <nav className="hero__nav" aria-label="Primary">
          <a className="hero__nav-logo" href="#hero" aria-label="Back to top">
            SR
          </a>
          {NAV_LINKS.map((link) => (
            <a key={link.label} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <a
          className="hero__cta"
          href={RESUME_PATH}
          data-resume-viewer
          target="_blank"
          rel="noreferrer noopener"
        >
          Résumé
        </a>

        <button
          type="button"
          className="hero__menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="hero-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="sr-only">
            {menuOpen ? "Close menu" : "Open menu"}
          </span>
          <span className="hero__menu-icon" aria-hidden="true" />
        </button>
      </header>

      <div id="hero-menu" className="hero__menu" data-open={menuOpen}>
        {NAV_LINKS.map((link) => (
          <a key={link.label} href={link.href} onClick={() => setMenuOpen(false)}>
            {link.label}
          </a>
        ))}
        <a
          href={RESUME_PATH}
          data-resume-viewer
          target="_blank"
          rel="noreferrer noopener"
          onClick={() => setMenuOpen(false)}
        >
          Résumé
        </a>
      </div>

      <div className="site-container hero__content">
        <div className="hero__main-copy">
          <a className="hero__status" href="#experience-onsemi-intern">
            <span className="hero__status-dot" aria-hidden="true" />
            Incoming Intern · onsemi · Spring 2027
          </a>
          <p className="eyebrow">
            Machine Learning · Data Engineering · Cloud
          </p>
          <h1 id="intro-title" className="hero__title">
            Sai Rithwik
            <span>Kukunuri</span>
          </h1>
          <p className="hero__meta">
            Building AI agents, workflow automation, and full-stack software
            that teams can trust.
          </p>
          <p className="hero__open">
            <span className="hero__open-label">Open to</span>{" "}
            Summer 2027 SWE / ML internships{" "}
            <span className="hero__open-sep" aria-hidden="true">·</span>
            <a href="#contact">
              Let&apos;s talk <span aria-hidden="true">→</span>
            </a>
          </p>
        </div>
      </div>

      <a className="hero__scroll-cue" href="#about">
        <span>Scroll to explore</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
