'use client'

/**
 * Top navigation: logo, links (dashboard, create), language switcher (en/ar), auth.
 * Sticky, responsive with mobile menu. Updates document.dir for RTL.
 */
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useAuthStore, useLanguageStore } from '../lib/store'
import { useRouter, usePathname } from 'next/navigation'
import { useTranslations } from '../lib/translations'

export function Navbar() {
  const { user, clearAuth, isAuthenticated } = useAuthStore()
  const { locale, setLocale } = useLanguageStore()
  const router = useRouter()
  const pathname = usePathname()
  const t = useTranslations('common')
  const tAria = useTranslations('aria')
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const langDropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangDropdownOpen(false)
      }
    }
    if (isLangDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isLangDropdownOpen])

  const handleLanguageChange = (newLocale: 'en' | 'ar') => {
    setLocale(newLocale)
    setIsLangDropdownOpen(false)
  }

  const handleLogout = () => {
    clearAuth()
    setIsMobileMenuOpen(false)
    router.push('/')
  }

  const isActive = (path: string) => pathname === path

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/80 backdrop-blur-xl shadow-lg border-b border-slate-200/50'
          : 'bg-white/95 backdrop-blur-sm shadow-sm'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 group"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-xl blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative bg-gradient-to-br from-primary-600 to-indigo-600 p-2 rounded-xl">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
            </div>
            <span className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
              StoryGen
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {mounted && isAuthenticated() && (
              <Link
                href="/dashboard"
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  isActive('/dashboard')
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-primary-600'
                }`}
              >
                {t('dashboard')}
              </Link>
            )}
            <Link
              href="/story/create"
              className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                isActive('/story/create')
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-primary-600'
              }`}
            >
              {t('create')}
            </Link>

            {/* Language Switcher */}
            <div className="relative" ref={langDropdownRef}>
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-all duration-200"
                aria-label={tAria('changeLanguage')}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                  />
                </svg>
                <span className="hidden sm:block font-semibold">{locale.toUpperCase()}</span>
                <svg
                  className={`w-4 h-4 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {isLangDropdownOpen && (
                <div className={`absolute ${locale === 'ar' ? 'left-0' : 'right-0'} mt-2 w-40 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50`}>
                  <button
                    onClick={() => handleLanguageChange('en')}
                    className={`w-full ${locale === 'ar' ? 'text-right' : 'text-left'} px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 ${
                      locale === 'en'
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-lg">🇬🇧</span>
                    <span>English</span>
                    {locale === 'en' && (
                      <svg className={`w-4 h-4 ${locale === 'ar' ? 'mr-auto' : 'ml-auto'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={() => handleLanguageChange('ar')}
                    className={`w-full ${locale === 'ar' ? 'text-right' : 'text-left'} px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 ${
                      locale === 'ar'
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-lg">🇸🇦</span>
                    <span>العربية</span>
                    {locale === 'ar' && (
                      <svg className={`w-4 h-4 ${locale === 'ar' ? 'mr-auto' : 'ml-auto'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              )}
            </div>

            {mounted && isAuthenticated() ? (
              <>
                <div className="flex items-center gap-3 ml-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm">
                      {user?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-medium text-slate-700 hidden lg:block">
                      {user?.username}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
                  >
                    {t('logout')}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                <Link
                  href="/auth/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-primary-600 rounded-xl transition-all duration-200 hover:bg-slate-50"
                >
                  {t('login')}
                </Link>
                <Link
                  href="/auth/register"
                  className="px-4 py-2 text-sm font-semibold bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-primary-500/25 transition-all duration-200 transform hover:scale-105"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label={tAria('toggleMenu')}
          >
            {isMobileMenuOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 py-4 animate-in slide-in-from-top duration-200">
            <div className="flex flex-col gap-2">
              {isAuthenticated() && (
                <Link
                  href="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl font-medium transition-all ${
                    isActive('/dashboard')
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {t('dashboard')}
                </Link>
              )}
              <Link
                href="/story/create"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive('/story/create')
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('create')}
              </Link>

              {/* Language Switcher - Mobile */}
              <div className="px-4 py-3 border-t border-slate-200">
                <div className="flex items-center justify-between px-2 py-2 rounded-xl bg-slate-50">
                  <span className="text-sm font-medium text-slate-700">{t('language') || 'Language'}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleLanguageChange('en')}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        locale === 'en'
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      onClick={() => handleLanguageChange('ar')}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        locale === 'ar'
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      AR
                    </button>
                  </div>
                </div>
              </div>

              {mounted && isAuthenticated() ? (
                <div className="px-4 py-3 border-t border-slate-200 space-y-2">
                  <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-slate-50">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-semibold">
                      {user?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{user?.username}</p>
                      <p className="text-xs text-slate-500">{user?.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    {t('logout')}
                  </button>
                </div>
              ) : (
                <div className="px-4 py-3 border-t border-slate-200 space-y-2">
                  <Link
                    href="/auth/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full px-4 py-3 text-center font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    {t('login')}
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full px-4 py-3 text-center font-semibold bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-all"
                  >
                    {t('register')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

