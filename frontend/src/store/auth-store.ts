import { create } from 'zustand'
import type { UserProfile } from '../types/cognitive'

const STORAGE_KEY = 'cognitive_care_session'

interface PersistedSession {
  accessToken: string
  refreshToken: string
  user: UserProfile
}

function loadSession(): PersistedSession | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PersistedSession>
    if (parsed.accessToken && parsed.refreshToken && parsed.user) {
      return parsed as PersistedSession
    }
    return null
  } catch {
    return null
  }
}

function saveSession(session: PersistedSession | null) {
  try {
    if (session) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

interface AuthState {
  accessToken: string
  refreshToken: string
  user: UserProfile | null
  setSession: (accessToken: string, refreshToken: string, user: UserProfile) => void
  clearSession: () => void
}

const initial = loadSession()

export const useAuthStore = create<AuthState>(set => ({
  accessToken: initial?.accessToken ?? '',
  refreshToken: initial?.refreshToken ?? '',
  user: initial?.user ?? null,

  setSession: (accessToken, refreshToken, user) => {
    saveSession({ accessToken, refreshToken, user })
    set({ accessToken, refreshToken, user })
  },

  clearSession: () => {
    saveSession(null)
    set({ accessToken: '', refreshToken: '', user: null })
  },
}))
