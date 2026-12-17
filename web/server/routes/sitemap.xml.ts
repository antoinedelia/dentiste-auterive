import routes from '#sitemap-routes'

// Prérendu au build (nitro.prerender.routes) : le site publié contient un
// fichier statique /sitemap.xml.
export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig().public
  const urls = (routes as string[])
    // Les pages sont servies avec un "/" final (/equipe/)
    .map(path => `  <url><loc>${siteUrl}${path.endsWith('/') ? path : `${path}/`}</loc></url>`)
    .join('\n')

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
})
