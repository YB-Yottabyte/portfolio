export type Season = "winter" | "spring" | "summer" | "autumn";

const SEASONS: readonly Season[] = ["winter", "spring", "summer", "autumn"];
const listeners = new Set<() => void>();
let current: Season | null = null;

/**
 * Dec-Feb winter, Mar-May spring, Jun-Aug summer, Sep-Nov autumn. Runs in the page's head before anything is drawn, so the right season's colors
 * are there from the first moment (see layout.tsx). getSeason then reads it back.
 */
export const SEASON_SCRIPT = `(function(){var s=${JSON.stringify(SEASONS)},q=new URLSearchParams(location.search).get("season");document.documentElement.dataset.season=s.indexOf(q)>-1?q:s[Math.floor((new Date().getMonth()+1)%12/3)]})()`;

/**
 * The season on show. Starts with the visitor's date (northern hemisphere, like
 * Arizona) or ?season=spring in the address. Browser only.
 */
export function getSeason(): Season {
  if (!current) {
    const { season: shown } = document.documentElement.dataset;
    current = SEASONS.find((season) => season === shown) ?? "winter";
  }
  return current;
}

/** Move on to the next season, until the page is reloaded. */
export function nextSeason() {
  current = SEASONS[(SEASONS.indexOf(getSeason()) + 1) % SEASONS.length];
  // The colors in globals.css follow this and fade over.
  document.documentElement.dataset.season = current;
  listeners.forEach((listener) => listener());
}

export function subscribeSeason(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
