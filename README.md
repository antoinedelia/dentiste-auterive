<div align="center">

# Cabinet Dentaire Michelet

Website of a dental practice in Auterive, France

**[dr-delia-christophe.chirurgiens-dentistes.fr](https://dr-delia-christophe.chirurgiens-dentistes.fr)**

[![Build & Deploy](https://github.com/antoinedelia/dentiste-auterive/actions/workflows/main.yml/badge.svg)](https://github.com/antoinedelia/dentiste-auterive/actions/workflows/main.yml)
![Nuxt](https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-AWS-844FBA?logo=terraform&logoColor=white)

</div>

<table>
  <tr>
    <td width="72%"><img src="docs/screenshots/home-desktop.png" alt="Home page on desktop"></td>
    <td width="28%"><img src="docs/screenshots/home-mobile.png" alt="Home page on mobile"></td>
  </tr>
</table>

## Features

- 🦷 **Practice info:** team with Doctolib booking links, services (implants, invisible orthodontics, whitening), gallery, map and opening hours
- ⚡ **Fully static:** pre-rendered with `nuxt generate`, served from S3 + CloudFront over HTTP/3
- 🔍 **SEO:** canonical URLs, Open Graph, generated `sitemap.xml`, JSON-LD (`Dentist`, `BreadcrumbList`, `Service`)
- 🍪 **Privacy first:** YouTube and Google Maps load only after the visitor clicks (CNIL rules), no tracking
- 🖼️ **Optimized images:** responsive WebP through `@nuxt/image`
- 👀 **PR previews:** every pull request is deployed to GitHub Pages

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | [Nuxt 4](https://nuxt.com), Vue 3, [Tailwind CSS 4](https://tailwindcss.com), `@nuxt/image`, `@nuxt/icon` |
| Hosting | AWS S3 (private, Origin Access Control), CloudFront, ACM, Route 53 |
| Infrastructure as code | Terraform, state in Terraform Cloud |
| CI/CD | GitHub Actions (OIDC to AWS), Dependabot |

## Architecture

```mermaid
flowchart LR
    Dev[Push to main] --> GHA[GitHub Actions]
    PR[Pull request] --> GHA
    GHA -- nuxt generate + s3 sync --> S3[(S3 bucket)]
    GHA -- preview --> Pages[GitHub Pages]
    GHA -- terraform apply --> AWS[AWS infra]
    User((Visitor)) --> R53[Route 53] --> CF[CloudFront]
    CF -- OAC --> S3
```

## Getting started

Requires Node 24.

```bash
cd web
npm ci              # install dependencies
npm run dev         # dev server on http://localhost:3000
npm run generate    # static build into .output/public
npx eslint .        # lint
```

Most content (practice details, opening hours, team, navigation, gallery) lives in [`web/app/app.config.ts`](web/app/app.config.ts), so routine updates don't touch the templates.

## Project structure

```
web/          Nuxt app (pages, components, content config, public assets)
terraform/    AWS hosting: S3, CloudFront, ACM certificate, Route 53
.github/      CI/CD workflow and Dependabot config
docs/         README screenshots
```

## Deployment

| Event | Result |
| --- | --- |
| Pull request | Build, lint, deploy a preview to GitHub Pages, `terraform plan` if `terraform/` changed |
| Push to `main` | Sync the build to S3, invalidate CloudFront, `terraform apply` if `terraform/` changed |
| Manual run (`force_deploy`) | Redeploy without any changes |

See [`CLAUDE.md`](CLAUDE.md) for detailed conventions (images, SEO, base URL, trailing slashes).
