'use client'

/**
 * Create story form: title, idea, setting, style, characters, language.
 * Calls API to generate story + scenes. Handles quota exceeded (503).
 */
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '../../lib/store'
import { storyAPI, CharacterProfile } from '../../lib/api'
import { useTranslations } from '../../lib/translations'
import { useLanguageStore } from '../../lib/store'
import toast from 'react-hot-toast'
import { Navbar } from '../../components/Navbar'

export default function CreateStoryPage() {
  const [title, setTitle] = useState('')
  const [idea, setIdea] = useState('')
  const [setting, setSetting] = useState('')
  const [style, setStyle] = useState('')
  const [scenesCount, setScenesCount] = useState(5)
  const [characters, setCharacters] = useState<CharacterProfile[]>([])
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [quotaExceeded, setQuotaExceeded] = useState(false)
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const { locale } = useLanguageStore()
  const t = useTranslations('common')
  const tStory = useTranslations('story')

  useEffect(() => {
    setMounted(true)
    if (!isAuthenticated()) {
      router.push('/auth/login')
    }
  }, [router])

  if (!mounted) {
    return null
  }

  if (!isAuthenticated()) {
    return null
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
    setQuotaExceeded(false)

    try {
      const story = await storyAPI.generate({
        title,
        idea,
        setting,
        style,
        language: locale, // Use current locale from store
        scenes_count: scenesCount,
        characters: characters.filter((c) => c.name && c.description),
      })
      toast.success(tStory('generateSuccess'))
      router.push(`/story/${story.id}`)
    } catch (error: any) {
      console.error('Story generation error:', error)
      
      // Check for quota exceeded error
      const errorData = error?.response?.data
      const isQuotaError = 
        errorData?.error_type === 'QUOTA_EXCEEDED' ||
        error?.response?.status === 503 ||
        (error?.response?.data?.message && error.response.data.message.toLowerCase().includes('quota'))
      
      if (isQuotaError) {
        setQuotaExceeded(true)
        toast.error(tStory('quotaExceeded'), {
          duration: 5000,
        })
      } else {
        const errorMessage = errorData?.message || errorData?.detail || error?.message || tStory('generateError')
        toast.error(errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8 md:p-10 border border-slate-100">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8">{tStory('createStory')}</h1>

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
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {tStory('scenesCount')}
              </label>
              <input
                type="number"
                min="3"
                max="10"
                value={scenesCount}
                onChange={(e) => setScenesCount(parseInt(e.target.value) || 5)}
                placeholder={tStory('scenesCountPlaceholder')}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-slate-900 placeholder:text-slate-400"
              />
              <p className="mt-1 text-sm text-slate-500">{tStory('scenesCountHint')}</p>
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

            {quotaExceeded && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                <p className="text-sm text-yellow-800">
                  <strong>{t('success')}:</strong> {tStory('quotaNotice')}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || quotaExceeded}
              className="w-full py-3.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg mt-6"
            >
              {loading ? t('loading') : quotaExceeded ? tStory('aiUnavailable') : tStory('generate')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

