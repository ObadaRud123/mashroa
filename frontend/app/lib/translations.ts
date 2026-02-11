'use client'

/**
 * Translation hook wrapping next-intl.
 * Warns in dev when keys are missing from en.json or ar.json.
 */
import { useTranslations as useNextIntlTranslations } from 'next-intl'

const isDevelopment = typeof window !== 'undefined' && process.env.NODE_ENV === 'development'

export function useTranslations(namespace: string) {
  const t = useNextIntlTranslations(namespace)

  return (key: string, values?: Record<string, any>): string => {
    try {
      const translation = t(key, values)
      
      // In development, warn if translation is missing (returns the key)
      if (isDevelopment && translation === `${namespace}.${key}`) {
        console.warn(
          `[i18n] Missing translation: ${namespace}.${key}`,
          '\nPlease add this key to both en.json and ar.json'
        )
      }
      
      return translation
    } catch (error) {
      if (isDevelopment) {
        console.warn(
          `[i18n] Translation error for ${namespace}.${key}:`,
          error
        )
      }
      // Fallback to key if translation fails
      return key
    }
  }
}

