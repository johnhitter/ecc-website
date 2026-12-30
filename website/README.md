# ECC Bengali Landing Page

This directory contains the standalone, bilingual Bengali/English landing page
for Everything Claude Code (ECC). It is a single-page Next.js app that introduces
ECC's engineering workflow and toolkit, shows step-by-step workflow examples,
provides copyable installation commands, and includes SEO and social-share
metadata with a generated 1200 x 630 Open Graph image.
It has no backend, API, database, account system, or ecommerce functionality.

## Features

- Bengali and English copy with a validated language preference persisted in
  `localStorage`
- Dark and light themes persisted in `localStorage`, with responsive
  section navigation
- Interactive workflow examples, native expandable FAQ entries, and copyable
  install commands
- Searchable and filterable agent and skill explorer
- SEO metadata, canonical URLs, social cards, and a generated 1200 x 630
  branded Open Graph image

## Prerequisites

- Node.js 20.19 or newer
- npm

## Install and run

Run these commands from `website/`:

| Task | Command |
| --- | --- |
| Install locked dependencies | `npm ci` |
| Start the development server | `npm run dev` |
| Run the website landing-page tests | `npm run test` |
| Lint | `npm run lint` |
| Type-check | `npm run typecheck` |
| Create a production build | `npm run build` |
| Start the production server | `npm run start` |

The development and production servers bind to `0.0.0.0` and use Next.js's
default port (3000 unless overridden).
Build before running the production server.

## Routes and structure

- `/` — the only app route; the one-page landing content is in `app/page.tsx`.
- `/#workflow`, `/#toolkit`, `/#explorer`, `/#faq`, and `/#install` — in-page
  anchors for the workflow, toolkit metrics, resource explorer, FAQ, and
  installation information; they are not separate routes.
- `/opengraph-image` — Next.js-generated 1200 x 630 branded social image route.
- `app/layout.tsx` — page metadata, canonical origin, and Bengali font.
- `app/LandingPage.tsx` — localized landing-page shell, preferences, and
  section composition.
- `app/InteractiveLandingControls.tsx` — workflow, explorer, and copy controls.
- `app/landing-copy.ts` — Bengali and English copy used by the landing page.
- `app/opengraph-image.tsx` — bilingual, branded social-share image.
- `app/fonts/` — OFL-licensed static Bengali fonts used to render the social image.
- `app/globals.css` — page styling and responsive layout.
- `proxy.ts` — per-request CSP nonce and response security headers.
- `next.config.ts` — Next.js configuration, including disabling its
  `X-Powered-By` response header.

## Proxy security headers

`proxy.ts` creates a per-request nonce and sends a matching
`Content-Security-Policy` on both the forwarded request and response. Its
policy defaults to same-origin resources; permits nonce-authorized scripts
with `strict-dynamic`; allows same-origin styles and connections; allows
same-origin and `data:` images and fonts; and blocks objects, external base
URLs, non-self form actions, and framing.

The proxy also sets:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

`Strict-Transport-Security: max-age=31536000` is added only when
`NODE_ENV` is `production`. The proxy matcher excludes Next.js static and
image assets and `favicon.ico`.
