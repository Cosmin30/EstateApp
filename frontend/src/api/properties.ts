import { api } from './client'
import type { ApiList, Facets, Property, PropertyFilters } from '../types/property'
import { toQuery } from '../utils/filters'

export interface ListParams extends PropertyFilters {
  west?: number
  east?: number
  south?: number
  north?: number
  page?: number
  limit?: number
  featured?: boolean
}

export async function fetchProperties(params: ListParams, signal?: AbortSignal) {
  const { west, east, south, north, ...filters } = params
  const { data } = await api.get<ApiList<Property>>('/properties', { params: { ...toQuery(filters), west, east, south, north }, signal })
  return data
}

export async function fetchProperty(id: string, signal?: AbortSignal) {
  const { data } = await api.get<{ data: Property }>(`/properties/${id}`, { signal })
  return data.data
}

export async function fetchSimilar(id: string, signal?: AbortSignal) {
  const { data } = await api.get<{ data: Property[] }>(`/properties/${id}/similar`, { signal })
  return data.data
}

export async function fetchFacets(signal?: AbortSignal) {
  const { data } = await api.get<{ data: Facets }>('/properties/facets', { signal })
  return data.data
}

export async function fetchCompare(ids: string[], signal?: AbortSignal) {
  const { data } = await api.get<{ data: Property[]; missing: string[] }>('/properties/compare', {
    params: { ids: ids.join(',') },
    signal,
  })
  return data
}

export async function sendContactRequest(id: string, body: { name: string; email: string; phone?: string; message: string }) {
  const { data } = await api.post<{ message: string }>(`/properties/${id}/contact`, body)
  return data
}
