import { useCallback, useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { AuthContext } from './auth-context'
import { TOKEN_STORAGE_KEY } from '../services/api'
import {
  getMeRequest,
  loginRequest,
  registerRequest,
} from '../services/authService'
import type {
  AuthSession,
  LoginPayload,
  RegisterPayload,
  User,
} from '../types/auth'

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY),
  )
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),
  )

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!storedToken) return

    let cancelled = false

    getMeRequest()
      .then((currentUser) => {
        if (!cancelled) {
          setUser(currentUser)
        }
      })
      .catch(() => {
        if (cancelled) return
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (!cancelled) {
          setInitializing(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const persistSession = useCallback((session: AuthSession) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, session.token)
    setToken(session.token)
    setUser(session.user)
  }, [])

  const login = useCallback(
    async (payload: LoginPayload) => {
      const session = await loginRequest(payload)
      persistSession(session)
      return session.user
    },
    [persistSession],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const session = await registerRequest(payload)
      persistSession(session)
      return session.user
    },
    [persistSession],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      initializing,
      login,
      register,
      logout,
    }),
    [user, token, initializing, login, register, logout],
  )

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  )
}
