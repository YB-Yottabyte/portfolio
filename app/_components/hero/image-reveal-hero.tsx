"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { assetPath } from "@/app/_lib/asset-path";
import { LogoButton } from "./logo-mark";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "News", href: "#news" },
  { label: "Education", href: "#education" },
  { label: "Certifications", href: "#certifications" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Photos", href: "#photos" },
  { label: "Contact", href: "#contact" },
];

const RESUME_PATH = assetPath(
  "Sai%20Rithwik%20Kukunuri%20Resume.pdf",
);

/** The section around the middle of the screen, as its "#id" link. */
function currentSection() {
  // The short last section never reaches the middle; the page ends first.
  const page = document.documentElement;
  if (window.scrollY + window.innerHeight >= page.scrollHeight - 4) {
    return NAV_LINKS[NAV_LINKS.length - 1].href;
  }

  const middle = window.innerHeight * 0.45;
  return (
    NAV_LINKS.findLast(({ href }) => {
      const section = document.querySelector(href);
      return section && section.getBoundingClientRect().top <= middle;
    })?.href ?? null
  );
}

export function ImageRevealHero() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navDocked, setNavDocked] = useState(false);
  const [activeLink, setActiveLink] = useState<string | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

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

  // While the phone menu covers the page, Escape closes it and Tab stays inside.
  useEffect(() => {
    if (!menuOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      const menu = menuRef.current;
      const toggle = toggleRef.current;
      if (!menu || !toggle || toggle.getClientRects().length === 0) return;

      if (event.key === "Escape") {
        setMenuOpen(false);
        toggle.focus();
      } else if (event.key === "Tab") {
        const last = menu.querySelector<HTMLElement>(".hero__menu-resume");
        if (event.shiftKey && document.activeElement === toggle) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          toggle.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [menuOpen]);

  const toggleMenu = () => {
    if (!menuOpen) setActiveLink(currentSection());
    setMenuOpen(!menuOpen);
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className="hero"
      aria-labelledby="intro-title"
    >
      <header
        className="hero__topbar"
        data-open={menuOpen}
        data-docked={navDocked}
      >
        <LogoButton className="hero__logo" />

        <nav className="hero__nav" aria-label="Primary">
          <LogoButton className="hero__nav-logo" />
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
          ref={toggleRef}
          type="button"
          className="hero__menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="hero-menu"
          onClick={toggleMenu}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>

      <div
        ref={menuRef}
        id="hero-menu"
        className="hero__menu"
        data-open={menuOpen}
      >
        <nav className="hero__menu-links" aria-label="Menu">
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.label}
              href={link.href}
              aria-current={link.href === activeLink ? "location" : undefined}
              style={{ "--i": index } as CSSProperties}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a
          className="hero__menu-resume"
          style={{ "--i": NAV_LINKS.length } as CSSProperties}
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
          <h1 id="intro-title" className="hero__title">
            <span className="sr-only">Sai Rithwik Kukunuri. </span>
            I build intelligent <br />
            systems, <em>end to end.</em>
          </h1>
          <p className="hero__meta">
            Software and AI engineer working across automation, data
            engineering, backend, and frontend.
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
    </section>
  );
}
