<!--
  Contenu tiers (YouTube, Google Maps) chargé uniquement après un clic du visiteur.
  Tant qu'il n'a pas cliqué, aucune requête n'est envoyée à Google : pas de cookie
  ni de traceur déposé sans consentement (recommandations CNIL).
-->
<template>
  <div class="relative overflow-hidden rounded-lg shadow-xl bg-slate-100">
    <iframe
      v-if="loaded"
      :src="src"
      :title="title"
      class="absolute inset-0 h-full w-full border-0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"
    />
    <div
      v-else
      class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <Icon
        :name="icon"
        class="h-12 w-12 text-sky-600"
      />
      <p class="max-w-md text-sm text-slate-600">
        Ce contenu est hébergé par {{ provider }}. En le chargeant, vous acceptez que
        {{ provider }} (Google) dépose des cookies et collecte des données de navigation.
      </p>
      <button
        type="button"
        class="rounded-lg bg-sky-600 px-5 py-2 font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        @click="loaded = true"
      >
        {{ buttonLabel }}
      </button>
      <a
        v-if="externalUrl"
        :href="externalUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="text-sm text-sky-700 underline hover:text-sky-900"
      >
        Ouvrir sur {{ provider }}
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  /** Identifiant d'une vidéo YouTube */
  youtubeId?: string
  /** URL "embed" d'une carte Google Maps */
  mapEmbedUrl?: string
  /** Titre accessible de l'iframe */
  title: string
}>()

const loaded = ref(false)

const isVideo = computed(() => Boolean(props.youtubeId))
const provider = computed(() => (isVideo.value ? 'YouTube' : 'Google Maps'))
const icon = computed(() => (isVideo.value ? 'heroicons:play-circle' : 'heroicons:map'))
const buttonLabel = computed(() => (isVideo.value ? 'Charger la vidéo' : 'Afficher la carte'))

// youtube-nocookie.com : mode "confidentialité renforcée" de YouTube.
// autoplay=1 : le visiteur a déjà cliqué, inutile de lui faire cliquer une seconde fois.
const src = computed(() =>
  isVideo.value
    ? `https://www.youtube-nocookie.com/embed/${props.youtubeId}?rel=0&autoplay=1`
    : props.mapEmbedUrl,
)
// La page "Plan d'accès" affiche déjà son propre lien vers Google Maps.
const externalUrl = computed(() =>
  isVideo.value ? `https://www.youtube.com/watch?v=${props.youtubeId}` : undefined,
)
</script>
