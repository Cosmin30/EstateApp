import { api } from './client'
export interface ContactRequest {
  _id: string
  property: { _id: string; title: string } | null
  name: string
  email: string
  phone?: string
  message: string
  status: 'new' | 'read' | 'answered'
  createdAt: string
}
export const fetchRequests = async (signal?: AbortSignal) =>
  (await api.get<{ data: ContactRequest[] }>('/contact-requests', { signal })).data.data
export const updateRequest = (id: string, status: 'read' | 'answered') => api.patch(`/contact-requests/${id}`, { status })
