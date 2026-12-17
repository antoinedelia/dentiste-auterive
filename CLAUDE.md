# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static marketing website for a dental practice in Auterive, France (Cabinet Dentaire Michelet). All site content is in **French**: user-facing text and page slugs stay in French. Code (identifiers, file names) and code comments are always in **English**, even where older files still have French comments.

The repo has two parts:
- `web/`: a Nuxt 4 app, pre-rendered to static HTML with `nuxt generate`. Source code is in `web/app/` (Nuxt 4 layout); `public/` and the config files stay in `web/`.
- `terraform/`: AWS hosting, with state in Terraform Cloud (org `antoinedelia`, workspace `dentiste-auterive`). Pieces: a private S3 bucket read only by CloudFront through Origin Access Control, CloudFront with a viewer-request function (`terraform/functions/index-rewrite.js`) that serves `/x/` from `/x/index.html` and redirects `/x` to `/x/`, an ACM certificate in us-east-1, and Route53 A/AAAA records. Production is https://dr-delia-christophe.chirurgiens-dentistes.fr.

## Commands

Run these from `web/`:

```bash
npm ci              # install (postinstall runs `nuxt prepare`, which generates .nuxt/)
npm run dev         # dev server on http://localhost:3000
npm run generate    # static build into .output/public (this is what CI deploys)
npm run preview     # preview the built output
npx eslint .        # lint (config comes from @nuxt/eslint via .nuxt/eslint.config.mjs)
```

There is no test suite. Check changes with `npm run generate`, which is also what CI runs.

Run these from `terraform/`: `terraform fmt -check` (CI fails on unformatted files), `terraform plan`.

## Architecture

- **Central content config:** `web/app/app.config.ts` (`defineAppConfig`) holds the practice data: name/title, phone, address, opening hours and Google Maps URLs. It also holds the nav menu (`navigation`, which supports one level of `children` dropdowns), the team (doctors with Doctolib links, and assistants) and the gallery list. Pages and components read it with `useAppConfig()`. To update practice info, staff, nav entries or gallery photos, edit this file, not the templates.
- **Images:** files in `web/public/` are rendered with `<NuxtImg>`. Always set `format="webp"`, `quality="80"`, and either `sizes` or a fixed `width`/`height`; otherwise the original file is served at full resolution. In `@nuxt/image` v2, start `sizes` with a breakpoint (`sm:100vw md:50vw xl:640px`): a bare `100vw` is computed at a 1px screen and adds junk `1w` entries to the srcset. Use `loading="lazy"` except for the first image on a page. Team photos go in `public/team/` and gallery photos in `public/gallery/`; `app.config.ts` refers to them by filename only. Downloadable PDFs go in `public/files/`.
- **Routing:** file-based routing from `web/app/pages/`. A new page normally also needs an entry in `navigation` in `app.config.ts`.
- **SEO:** `app/app.vue` sets the `titleTemplate` (`<page title> | <cabinet.name>`), `lang="fr"`, the canonical URL and Open Graph tags. These use `runtimeConfig.public.siteUrl`, which always points to production, plus `noindex` on PR previews. Each page calls `usePageMeta({ title, description })` (`app/composables/`), which also sets `og:title`/`og:description` and adds a JSON-LD `BreadcrumbList`; the home page passes no `title` and gets `cabinet.title`. Keep page titles short (title + " | Cabinet Dentaire Michelet" around 60 characters) with the keyword and "Auterive", and descriptions at 120–160 characters. `app.vue` emits the JSON-LD `Dentist` entity (address, geo, hours from `app/utils/openingHours.ts`) with `@id` `<siteUrl>/#cabinet` (`usePracticeId()`); other JSON-LD (doctors on /equipe/, `Service` on service pages) goes through `useJsonLd(key, data)` and refers to that `@id`. Keep the practice's name, address, phone and hours identical to its Google Business Profile. Wording must stay factual (French dental ethics rules: no comparative or promotional claims, no testimonials), and don't add `AggregateRating`. `sitemap.xml` is generated at build time from the pages (`server/routes/sitemap.xml.ts` + the `pages:extend` hook), so a new page is included automatically.
- **Trailing slashes:** S3 serves pages as `/equipe/`, so `NuxtLink`s append `/` (`experimental.defaults.nuxtLink.trailingSlash`) and canonical/sitemap URLs end with `/`. `nitro.prerender.ignore` skips slash-less page routes. Without it, Nuxt renders each page twice in parallel into the same `index.html`, which corrupts it intermittently. Write internal links as `<NuxtLink>`, not `<a href>`.
- **Errors:** `app/error.vue` is the branded 404/error page. CloudFront serves `404.html` for missing paths, and that page renders `error.vue` client-side.
- **Styling:** Tailwind v4 through `@tailwindcss/vite`, with `@import "tailwindcss"` and the typography plugin in `app/assets/css/main.css`. There is no `tailwind.config.js`: configure Tailwind in CSS. Don't add `@nuxtjs/tailwindcss`, which is a Tailwind v3 module.
- **Third-party content:** YouTube videos and Google Maps go through `<ConsentEmbed>` (click-to-load), so nothing is requested from Google before the visitor agrees, per CNIL rules. Never add a raw third-party `<iframe>` or script.
- **Icons:** bundled at build time (`icon.provider: 'none'`, no Iconify API fallback). When using an icon from a new collection, install its `@iconify-json/<collection>` package, or the icon won't render.
- **Base URL:** `app.baseURL` comes from the build-time env var `SITE_BASE_URL`, which defaults to `/`. CI sets it to `/dentiste-auterive/` for PR previews on GitHub Pages. Don't hardcode absolute paths like `href="/files/..."`: use `<NuxtLink>`, `<NuxtImg>`, or prefix with `useRuntimeConfig().app.baseURL`. Setting `NUXT_APP_BASE_URL` instead breaks prerendering. To test locally, run `SITE_BASE_URL=/dentiste-auterive/ npm run generate`.
- **Local builds with npm ≥ 12:** npm blocks install scripts, so `sharp` has no native binary and `generate` fails with IPX 500 errors. Fix it once with `(cd node_modules/sharp && npm run install)`.

## CI/CD (`.github/workflows/main.yml`)

- A path filter decides which jobs run: changes under `terraform/**` run the Terraform job (plan on PRs, `apply -auto-approve` on a push to `main`).
- `web/` is built on Node 24 with `npm ci`, `npx eslint .` (errors fail the build, warnings don't) and `npm run generate`.
- Actions are pinned to commit SHAs with a `# vX.Y.Z` comment, and Dependabot (`.github/dependabot.yml`) updates them. Keep new actions pinned the same way, since the AWS deploy job can assume the AWS role.
- Dependabot sends grouped weekly npm PRs (minor/patch, major and security separately) and monthly Actions/Terraform PRs. Major Terraform provider bumps are ignored because they need manual migration, and Terraform applies on merge.
- **PRs** deploy the build to GitHub Pages as a preview.
- **Push to `main`** runs `aws s3 sync --delete` to the bucket (eu-west-1, OIDC role), then invalidates CloudFront.
- `workflow_dispatch` with `force_deploy` redeploys without any path changes.

Dependency upgrades have broken the site and been reverted several times, even with CI green. After bumping packages, run `npm run generate` locally and compare the output in `.output/public` with a build from `main` (page text, CSS rules, images), not only the exit code. `package.json` `overrides` pin patched versions of some transitive build-tool dependencies (tar, minimatch, postcss-selector-parser); remove each override once its parent package ships the fix.
