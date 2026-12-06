# SIPAT Web

React + TypeScript + Vite front end for the SIPAT public website and the hidden
city admin workspace. Visual and layout decisions follow
[`DESIGN.md`](./DESIGN.md) — read it before adding new sections or components.

## Run

```bash
npm install
cp .env.example .env   # fill in the Clerk publishable key
npm run dev            # local dev server
npm run build          # tsc + production build
npm run lint           # eslint
npm run preview        # preview the production build
```

## Environment

| Variable | Purpose |
| --- | --- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key (same instance as the mobile app). Required by `/admin`. |
| `VITE_API_URL` | Backend base URL. Defaults to `http://localhost:8080/api/v1`. |

`.env` is gitignored. Never commit private keys.

## Routes

| Route | Description |
| --- | --- |
| `/` | Public marketing site. |
| `/admin` | City admin dashboard. Not linked from the public navigation. |
| `/admin/sign-in` | Clerk sign-in. |
| `/admin/sign-up` | Clerk registration. |
| `/admin/users`, `/admin/announcements`, `/admin/reports`, `/admin/settings` | Admin pages. |

`/admin` is lazy-loaded so the public site's bundle does not include Clerk,
Leaflet, or the charting library. `public/robots.txt` disallows crawlers from the
admin path, but that is not access control — the role gate is.

## City admin access

The admin workspace has two gates:

1. **Clerk session** — enforced by `ClerkProvider` and `RequireCityAdmin`.
2. **SIPAT role** — `RequireCityAdmin` calls `GET /api/v1/users/me` with the Clerk
   bearer token and allows only `admin` or `city_admin`.

Accounts without an allowed role see a restricted-access screen with a sign-out
option. A Clerk account alone is never enough.

> **Backend note:** `city_admin` exists in
> `backend/src/core/constants/roles.constant.ts`, but the user model, validation,
> and `AuthMiddleware.requireRole` currently only know `user | admin`. The web
> gate accepts both. Before wiring the admin pages to protected management
> endpoints, add `city_admin` to the backend role type and allow it on the
> relevant routes.

## Structure

```text
src/
  admin/
    AdminApp.tsx           ClerkProvider + admin routes
    AdminRoutes.tsx        Auth pages and guarded workspace routes
    AdminLayout.tsx        Sidebar + topbar shell with an <Outlet />
    api/client.ts          Authenticated API calls (GET /users/me)
    auth/                  RequireCityAdmin, sign-in/sign-up, gate states
    components/
      Sidebar.tsx          Dashboard, Users, Announcements, Reports, Settings, Logout
      PageHeader.tsx
      dashboard/           Heatmap, AI summary, activity panels, charts
    data/dashboard.ts      Placeholder analytics data + types
    pages/                 Dashboard and placeholder pages
    styles/admin.css       Shared admin primitives
    types.ts               Profile and role helpers
  components/
    layout/                Navbar, Footer
    ui/                    Button, BrandMark, SectionHeading, Reveal
  content/
    home.ts                All public page copy, links, and image paths
  pages/
    HomePage.tsx           Public section composition
  sections/                One component + stylesheet per public section
  styles/
    tokens.css             Design tokens (colors, type, spacing, shape, motion)
    global.css             Reset, base typography, layout helpers
  index.css                Imports the style foundation
public/
  images/                  Public imagery
  robots.txt               Disallows /admin
```

## Dashboard data

The dashboard intentionally uses placeholder data from
`src/admin/data/dashboard.ts`: KPI cards, eight barangay hotspots, a 9-week trend,
top problems, crop mix, recent reports, and an AI summary. The heatmap uses
Leaflet circles so it can later plot real geotagged video reports; the charts use
Recharts.

There is no city-wide analytics endpoint yet. When one exists, replace the mock
exports with `src/admin/api/client.ts` calls — keep the component-facing types
stable.

## Other admin pages

Users, announcements, reports, and settings are designed placeholders. Their
interactive-looking controls are disabled and each page states what is not wired
up. The users and reports pages include local search/filtering over sample rows
so the interaction patterns are testable.

## Editing public content

All public copy lives in [`src/content/home.ts`](./src/content/home.ts). Update
the exported objects instead of hardcoding text inside components. Stats and
contact details are placeholders and should be verified before launch.

## Replacing placeholder images

The public site points at the assets in `public/images/`. To use real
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
- Use `SectionHeading` for public section headers and `Button` for public CTAs.
- Use `Reveal` for the subtle on-scroll fade; it already respects
  `prefers-reduced-motion`.
- Admin primitives are prefixed `admin-` in `src/admin/styles/admin.css`. Keep
  admin styles separate from the public site.
- Keep the palette and typography restrained — no gradients beyond photographic
  overlays, heavy shadows, or decorative containers.
