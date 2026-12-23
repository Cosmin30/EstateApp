import { api } from './client'
import type { Property } from '../types/property'

export type AgentPropertyInput = Omit<Property, '_id' | 'pricePerSqm' | 'agent' | 'priceHistory' | 'priceChange'>
export const listAgentProperties = async (signal?: AbortSignal) =>
  (await api.get<{ data: Property[] }>('/agent/properties', { signal })).data.data
export const getAgentProperty = async (id: string, signal?: AbortSignal) =>
  (await api.get<{ data: Property }>(`/agent/properties/${id}`, { signal })).data.data
export const saveAgentProperty = async (body: AgentPropertyInput, id?: string) =>
  (await (id ? api.patch<{ data: Property }>(`/agent/properties/${id}`, {
    ...body, yearBuilt: body.yearBuilt ?? null, floor: body.floor ?? null, totalFloors: body.totalFloors ?? null,
  }) : api.post<{ data: Property }>('/agent/properties', body))).data.data
export const changePropertyStatus = async (id: string, status: 'published' | 'archived') =>
  (await api.patch<{ data: Property }>(`/agent/properties/${id}`, { status })).data.data
export async function uploadPropertyImages(files: File[]) {
  const form = new FormData()
  files.forEach((file) => form.append('images', file))
  return (await api.post<{ data: Property['images'] }>('/agent/images', form, {
    headers: { 'Content-Type': undefined },
    timeout: 60000,
  })).data.data
}
