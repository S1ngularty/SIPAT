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
| `VITE_SOCKET_URL` | Optional Socket.IO origin override. Defaults to the origin of `VITE_API_URL`. |

`.env` is gitignored. Never commit private keys.

## Routes

| Route | Description |
| --- | --- |
| `/` | Public marketing site. |
| `/admin` | City admin dashboard. Not linked from the public navigation. |
| `/admin/sign-in` | Email/password sign-in. |
| `/admin/sign-up` | Email/password registration with email verification. |
| `/admin/users` | Farmer list sourced from the users collection. |
| `/admin/reports` | All farmer videos and analyses, including queued/processing. |
| `/admin/reports/:videoId` | Video detail with evidence review and correction. |
| `/admin/announcements`, `/admin/settings` | City-wide workspace pages. |

`/admin` is lazy-loaded so the public site's bundle does not include Clerk or
Leaflet. `public/robots.txt` disallows crawlers from the admin path, but that is
not access control — the role gate is.

## City admin access

The admin workspace has two gates:

1. **Clerk session** — enforced by `ClerkProvider` and `RequireCityAdmin`.
2. **SIPAT role** — `RequireCityAdmin` calls `GET /api/v1/users/me` with the Clerk
   bearer token and allows only `admin` or `city_admin`.

The auth screens are custom email/password forms built on Clerk's hooks, not the
prebuilt Clerk components. They intentionally render no Clerk branding, no
shadows, and no social sign-in buttons.

When a Clerk account has no SIPAT profile (`404` from `/users/me`),
`RequireCityAdmin` calls `POST /api/v1/users/city-admin/register` and provisions
it as `city_admin`. This is what makes a fresh web registration usable
immediately. An existing `user` profile sees a restricted-access screen with an
**Activate city admin access** action, which calls the same endpoint.

> **Security note:** the provisioning endpoint is available to any authenticated
> Clerk account, so self-registration on the hidden `/admin` path currently
> grants `city_admin`. This is a temporary development behavior. Add an invite
> code or an email allowlist before exposing the workspace in production.

> **Backend note:** the monitoring routes under `/api/v1/admin` accept both
> `admin` and `city_admin` via `requireRole([...])`. The lower-level user
> management routes still require `admin`, so the Farmers page uses the
> read-only `/api/v1/admin/farmers` endpoint instead.

## Structure

```text
src/
  app/
    App.tsx                Routes + lazy admin boundary
  features/
    admin/
      AdminApp.tsx         ClerkProvider + admin routes
      AdminRoutes.tsx      Auth pages and guarded workspace routes
      AdminLayout.tsx      Sidebar + topbar shell with an <Outlet />
      api/client.ts        Authenticated API calls (profile, monitoring, evidence)
      api/geocoding.ts     Nominatim city lookup for browser location
      api/types.ts         Admin dashboard/video/farmer contracts
      auth/                RequireCityAdmin, custom email/password auth, gate states
      components/          Sidebar, PageHeader, heatmap card
      data/analysis.ts     Crop/condition options, status labels, formatters
      hooks/useAdminData.ts  Token-aware resource loader
      hooks/useAdminRealtime.ts  City-admin-only Socket.IO live updates
      hooks/useAdminLocation.ts  Geolocation + city reverse geocoding for the map
      pages/               Dashboard, Farmers, Reports, detail, Announcements, Settings
      styles/admin.css     Shared admin primitives
      types.ts             Profile and role helpers
    home/
      HomePage.tsx         Public section composition
      components/layout/   Navbar, Footer
      content.ts           Public page copy, links, and image paths
      sections/            One component + stylesheet per public section
  shared/
    components/
      ui/                  Button, BrandMark, SectionHeading, Reveal
    styles/
      tokens.css           Design tokens (colors, type, spacing, shape, motion)
      global.css           Reset, base typography, layout helpers
  index.css                Imports the style foundation
  main.tsx                 Browser entry
public/
  images/                  Public imagery
  robots.txt               Disallows /admin
```

Cross-feature imports use the `@/` alias (`@/features/...`, `@/shared/...`).
Keep relative imports inside a feature so each feature stays self-contained.

## Admin data

The workspace is backed by `GET /api/v1/admin/dashboard`, `/videos`,
`/videos/:videoId`, and `/farmers`. It reads the existing users, videos, and
diagnoses collections.

- Dashboard: real counts, top conditions/crops by occurrence percentage, a
  Leaflet map of each video's own coordinates, and recent videos. The range
  selector (`24h`, `3d`, `7d`, `30d`, `all`) filters every dashboard value by
  video `createdAt`; the default is `7d`.
- Map points: videos with numeric coordinates only. Videos without location are
  omitted from the map but still count in the finding percentages.
- Map display: `leaflet.heat` draws an area-of-effect density layer weighted by
  each video's finding count, while small markers remain available for
  per-video tooltips. The legend maps density to Low, Moderate, High, and
  Critical. Videos with zero findings still appear as markers but add no heat.
- Reports: every farmer video, including queued and processing requests, with
  search, status filters, pagination, and a detail view.
- Detail: farmer/video metadata, video playback, evidence crops, and the written
  AI analysis. Admins can correct crop/condition labels or remove evidence.
- Live updates: a Clerk-token Socket.IO handshake is accepted only when the
  database role is `admin` or `city_admin`. The server publishes
  `video.updated` events over Redis so the dashboard, reports list, and report
  detail refresh as recordings are created or change status. Reports returns to
  page 1 so a newly active recording appears at the top.
- Location: the dashboard map asks for browser geolocation permission and uses
  the first usable fix to fly the map near the admin's city area. There is no
  admin marker. The coordinates are reverse-geocoded through Nominatim for the
  compact city banner in the map's upper-right corner; if no city is resolved,
  the banner falls back to coordinates. The banner does not cover Leaflet's
  top-left zoom controls, and denial, timeout, and unsupported-browser states
  stay non-blocking. Browsers only expose geolocation on HTTPS or localhost.

Correcting or removing evidence archives the original result in
`evidence_corrections` (and copies the crop to
`evidence-corrections/{videoId}/…` when possible), updates the diagnosis, then
regenerates the Groq summary from the remaining/corrected evidence. It does not
re-run YOLO detection.

## Announcements and settings

Announcements are still a city-wide placeholder; there is no announcements API
yet. Settings is editable: city admins can update their name, phone number, city
or municipality, and province through `PATCH /api/v1/users/me`. The city field
drives the topbar label, while the province is shown in account details. Both
values reuse the existing profile `farmLocation` paths instead of adding a
separate admin-city schema. Email and role remain managed by Clerk and SIPAT
administrators, and the dashboard map still uses browser location for its city
banner and map centering.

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
