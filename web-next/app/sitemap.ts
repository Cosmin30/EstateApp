import type { MetadataRoute } from 'next'
import { SITE_URL, getProperties } from '@/lib/api'

export const dynamic = 'force-dynamic'

/** sitemap.xml generat din anunțurile publicate (paginat prin API). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/properties`, changeFrequency: 'hourly', priority: 0.9 },
  ]
  let page = 1
  let totalPages = 1
  do {
    const { data, pagination } = await getProperties(new URLSearchParams({ page: String(page), limit: '50' }))
    totalPages = pagination.totalPages
    data.forEach((p) => entries.push({ url: `${SITE_URL}/properties/${p._id}`, lastModified: p.updatedAt ?? p.publishedAt, priority: 0.7 }))
    page += 1
  } while (page <= totalPages)
  return entries
}
