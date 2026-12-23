import { api } from './client'
import type { User } from '../types/auth'
export interface Viewing {
  _id: string
  property: { _id: string; title: string; address: { city: string } } | null
  agent: { _id: string; name: string } | string
  requester: { _id: string; name: string } | string
  startsAt: string
  status: 'pending' | 'confirmed' | 'cancelled'
  note: string
}
export const fetchViewings = async (signal?: AbortSignal) => (await api.get<{ data: Viewing[] }>('/viewings', { signal })).data.data
export const requestViewing = (id: string, startsAt: string, note: string) => api.post(`/viewings/${id}`, { startsAt, note })
export const updateViewing = (id: string, status: 'confirmed' | 'cancelled') => api.patch(`/viewings/${id}`, { status })
export const updateProfile = async (name: string) => (await api.patch<{ data: User }>('/profile', { name })).data.data
