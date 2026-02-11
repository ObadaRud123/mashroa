'use client'

/**
 * Edit story page: update title, idea, setting, style, characters.
 * Protected route. Loads existing story by ID.
 */
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuthStore } from '../../../lib/store'
import { storyAPI, CharacterProfile } from '../../../lib/api'
import { useTranslations } from '../../../lib/translations'
import toast from 'react-hot-toast'
import { Navbar } from '../../../components/Navbar'

export default function EditStoryPage() {
  const [title, setTitle] = useState('')
  const [idea, setIdea] = useState('')
  const [setting, setSetting] = useState('')
  const [style, setStyle] = useState('')
  const [characters, setCharacters] = useState<CharacterProfile[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingStory, setLoadingStory] = useState(true)
  const [mounted, setMounted] = useState(false)
  const params = useParams()
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const t = useTranslations('common')
  const tStory = useTranslations('story')

  useEffect(() => {
    setMounted(true)
    if (!isAuthenticated()) {
      router.push('/auth/login')
      return
    }

    loadStory()
  }, [params.id, router])

  const loadStory = async () => {
    try {
      const story = await storyAPI.getById(params.id as string)
      setTitle(story.title)
      setIdea(story.idea)
      setSetting(story.setting)
      setStyle(story.style)
      setCharacters(story.characters || [])
    } catch (error) {
      toast.error(tStory('loadError'))
      router.push('/dashboard')
    } finally {
      setLoadingStory(false)
    }
  }

  if (!mounted || !isAuthenticated()) {
    return null
  }

  if (loadingStory) {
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

  const addCharacter = () => {
    setCharacters([
      ...characters,
      {
        name: '',
        description: '',
        appearance: {},
        personality: '',
      },
    ])
  }

  const updateCharacter = (index: number, field: string, value: any) => {
    const updated = [...characters]
    if (field === 'appearance') {
      updated[index].appearance = { ...updated[index].appearance, ...value }
    } else {
      ;(updated[index] as any)[field] = value
    }
    setCharacters(updated)
  }

  const removeCharacter = (index: number) => {
    setCharacters(characters.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const updateData = {
        title,
        idea,
        setting,
        style,
        characters: characters.filter((c) => c.name && c.description).map((c) => ({
          name: c.name,
          description: c.description,
          appearance: c.appearance || {},
          personality: c.personality || '',
        })),
      }
      
      console.log('Updating story with data:', updateData)
      await storyAPI.update(params.id as string, updateData)
      toast.success(tStory('updateSuccess'))
      router.push(`/story/${params.id}`)
    } catch (error: any) {
      console.error('Story update error:', error)
      console.error('Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        code: error?.code,
      })
      
      let errorMessage = tStory('updateError')
      if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
        errorMessage = tStory('networkError')
      } else if (error?.response?.data?.detail) {
        errorMessage = error.response.data.detail
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error?.message) {
        errorMessage = error.message
      }
      
      toast.error(errorMessage, { duration: 5000 })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8 md:p-10 border border-slate-100">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8">{tStory('editStory')}</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {tStory('title')}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tStory('enterTitle')}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {tStory('idea')}
              </label>
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder={tStory('describeIdea')}
                required
                rows={4}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {tStory('setting')}
              </label>
              <input
                type="text"
                value={setting}
                onChange={(e) => setSetting(e.target.value)}
                placeholder={tStory('settingPlaceholder')}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {tStory('style')}
              </label>
              <input
                type="text"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder={tStory('stylePlaceholder')}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-semibold text-slate-700">
                  {tStory('characters')} <span className="text-slate-400 font-normal">({t('optional')})</span>
                </label>
                <button
                  type="button"
                  onClick={addCharacter}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition font-semibold text-slate-700"
                >
                  + {tStory('addCharacter')}
                </button>
              </div>

              {characters.map((char, index) => (
                <div key={index} className="mb-4 p-5 border border-slate-200 rounded-xl bg-slate-50">
                  <div className="flex justify-between mb-4">
                    <h3 className="font-semibold text-slate-900">{t('character')} {index + 1}</h3>
                    <button
                      type="button"
                      onClick={() => removeCharacter(index)}
                      className="text-red-500 hover:text-red-700 font-semibold"
                    >
                      {t('remove')}
                    </button>
                  </div>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder={tStory('characterName')}
                      value={char.name}
                      onChange={(e) => updateCharacter(index, 'name', e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
                    />
                    <textarea
                      placeholder={tStory('characterDescription')}
                      value={char.description}
                      onChange={(e) => updateCharacter(index, 'description', e.target.value)}
                      rows={2}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400 resize-none"
                    />
                    <input
                      type="text"
                      placeholder={tStory('personalityTraits')}
                      value={char.personality}
                      onChange={(e) => updateCharacter(index, 'personality', e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
                    />
                    <div className="grid grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder={tStory('hairStyle')}
                        value={char.appearance.hair || ''}
                        onChange={(e) =>
                          updateCharacter(index, 'appearance', { hair: e.target.value })
                        }
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
                      />
                      <input
                        type="text"
                        placeholder={tStory('clothingStyle')}
                        value={char.appearance.clothes || ''}
                        onChange={(e) =>
                          updateCharacter(index, 'appearance', { clothes: e.target.value })
                        }
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
                      />
                      <input
                        type="text"
                        placeholder={tStory('colorScheme')}
                        value={char.appearance.colors || ''}
                        onChange={(e) =>
                          updateCharacter(index, 'appearance', { colors: e.target.value })
                        }
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4 mt-6">
              <button
                type="button"
                onClick={() => router.push(`/story/${params.id}`)}
                className="flex-1 py-3.5 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 transition-all shadow-md hover:shadow-lg font-semibold text-lg"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg"
              >
                {loading ? t('loading') : t('saveChanges')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

