/**
 * Resolves a file from `public/`, adding the GitHub Pages /portfolio prefix
 * when the site is built for Pages (empty on Vercel and in development).
 */
export function assetPath(asset: string): string {
  const normalizedAsset = asset.replace(/^\/+/, "");
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  return `${basePath}/${normalizedAsset}`;
}
