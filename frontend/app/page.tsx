'use client'

/**
 * Landing page: hero, features, how it works, audience, CTA, footer.
 * Redirects to dashboard if user is authenticated.
 */
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from './lib/store'
import Link from 'next/link'
import { useTranslations } from './lib/translations'
import { Navbar } from './components/Navbar'

export default function HomePage() {
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const t = useTranslations('common')
  const tHome = useTranslations('home')

  useEffect(() => {
    setMounted(true)
    if (isAuthenticated()) {
      router.push('/dashboard')
    }
  }, [router])

  return (
    <div className="min-h-screen bg-[#faf9f7] text-slate-800 overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-[88vh] flex flex-col items-center justify-center px-4 pt-20 pb-24 bg-gradient-to-b from-amber-50/80 via-[#faf9f7] to-[#faf9f7] bg-dots">
        <div className="absolute inset-0 bg-gradient-to-t from-[#faf9f7] via-transparent to-amber-50/40 pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <p className="text-sm font-semibold tracking-widest uppercase text-amber-600/90 mb-4">
            AI Illustrated Stories
          </p>
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.1]">
            <span className="block">{tHome('title')}</span>
            <span className="block mt-1 bg-gradient-to-r from-primary-600 via-indigo-600 to-amber-600 bg-clip-text text-transparent">
              {tHome('heroTagline')}
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-10">
            {tHome('subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-semibold text-lg shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/25 hover:-translate-y-0.5 transition-all duration-200"
            >
              {t('register')}
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-slate-800 border-2 border-slate-200 rounded-2xl font-semibold text-lg hover:border-primary-300 hover:bg-primary-50/50 transition-all duration-200"
            >
              {t('login')}
            </Link>
          </div>
        </div>
        {/* Decorative book/sparkle */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 opacity-20 pointer-events-none" aria-hidden>
          <svg width="120" height="80" viewBox="0 0 120 80" fill="none" className="text-primary-500">
            <path d="M30 20h60v50H30V20z" stroke="currentColor" strokeWidth="1.5" fill="none" rx="4" />
            <path d="M30 20h60" stroke="currentColor" strokeWidth="1.5" />
            <path d="M45 35h30M45 45h25M45 55h20" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
            <div className="group p-8 rounded-3xl bg-slate-50/80 border border-slate-100 hover:border-primary-200 hover:shadow-xl hover:shadow-primary-500/5 transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center mb-6 text-white shadow-lg shadow-primary-500/25 group-hover:scale-105 transition-transform">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{tHome('aiStorytelling')}</h3>
              <p className="text-slate-600 leading-relaxed">{tHome('aiStorytellingDesc')}</p>
            </div>
            <div className="group p-8 rounded-3xl bg-slate-50/80 border border-slate-100 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center mb-6 text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{tHome('visualGeneration')}</h3>
              <p className="text-slate-600 leading-relaxed">{tHome('visualGenerationDesc')}</p>
            </div>
            <div className="group p-8 rounded-3xl bg-slate-50/80 border border-slate-100 hover:border-amber-200 hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center mb-6 text-white shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{tHome('bilingualSupport')}</h3>
              <p className="text-slate-600 leading-relaxed">{tHome('bilingualSupportDesc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4 bg-slate-50/50">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">{tHome('howItWorks')}</h2>
          <p className="text-slate-600 text-lg">{tHome('howItWorksSub')}</p>
        </div>
        <div className="max-w-5xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: 1, title: tHome('step1Title'), desc: tHome('step1Desc'), icon: '💡' },
              { step: 2, title: tHome('step2Title'), desc: tHome('step2Desc'), icon: '✍️' },
              { step: 3, title: tHome('step3Title'), desc: tHome('step3Desc'), icon: '🎨' },
              { step: 4, title: tHome('step4Title'), desc: tHome('step4Desc'), icon: '📄' },
            ].map((item, i) => (
              <div key={item.step} className="relative">
                {i < 3 && (
                  <div className="hidden lg:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary-200 to-transparent" />
                )}
                <div className="relative bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl mb-4">
                    {item.icon}
                  </div>
                  <span className="inline-block text-xs font-bold text-primary-600 mb-2">{tHome('stepLabel')} {item.step}</span>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For everyone */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">{tHome('forEveryone')}</h2>
        </div>
        <div className="max-w-4xl mx-auto grid sm:grid-cols-3 gap-6">
          <div className="text-center p-6 rounded-2xl bg-gradient-to-b from-primary-50 to-white border border-primary-100">
            <div className="text-4xl mb-3">👨‍👩‍👧</div>
            <h3 className="font-bold text-slate-900 mb-2">{tHome('forParents')}</h3>
            <p className="text-slate-600 text-sm">{tHome('forParentsDesc')}</p>
          </div>
          <div className="text-center p-6 rounded-2xl bg-gradient-to-b from-amber-50 to-white border border-amber-100">
            <div className="text-4xl mb-3">📚</div>
            <h3 className="font-bold text-slate-900 mb-2">{tHome('forTeachers')}</h3>
            <p className="text-slate-600 text-sm">{tHome('forTeachersDesc')}</p>
          </div>
          <div className="text-center p-6 rounded-2xl bg-gradient-to-b from-indigo-50 to-white border border-indigo-100">
            <div className="text-4xl mb-3">✒️</div>
            <h3 className="font-bold text-slate-900 mb-2">{tHome('forWriters')}</h3>
            <p className="text-slate-600 text-sm">{tHome('forWritersDesc')}</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-gradient-to-br from-slate-900 via-slate-800 to-primary-900 text-white">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{tHome('startCreating')}</h2>
          <p className="text-slate-300 mb-8">{tHome('ctaSub')}</p>
          <Link
            href="/auth/register"
            className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-white text-slate-900 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl hover:bg-slate-50 hover:-translate-y-0.5 transition-all duration-200"
          >
            {t('register')}
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-slate-900 text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm">{tHome('footerTagline')}</p>
          <div className="flex items-center gap-6">
            <Link href="/auth/login" className="text-sm hover:text-white transition-colors">
              {t('login')}
            </Link>
            <Link href="/auth/register" className="text-sm hover:text-white transition-colors">
              {t('register')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
