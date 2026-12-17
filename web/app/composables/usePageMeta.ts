/**
 * Page title and description, also used for social sharing (Open Graph).
 * The title gets the practice name appended (see titleTemplate in app.vue);
 * without a title (home page), the practice's full title is used.
 * Also adds the breadcrumb structured data on every page except the home page.
 */
export function usePageMeta({ title, description }: { title?: string, description: string }) {
  const config = useAppConfig()
  const fullTitle = title ? `${title} | ${config.cabinet.name}` : config.cabinet.title

  useSeoMeta({
    title,
    description,
    ogTitle: fullTitle,
    ogDescription: description,
  })

  const route = useRoute()
  if (route.path === '/') return

  // Page name from the menu (else its title), and URL with a trailing "/"
  const { siteUrl } = useRuntimeConfig().public
  const path = route.path.replace(/\/$/, '')
  const navEntries = config.navigation.flatMap(entry => [entry, ...(entry.children || [])])
  const name = navEntries.find(entry => entry.href === path)?.name || title || config.cabinet.name

  useJsonLd('breadcrumb', {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name, item: `${siteUrl}${path}/` },
    ],
  })
}
