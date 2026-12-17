/**
 * schema.org structured data (JSON-LD), read by Google for the local
 * listing, breadcrumbs, etc. `key` prevents duplicates across pages.
 */
export function useJsonLd(key: string, data: Record<string, unknown>) {
  useHead({
    script: [{
      key: `jsonld-${key}`,
      type: 'application/ld+json',
      innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...data }),
    }],
  })
}

/** The practice's structured data id, so pages can refer to it */
export function usePracticeId() {
  return `${useRuntimeConfig().public.siteUrl}/#cabinet`
}
