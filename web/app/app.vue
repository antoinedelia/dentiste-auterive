<!-- app.vue -->
<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup>
// On récupère notre configuration globale
const config = useAppConfig()

// On utilise useHead pour définir les balises globales
useHead({
  // titleTemplate permet de définir un modèle pour les titres de toutes les pages.
  // %s sera automatiquement remplacé par le titre de la page en cours.
  titleTemplate: (pageTitle) => {
    if (pageTitle) {
      // Si une page a un titre, on l'affiche suivi du nom du cabinet
      return `${pageTitle} | ${config.cabinet.title}`
    }
    // Sinon (pour la page d'accueil par exemple), on affiche le titre complet
    return config.cabinet.title
  },
  htmlAttrs: {
    lang: 'fr' // Important pour le SEO et l'accessibilité
  },
  meta: [
    // Description par défaut, chaque page pourra la surcharger
    { name: 'description', content: 'Cabinet dentaire des docteurs DELIA, MERIEUX et REGIS à Auterive. Soins, implants, orthodontie et esthétique du sourire.' },
    // Auteur du site
    { name: 'author', content: 'Cabinet Dentaire Michelet' }
  ],
  link: [
    // Ici on pourrait ajouter des liens globaux, comme pour une icône de site (favicon)
    { rel: 'icon', type: 'image/x-icon', href: `${useRuntimeConfig().app.baseURL}favicon.ico` }
  ]
})

// Référencement : URL canonique et partage sur les réseaux sociaux.
// Les URL pointent toujours vers le site de production, même dans les
// aperçus de PR (GitHub Pages), qui ne doivent pas être indexés.
const { siteUrl, indexable } = useRuntimeConfig().public
const route = useRoute()
// Les pages sont servies avec un "/" final (/equipe/) : l'URL canonique aussi.
const canonicalUrl = computed(() => `${siteUrl}${route.path.endsWith('/') ? route.path : `${route.path}/`}`)

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }],
})

useSeoMeta({
  ogType: 'website',
  ogLocale: 'fr_FR',
  ogSiteName: config.cabinet.title,
  ogUrl: canonicalUrl,
  ogImage: `${siteUrl}/og-image.jpg`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Le cabinet dentaire Michelet à Auterive',
  twitterCard: 'summary_large_image',
  robots: indexable ? undefined : 'noindex, nofollow',
})
</script>

<style>
/* Vos styles globaux (s'il y en a) restent ici */
</style>
