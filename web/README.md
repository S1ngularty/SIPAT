# SIPAT — Public Website

React + TypeScript + Vite front end for the SIPAT public website. Visual and
layout decisions follow [`DESIGN.md`](./DESIGN.md) — read it before adding new
sections or components.

## Run

```bash
npm install
npm run dev     # local dev server
npm run build   # tsc + production build
npm run lint    # eslint
npm run preview # preview the production build
```

## Structure

```text
src/
  components/
    layout/        Navbar, Footer
    ui/            Button, BrandMark, SectionHeading, Reveal
  content/
    home.ts        All page copy, links, and image paths
  pages/
    HomePage.tsx   Section composition
  sections/        One component + stylesheet per page section
    HeroSection
    IntroSection
    StatsSection
    SolutionsSection
    ValuesSection
    FeatureCardsSection
    ClosingCtaSection
  styles/
    tokens.css     Design tokens (colors, type, spacing, shape, motion)
    global.css     Reset, base typography, layout helpers
  index.css        Imports the style foundation
public/
  images/          Placeholder SVGs — replace with real photography
```

## Editing content

All public copy lives in [`src/content/home.ts`](./src/content/home.ts). Update
the exported objects instead of hardcoding text inside components. Stats and
contact details are placeholders and should be verified before launch.

## Replacing placeholder images

The site currently points at the SVGs in `public/images/`. To use real
photography:

1. Add the image to `public/images/` (e.g. `hero-field.jpg`).
2. Update the matching `image` path in `src/content/home.ts`.
3. Keep the existing aspect ratios in mind:
   - Hero: 4:5 (portrait)
   - Intro: 16:9 (panoramic)
   - Solution steps: 4:3
   - Values: 4:5
   - Feature cards: 4:3

## Design system

- Use the tokens in `src/styles/tokens.css`; avoid hardcoded colors, spacing,
  radii, and transitions in new components.
- Use `.container` and `.section` for consistent width and vertical rhythm.
- Use `SectionHeading` for section headers and `Button` for all CTAs.
- Use `Reveal` for the subtle on-scroll fade; it already respects
  `prefers-reduced-motion`.
- Keep the palette and typography restrained — no gradients, heavy shadows, or
  decorative containers.
