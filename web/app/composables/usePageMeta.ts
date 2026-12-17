/**
 * Titre et description d'une page, repris pour les partages sur les réseaux
 * sociaux (Open Graph). Le titre est complété par le nom du cabinet
 * (voir titleTemplate dans app.vue).
 */
export function usePageMeta({ title, description }: { title: string, description: string }) {
  const config = useAppConfig()
  const fullTitle = `${title} | ${config.cabinet.title}`

  useSeoMeta({
    title,
    description,
    ogTitle: fullTitle,
    ogDescription: description,
  })
}
