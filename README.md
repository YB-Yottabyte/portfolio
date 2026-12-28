# Sai Rithwik Kukunuri — Portfolio

My personal portfolio: education, certifications, skills, experience, projects, and photos on one page.

**Live site:** [sairithwik-kukunuri.vercel.app](https://sairithwik-kukunuri.vercel.app/)

[![Home page of the portfolio, with the headline "I build intelligent systems, end to end."](docs/preview.jpg)](https://sairithwik-kukunuri.vercel.app/)

## Highlights

- **Seasonal themes.** Colors and background effects follow the time of year: snow, blossoms, summer, and autumn leaves. Clicking the planet logo moves to the next season.
- **Photo ring.** Two curved rows of photos that turn when you drag, swipe, or use the arrow keys.
- **Skills and certifications.** Skills are grouped by area, and earned AWS badges link to their Credly records.
- **Built for every screen.** Full menu on laptops, and a full-screen menu on phones and tablets.
- **Accessible.** Keyboard navigation, screen reader labels, and support for reduced motion.

## Built with

Next.js 16, React 19, TypeScript, and Tailwind CSS 4 with CSS Modules. Background effects are drawn on canvas. The site is exported as static files.

## Run it locally

Requires Node.js 22 and pnpm 10.

```bash
pnpm install
pnpm dev
```

Then open [localhost:3000](http://localhost:3000). Add `?season=spring`, `summer`, `autumn`, or `winter` to the address to preview a season.

Check the code and create a production build:

```bash
pnpm lint
pnpm build
```

## Project structure

- `app/page.tsx`: the order of the sections
- `app/_components/sections`: one folder per section
- `app/_components/effects`: seasons, stars, snowball, and cursor trail
- `app/_components/hero`: the intro and the menu
- `app/globals.css`: season colors and shared styles
- `public`: photos, logos, and résumé

## Deployment

Every push to `main` is linted, type checked, built, and published to GitHub Pages by GitHub Actions. Vercel hosts the main site from the same branch.

## Contact

[LinkedIn](https://www.linkedin.com/in/rithwik0801) · [GitHub](https://github.com/YB-Yottabyte) · [Email](mailto:sairithwik0108@gmail.com)
