import axios from 'axios'

const rawBaseUrl =
  import.meta.env.VITE_API_URL?.trim() || 'http://localhost:5000/api'

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '')
export const TOKEN_STORAGE_KEY = 'estatehub_token'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10_000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export interface ParsedApiError {
  message: string
  fieldErrors: Partial<Record<string, string>>
}

interface ApiErrorBody {
  message?: string
  errors?: Array<{ field?: string; message?: string }>
}

export function parseApiError(
  error: unknown,
  fallbackMessage: string,
): ParsedApiError {
  const fieldErrors: Partial<Record<string, string>> = {};

  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined

    if (Array.isArray(data?.errors)) {
      for (const item of data.errors) {
        if (item?.field && item?.message) {
          fieldErrors[item.field] = item.message
        }
      }
    }

    if (!error.response) {
      return {
        message:
          'Nu se poate conecta la serverul API. Verifică dacă backendul rulează.',
        fieldErrors,
      }
    }

    if (error.code === 'ECONNABORTED') {
      return {
        message: 'Serverul nu a răspuns la timp. Încearcă din nou.',
        fieldErrors,
      }
    }

    return {
      message:
        typeof data?.message === 'string' && data.message.trim()
          ? data.message
          : fallbackMessage,
      fieldErrors,
    }
  }

  if (error instanceof Error && error.message) {
    return { message: error.message, fieldErrors }
  }

  return { message: fallbackMessage, fieldErrors }
}
