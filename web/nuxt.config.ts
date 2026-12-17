import tailwindcss from "@tailwindcss/vite";

// Pages du site, remplies par le hook pages:extend, lues par la route sitemap.xml
const sitemapRoutes: string[] = []

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],

  app: {
    // '/' in production (AWS). The CI sets SITE_BASE_URL='/dentiste-auterive/'
    // for PR previews served from GitHub Pages under the repo sub-path.
    baseURL: process.env.SITE_BASE_URL || '/'
  },

  runtimeConfig: {
    public: {
      // URL du site en production (URL canoniques, Open Graph, sitemap)
      siteUrl: 'https://dr-delia-christophe.chirurgiens-dentistes.fr',
      // Les aperçus de PR (servis sous un sous-chemin) ne doivent pas être indexés
      indexable: !process.env.SITE_BASE_URL || process.env.SITE_BASE_URL === '/',
    },
  },

  // Liens internes avec "/" final : c'est l'URL que sert S3 (/equipe -> /equipe/),
  // ce qui évite une redirection et un doublon d'URL pour les moteurs de recherche.
  experimental: {
    defaults: {
      nuxtLink: {
        trailingSlash: 'append',
      },
    },
  },

  // sitemap.xml : liste des pages, générée au build (server/routes/sitemap.xml.ts)
  hooks: {
    'pages:extend'(pages) {
      const paths: string[] = []
      const collect = (list: typeof pages, prefix = '') => {
        for (const page of list) {
          const path = `${prefix}/${page.path}`.replace(/\/+/g, '/')
          if (!path.includes(':')) paths.push(path)
          if (page.children) collect(page.children, path)
        }
      }
      collect(pages)
      sitemapRoutes.splice(0, sitemapRoutes.length, ...paths.sort())
    },
  },
  nitro: {
    prerender: {
      routes: ['/sitemap.xml'],
      // Nuxt ajoute les pages au prérendu sans "/" final (/equipe), alors que les
      // liens en ont un (/equipe/) : chaque page serait rendue deux fois en
      // parallèle dans le même fichier equipe/index.html, qui peut alors être
      // corrompu. On ignore la forme sans "/" ; les pages sont trouvées par les liens.
      ignore: [
        (path: string) => !path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path.split('?')[0]!),
      ],
    },
    virtual: {
      '#sitemap-routes': () => `export default ${JSON.stringify(sitemapRoutes)}`,
    },
  },

  vite: {
    plugins: [
      tailwindcss(),
    ],
  },


  // Icônes embarquées dans le site : aucune requête vers l'API Iconify
  // (tiers) depuis le navigateur des visiteurs.
  icon: {
    provider: 'none',
    fallbackToApi: false,
    clientBundle: {
      scan: true,
    },
  },

  modules: [
    '@nuxt/eslint',
    '@nuxt/icon',
    '@nuxt/image',
  ]
})