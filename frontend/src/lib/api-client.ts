import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '../store/auth-store'
import type { AuthResponse } from '../types/cognitive'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
  timeout: 12000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

const authFreePaths = [
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
]

function isAuthFree(url?: string): boolean {
  if (!url) return false
  return authFreePaths.some(path => url.includes(path))
}

apiClient.interceptors.request.use(config => {
  if (!isAuthFree(config.url)) {
    const token = useAuthStore.getState().accessToken
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken, setSession, clearSession } = useAuthStore.getState()
  if (!refreshToken) {
    clearSession()
    return null
  }

  try {
    const response = await axios.post<AuthResponse>(
      `${import.meta.env.VITE_API_BASE_URL || '/'}api/v1/auth/refresh`,
      { refreshToken },
      { headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, timeout: 10000 }
    )
    setSession(response.data.accessToken, response.data.refreshToken, response.data.user)
    return response.data.accessToken
  } catch {
    clearSession()
    return null
  }
}

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthFree(original.url)
    ) {
      original._retry = true
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null
        })
      }
      const nextToken = await refreshPromise
      if (nextToken) {
        original.headers.Authorization = `Bearer ${nextToken}`
        return apiClient(original)
      }
    }
    return Promise.reject(error)
  }
)

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; errors?: Record<string, string> }
      | undefined
    if (data?.errors && Object.keys(data.errors).length > 0) {
      const details = Object.entries(data.errors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' · ')
      return `${data.message || 'Validation failed'} (${details})`
    }
    if (data?.message) return data.message
    if (err.response?.status === 401) return 'Invalid email or password.'
    if (err.response?.status === 409) return 'An account with this email already exists.'
    if (err.response?.status === 403) return 'You do not have permission to perform this action.'
  }
  return fallback
}

export default apiClient
