'use client'

/**
 * Dashboard: list user's stories with thumbnails, edit/view/delete actions.
 * Protected; redirects to login if not authenticated.
 */
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '../lib/store'
import { storyAPI, Story } from '../lib/api'
import { useTranslations } from '../lib/translations'
import Link from 'next/link'
import { Navbar } from '../components/Navbar'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const t = useTranslations('common')
  const tStory = useTranslations('story')
  const tDashboard = useTranslations('dashboard')

  const loadStories = async () => {
    try {
      const data = await storyAPI.getAll()
      setStories(data)
    } catch (error) {
      toast.error(tDashboard('loadError'))
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(tDashboard('deleteConfirm'))) return

    try {
      await storyAPI.delete(id)
      toast.success(tDashboard('deleteSuccess'))
      loadStories()
    } catch (error) {
      toast.error(tDashboard('deleteError'))
    }
  }

  useEffect(() => {
    setMounted(true)
    if (!isAuthenticated()) {
      router.push('/auth/login')
      return
    }

    loadStories()
  }, [router])

  if (!mounted) {
    return null
  }

  if (!isAuthenticated()) {
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent mb-4"></div>
          <p className="text-slate-600 text-lg font-medium">{t('loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">{tDashboard('title')}</h1>
            <p className="text-slate-600">{tDashboard('welcome')}, {stories.length} {stories.length === 1 ? t('story') : t('stories')}</p>
          </div>
          <Link
            href="/story/create"
            className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold"
          >
            + {tStory('createStory')}
          </Link>
        </div>

        {stories.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg border border-slate-100">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <p className="text-slate-600 text-xl mb-6 font-medium">{tStory('noStories')}</p>
            <Link
              href="/story/create"
              className="inline-block px-8 py-3.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold"
            >
              {tStory('createStory')}
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {stories.map((story) => (
              <div
                key={story.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 border border-slate-100 overflow-hidden flex flex-col"
              >
                {/* Image Section */}
                {story.first_image_url ? (
                  <div className="relative w-full h-64 bg-slate-100 overflow-hidden">
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${story.first_image_url}`}
                      alt={story.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="relative w-full h-64 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                    <div className="text-center">
                      <svg className="w-16 h-16 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="text-slate-500 text-sm font-medium">{t('noImageYet')}</p>
                    </div>
                  </div>
                )}

                {/* Content Section */}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <h2 className="text-2xl font-bold text-slate-900 flex-1 pr-2 line-clamp-2">{story.title}</h2>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${
                      story.status === 'completed' 
                        ? 'bg-green-100 text-green-800' 
                        : story.status === 'generating'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {story.status === 'completed' ? t('success') : story.status === 'generating' ? t('loading') : story.status}
                    </span>
                  </div>
                  
                  <p className="text-slate-600 mb-4 line-clamp-3 leading-relaxed flex-1">{story.idea}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                    <span className="text-sm text-slate-500 font-medium">
                      {story.scenes_count ?? story.scenes?.length ?? 0} {tStory('scenes')}
                    </span>
                    <div className="flex gap-2">
                      <Link
                        href={`/story/${story.id}/edit`}
                        className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                      >
                        {t('edit')}
                      </Link>
                      <Link
                        href={`/story/${story.id}`}
                        className="px-5 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                      >
                        {t('view')}
                      </Link>
                      <button
                        onClick={() => handleDelete(story.id)}
                        className="px-5 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

