import tailwindcss from "@tailwindcss/vite";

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
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxt/scripts',
  ]
})