'use client'

/**
 * Applies locale to document: lang and dir (RTL for Arabic).
 * Loads locale from localStorage on mount.
 */
import { useEffect } from 'react'
import { useLanguageStore } from '../lib/store'

export function HtmlAttributes() {
  const { locale, loadFromStorage } = useLanguageStore()

  useEffect(() => {
    // Load locale from storage on mount
    loadFromStorage()
  }, [loadFromStorage])

  useEffect(() => {
    // Update HTML attributes when locale changes
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale
      document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
    }
  }, [locale])

  return null
}

