<template>
  <div class="bg-slate-50 text-slate-800">
    <!-- Lien d'évitement : permet aux utilisateurs du clavier de sauter le menu -->
    <a
      href="#contenu"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-sky-800 focus:shadow-lg"
    >
      Aller au contenu
    </a>
    <AppHeader />

    <main id="contenu">
      <slot />
    </main>
    
    <AppFooter />
  </div>
</template>

<script setup>
// Pas de script nécessaire ici pour l'instant
</script>