<!-- Page d'erreur (page introuvable, erreur inattendue), affichée avec le menu et le pied de page du site -->
<template>
  <NuxtLayout>
    <section class="container mx-auto px-6 py-24 text-center">
      <p class="text-6xl font-extrabold text-sky-700">
        {{ is404 ? '404' : 'Oups' }}
      </p>
      <h1 class="mt-4 text-3xl font-bold text-slate-800">
        {{ is404 ? 'Page introuvable' : 'Une erreur est survenue' }}
      </h1>
      <p class="mx-auto mt-4 max-w-xl text-lg text-slate-600">
        {{ is404
          ? 'La page que vous cherchez n\'existe pas ou a été déplacée.'
          : 'Nous sommes désolés, la page n\'a pas pu s\'afficher. Veuillez réessayer dans quelques instants.' }}
      </p>
      <div class="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <button
          type="button"
          class="rounded-lg bg-sky-600 px-6 py-3 font-bold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          @click="clearError({ redirect: '/' })"
        >
          Retour à l'accueil
        </button>
        <NuxtLink
          to="/plan-acces"
          class="font-semibold text-sky-700 hover:underline"
        >
          Nous contacter
        </NuxtLink>
      </div>
    </section>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const is404 = computed(() => props.error?.statusCode === 404)

useHead({
  title: is404.value ? 'Page introuvable' : 'Erreur',
  meta: [{ name: 'robots', content: 'noindex' }],
})
</script>
