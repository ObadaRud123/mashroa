/**
 * i18n message bundles for next-intl.
 * Used by Providers to pass locale-specific strings.
 */
import enMessages from '../../messages/en.json'
import arMessages from '../../messages/ar.json'

export const messages = {
  en: enMessages,
  ar: arMessages,
}

export type Locale = 'en' | 'ar'

