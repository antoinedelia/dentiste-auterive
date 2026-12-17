# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static marketing website for a dental practice in Auterive, France (Cabinet Dentaire Michelet). All site content is in **French**: keep user-facing text, page slugs and code comments in French to match the existing code.

The repo has two parts:
- `web/`: a Nuxt 3 app, pre-rendered to static HTML with `nuxt generate`
- `terraform/`: AWS hosting (S3 static website bucket, CloudFront, ACM certificate in us-east-1, Route53), with state in Terraform Cloud (org `antoinedelia`, workspace `dentiste-auterive`)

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

- **Central content config:** `web/app.config.ts` (`defineAppConfig`) holds the practice data: name/title, phone, address, opening hours and Google Maps URLs. It also holds the nav menu (`navigation`, which supports one level of `children` dropdowns), the team (doctors with Doctolib links, and assistants) and the gallery list. Pages and components read it with `useAppConfig()`. To update practice info, staff, nav entries or gallery photos, edit this file, not the templates.
- **Images:** files in `web/public/` are rendered with `<NuxtImg>`. Team photos go in `public/team/` and gallery photos in `public/gallery/`; `app.config.ts` refers to them by filename only. Downloadable PDFs go in `public/files/`.
- **Routing:** file-based routing from `web/pages/`. A new page normally also needs an entry in `navigation` in `app.config.ts`.
- **SEO:** `app.vue` sets a global `titleTemplate` (`<page title> | <cabinet.title>`), `lang="fr"` and a default meta description. Each page calls `useHead({ title, meta })` to override them.
- **Styling:** Tailwind v4 through `@tailwindcss/vite`, with `@import "tailwindcss"` and the typography plugin in `assets/css/main.css`. `@nuxtjs/tailwindcss` and `tailwind.config.js` are still installed as well.
- **Base URL:** `app.baseURL` comes from the build-time env var `SITE_BASE_URL`, which defaults to `/`. CI sets it to `/dentiste-auterive/` for PR previews on GitHub Pages. Don't hardcode absolute paths like `href="/files/..."`: use `<NuxtLink>`, `<NuxtImg>`, or prefix with `useRuntimeConfig().app.baseURL`. Setting `NUXT_APP_BASE_URL` instead breaks prerendering. To test locally, run `SITE_BASE_URL=/dentiste-auterive/ npm run generate`.
- **Local builds with npm ≥ 12:** npm blocks install scripts, so `sharp` has no native binary and `generate` fails with IPX 500 errors. Fix it once with `(cd node_modules/sharp && npm run install)`.

## CI/CD (`.github/workflows/main.yml`)

- A path filter decides which jobs run: changes under `terraform/**` run the Terraform job (plan on PRs, `apply -auto-approve` on a push to `master`).
- `web/` is built on Node 24 with `npm ci && npm run generate`.
- **PRs** deploy the build to GitHub Pages as a preview.
- **Push to `master`** runs `aws s3 sync --delete` to the bucket (eu-west-1, OIDC role), then invalidates CloudFront.
- `workflow_dispatch` with `force_deploy` redeploys without any path changes.

Dependency upgrades have broken the build and been reverted several times (see the git history). After bumping packages, run `npm run generate` locally before pushing.
