import { api } from './api'
import type {
  AuthSession,
  LoginPayload,
  RegisterPayload,
  User,
} from '../types/auth'

interface ApiEnvelope<T> {
  success: boolean
  data: T
}

export async function loginRequest(
  payload: LoginPayload,
): Promise<AuthSession> {
  const response = await api.post<ApiEnvelope<AuthSession>>(
    '/auth/login',
    payload,
  )
  return response.data.data
}

export async function registerRequest(
  payload: RegisterPayload,
): Promise<AuthSession> {
  const response = await api.post<ApiEnvelope<AuthSession>>(
    '/auth/register',
    payload,
  )
  return response.data.data
}

export async function getMeRequest(): Promise<User> {
  const response = await api.get<ApiEnvelope<{ user: User }>>('/auth/me')
  return response.data.data.user
}
