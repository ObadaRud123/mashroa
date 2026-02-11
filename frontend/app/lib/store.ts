'use client'

/**
 * Zustand stores for auth and locale.
 * Auth: token + user, persisted in localStorage.
 * Locale: en/ar, updates document.dir for RTL.
 */
import { create } from 'zustand'
import { User } from './api'

interface AuthState {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  clearAuth: () => void
  isAuthenticated: () => boolean
  loadFromStorage: () => void
}

// Hydrate auth from localStorage on client (SSR-safe)
const getInitialAuthState = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        return { user, token }
      } catch (e) {
        // Invalid storage data
      }
    }
  }
  return { user: null, token: null }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  ...getInitialAuthState(),
  setAuth: (user, token) => {
    set({ user, token })
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
    }
  },
  clearAuth: () => {
    set({ user: null, token: null })
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  },
  isAuthenticated: () => {
    // Check both in-memory state and localStorage for reliability
    const state = get()
    if (state.token !== null && state.user !== null) {
      return true
    }
    // Fallback to localStorage check (for cases where state hasn't loaded yet)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token')
      const userStr = localStorage.getItem('user')
      return token !== null && userStr !== null
    }
    return false
  },
  loadFromStorage: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token')
      const userStr = localStorage.getItem('user')
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr)
          set({ user, token })
        } catch (e) {
          // Invalid storage data - clear it
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      } else {
        // Clear state if no valid storage
        set({ user: null, token: null })
      }
    }
  },
}))

export type Locale = 'en' | 'ar'

interface LanguageState {
  locale: Locale
  setLocale: (locale: Locale) => void
  loadFromStorage: () => void
}

// Always initialize with 'en' to prevent hydration mismatch
// Will be updated from localStorage after mount
const getInitialLanguageState = (): { locale: Locale } => {
  return { locale: 'en' }
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  ...getInitialLanguageState(),
  setLocale: (locale) => {
    set({ locale })
    if (typeof window !== 'undefined') {
      localStorage.setItem('locale', locale)
      // Update document attributes
      document.documentElement.lang = locale
      document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
    }
  },
  loadFromStorage: () => {
    if (typeof window !== 'undefined') {
      const savedLocale = localStorage.getItem('locale') as Locale
      if (savedLocale === 'en' || savedLocale === 'ar') {
        set({ locale: savedLocale })
        document.documentElement.lang = savedLocale
        document.documentElement.dir = savedLocale === 'ar' ? 'rtl' : 'ltr'
      } else {
        // Default to English if no valid locale found
        set({ locale: 'en' })
        document.documentElement.lang = 'en'
        document.documentElement.dir = 'ltr'
      }
    }
  },
}))

