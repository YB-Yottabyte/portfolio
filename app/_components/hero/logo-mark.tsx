import { useId, useSyncExternalStore } from "react";
import { getSeason, nextSeason, subscribeSeason, type Season } from "@/app/_lib/season";

/** What the planet wears: a snow cap, a sprout, sunglasses or a leaf. */
function SeasonTouch({ season }: { season: Season }) {
  if (season === "winter") {
    return (
      <path
        d="M16.5 15.5A17.5 17.5 0 0 1 47.5 15.5c-1.2 2.6-4.3 2.3-5.4 0-1.6-2-4.4-1.4-5.2.4-1 2-4.4 1.9-5.4-.2-1.2-2-4-1.7-5 .1-1.2 2.4-4.4 2.4-5.5.1-1.2-1.7-3-1.3-4.5-.4z"
        fill="#e6eef2"
      />
    );
  }
  if (season === "spring") {
    return (
      <>
        <path d="M33 10V1" stroke="#76c7c0" strokeWidth="3" strokeLinecap="round" />
        <path d="M33 3C31-4 24-6 19-4c1 6 7 9 14 7zM33 3c2-7 9-9 14-7-1 6-7 9-14 7z" fill="#f2a9be" />
      </>
    );
  }
  if (season === "summer") {
    return (
      <g transform="rotate(-8 31 24)">
        <path d="M10 21h43" stroke="#0b100d" strokeWidth="3" />
        <path d="M16 20h14v5a7 7 0 0 1-14 0zM34 20h14v5a7 7 0 0 1-14 0z" fill="#0b100d" />
        <path d="M19.5 26l4-4M37.5 26l4-4" stroke="#76c7c0" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g transform="rotate(-24 34 8)">
      <path d="M33 11C24 6 24-3 33-8c9 5 9 14 0 19z" fill="#e28a3e" />
      <path d="M33 13V-3" stroke="#8a4320" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

/**
 * Site logo: a small ringed planet with eyes, dressed for the season (plain in
 * app/icon.svg). Clicking it changes the weather on the whole site.
 */
export function LogoButton({ className }: { className: string }) {
  const id = useId();
  // The page is prebuilt, so the season is only known once it opens in a browser.
  const season = useSyncExternalStore(subscribeSeason, getSeason, () => null);
  const ring = { fill: "none", stroke: "#76c7c0", strokeWidth: 5, strokeLinecap: "round" } as const;

  return (
    <button
      type="button"
      className={className}
      aria-label={season ? `Change the weather, now ${season}` : "Change the weather"}
      onClick={nextSeason}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <radialGradient id={id} cx=".34" cy=".28" r=".85">
            <stop offset="0" stopColor="#eaf7b4" />
            <stop offset=".45" stopColor="#c3df6e" />
            <stop offset="1" stopColor="#5f8f4e" />
          </radialGradient>
        </defs>
        <path d="M3 35a29 9.5 0 0 1 58 0" transform="rotate(-20 32 34)" {...ring} />
        <circle cx="32" cy="32" r="23" fill={`url(#${id})`} />
        <path d="M3 35a29 9.5 0 0 0 58 0" transform="rotate(-20 32 34)" {...ring} />
        <rect x="21.6" y="19" width="5.8" height="11.5" rx="2.9" fill="#0b100d" />
        <rect x="34" y="17.2" width="5.8" height="11.5" rx="2.9" fill="#0b100d" />
        {season && (
          <g key={season} className="hero__logo-touch">
            <SeasonTouch season={season} />
          </g>
        )}
      </svg>
    </button>
  );
}
