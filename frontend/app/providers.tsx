'use client'

/**
 * App providers: next-intl for i18n, hydrates auth/locale from localStorage.
 * Uses 'en' until mounted to avoid hydration mismatch.
 */
import { NextIntlClientProvider } from 'next-intl'
import { useEffect, useMemo, useState } from 'react'
import { useAuthStore, useLanguageStore } from './lib/store'
import { messages } from './lib/messages'

export function Providers({ children }: { children: React.ReactNode }) {
  const { loadFromStorage: loadAuth } = useAuthStore()
  const { locale, loadFromStorage: loadLanguage } = useLanguageStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      loadAuth()
      loadLanguage()
      setMounted(true)
    }
  }, [loadAuth, loadLanguage])

  // Use 'en' as default until mounted to prevent hydration mismatch
  // After mount, use the locale from store (which may be loaded from localStorage)
  const currentLocale = mounted ? locale : 'en'
  const currentMessages = useMemo(() => messages[currentLocale], [currentLocale])
  
  // Use UTC as default timezone to avoid hydration mismatches
  // This prevents server/client timezone differences
  const timeZone = 'UTC'

  return (
    <NextIntlClientProvider 
      locale={currentLocale} 
      messages={currentMessages}
      timeZone={timeZone}
    >
      {children}
    </NextIntlClientProvider>
  )
}

