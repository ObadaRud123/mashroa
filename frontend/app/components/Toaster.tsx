'use client'

/**
 * Toast notifications for success/error feedback.
 * Position changes with locale: top-right for LTR, top-left for RTL.
 */
import { Toaster as HotToaster } from 'react-hot-toast'
import { useLanguageStore } from '../lib/store'

export function Toaster() {
  const { locale } = useLanguageStore()
  const position = locale === 'ar' ? 'top-left' : 'top-right'

  return <HotToaster position={position} />
}

