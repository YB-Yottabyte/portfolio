import type { NextConfig } from "next";

// The site deploys to Vercel (served from the domain root) and, during the
// move, still to GitHub Pages, which serves it under /portfolio. The Pages
// workflow sets GITHUB_PAGES=true.
const isGitHubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGitHubPages ? "/portfolio" : "";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = isGitHubPages
  ? "https://yb-yottabyte.github.io/portfolio/"
  : vercelHost
    ? `https://${vercelHost}/`
    : "http://localhost:3000/";

// The one address search engines should list. The GitHub Pages copy points
// here too, so Google treats it as a duplicate instead of a competitor.
const canonicalUrl = "https://sairithwik-kukunuri.vercel.app/";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Produces a static `out` directory (served as-is by GitHub Pages and Vercel).
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: isGitHubPages ? "/portfolio/" : undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: siteUrl,
    NEXT_PUBLIC_CANONICAL_URL: canonicalUrl,
    NEXT_PUBLIC_DEPLOY_TARGET: isGitHubPages ? "github-pages" : "vercel",
  },
  images: {
    // Static export cannot run Next.js' server-side image optimizer.
    unoptimized: true,
  },
};

export default nextConfig;
