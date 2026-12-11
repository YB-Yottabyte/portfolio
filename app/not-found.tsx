import type { Metadata } from "next";
import Link from "next/link";
import { SiteStarfield } from "@/app/_components/effects/site-starfield";
import { EarthGlobe } from "@/app/_components/hero/earth-globe";

export const metadata: Metadata = {
  title: "Page not found · Sai Rithwik Kukunuri",
};

export default function NotFound() {
  return (
    <>
      <SiteStarfield />
      <main className="lost">
        <EarthGlobe className="lost__globe" showHome={false} />
        <div className="lost__copy">
          <p className="eyebrow">Error 404 · Signal lost</p>
          <h1 className="lost__title">
            Lost in
            <span>orbit</span>
          </h1>
          <p className="lost__text">
            This page drifted out of range. It may have moved, or the link
            might have a typo.
          </p>
          <div className="lost__actions">
            <Link className="lost__primary" href="/">
              Back to home
            </Link>
            <Link className="lost__secondary" href="/#projects">
              See projects
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
