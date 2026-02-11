'use client'

/**
 * Story view page: scenes with text and images, generate/regenerate/accept/reject.
 * Export to PDF. Protected route.
 */
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuthStore, useLanguageStore } from '../../lib/store'
import { storyAPI, sceneAPI, Story, Scene } from '../../lib/api'
import { useTranslations } from '../../lib/translations'
import toast from 'react-hot-toast'
import { Navbar } from '../../components/Navbar'
import jsPDF from 'jspdf'

export default function StoryPage() {
  const [story, setStory] = useState<Story | null>(null)
  const [loading, setLoading] = useState(true)
  const [generatingImages, setGeneratingImages] = useState<Set<string>>(new Set())
  const params = useParams()
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const { locale } = useLanguageStore()
  const t = useTranslations('common')
  const tStory = useTranslations('story')
  const tImage = useTranslations('image')
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login')
      return
    }

    loadStory()
  }, [params.id, router])

  const loadStory = async () => {
    try {
      const data = await storyAPI.getById(params.id as string)
      setStory(data)
    } catch (error) {
      toast.error(tStory('loadError'))
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateImage = async (scene: Scene, regenerate: boolean = false) => {
    setGeneratingImages((prev) => new Set(prev).add(scene.id))
    try {
      await sceneAPI.generateImage(scene.id, regenerate)
      toast.success(tImage('generateSuccess'))
      loadStory()
    } catch (error: any) {
      console.error('Image generation error:', error)
      const errorMessage = error?.response?.data?.detail || error?.message || tImage('generateError')
      
      // Check if it's a configuration error
      if (errorMessage.toLowerCase().includes('not configured') || errorMessage.toLowerCase().includes('stable diffusion')) {
        toast.error(tImage('notConfigured'), {
          duration: 6000,
        })
      } else {
        toast.error(errorMessage, {
          duration: 5000,
        })
      }
    } finally {
      setGeneratingImages((prev) => {
        const next = new Set(prev)
        next.delete(scene.id)
        return next
      })
    }
  }

  const handleAccept = async (sceneId: string) => {
    try {
      await sceneAPI.accept(sceneId)
      toast.success(tImage('acceptSuccess'))
      loadStory()
    } catch (error) {
      toast.error(tImage('acceptError'))
    }
  }

  const handleReject = async (sceneId: string) => {
    try {
      await sceneAPI.reject(sceneId)
      toast.success(tImage('rejectSuccess'))
      loadStory()
    } catch (error) {
      toast.error(tImage('rejectError'))
    }
  }

  const handleExportPDF = async () => {
    if (!story) return
    
    setExporting(true)
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const isRTL = locale === 'ar'
      
      // Set font direction
      if (isRTL) {
        pdf.setR2L(true)
      }
      
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 15
      const contentWidth = pageWidth - 2 * margin
      
      // Helper function to add a new page with header
      const addNewPage = () => {
        pdf.addPage()
        // Add subtle header line
        pdf.setDrawColor(200, 200, 200)
        pdf.setLineWidth(0.5)
        pdf.line(margin, 15, pageWidth - margin, 15)
        return 20
      }
      
      let yPosition = 10
      
      // Modern Title Section with elegant design
      const titlePadding = 15
      const titleBoxHeight = Math.max(15, 10) // Minimum height for title box
      
      // Calculate title height first
      pdf.setFontSize(32)
      pdf.setFont('helvetica', 'bold')
      const titleLines = pdf.splitTextToSize(story.title, contentWidth - (titlePadding * 2))
      const calculatedTitleHeight = Math.max(titleBoxHeight, titleLines.length * 7 + 10)
      
      // Draw elegant title box with subtle shadow effect
      // Shadow layer (offset)
      pdf.setFillColor(220, 220, 220)
      pdf.rect(margin + 1, yPosition + 1, contentWidth, calculatedTitleHeight, 'F')
      
      // Main title box with gradient-like effect (darker to lighter)
      pdf.setFillColor(59, 130, 246) // Primary blue
      pdf.rect(margin, yPosition, contentWidth, calculatedTitleHeight, 'F')
      
      // Add subtle border for depth
      pdf.setDrawColor(37, 99, 235) // Darker blue border
      pdf.setLineWidth(0.5)
      pdf.rect(margin, yPosition, contentWidth, calculatedTitleHeight, 'D')
      
      // Title text - centered and elegant
      pdf.setTextColor(255, 255, 255)
      const titleY = yPosition + (calculatedTitleHeight / 2) - ((titleLines.length - 1) * 3.5) + 3
      pdf.text(titleLines, pageWidth / 2, titleY, { 
        maxWidth: contentWidth - (titlePadding * 2), 
        align: 'center' 
      })
      
      yPosition += calculatedTitleHeight + 20
      
      // Reset text color
      pdf.setTextColor(0, 0, 0)
      
      // Process each scene
      for (let i = 0; i < story.scenes.length; i++) {
        const scene = story.scenes[i]
        
        // Check if we need a new page
        if (yPosition > pageHeight - 80) {
          yPosition = addNewPage()
        }
        
        // Modern Scene Header with background
        pdf.setFillColor(248, 250, 252) // Light gray background
        pdf.rect(margin, yPosition - 5, contentWidth, 10, 'F')
        
        // Scene number badge
        pdf.setFillColor(59, 130, 246)
        pdf.circle(isRTL ? pageWidth - margin - 5 : margin + 5, yPosition, 3, 'F')
        
        pdf.setFontSize(18)
        pdf.setFont('helvetica', 'bold')
        pdf.setTextColor(30, 41, 59) // Dark slate
        const sceneTitle = `${tStory('scene')} ${scene.scene_number}: ${scene.title}`
        pdf.text(sceneTitle, isRTL ? pageWidth - margin - 12 : margin + 12, yPosition + 3, { 
          maxWidth: contentWidth - 15, 
          align: isRTL ? 'right' : 'left' 
        })
        yPosition += 12
        
        // Add scene text with better spacing
        pdf.setFontSize(12)
        pdf.setFont('helvetica', 'normal')
        pdf.setTextColor(51, 65, 85) // Slate gray
        const sceneTextLines = pdf.splitTextToSize(scene.text, contentWidth - 5)
        pdf.text(sceneTextLines, margin + 2.5, yPosition, { 
          maxWidth: contentWidth - 5, 
          align: isRTL ? 'right' : 'left',
          lineHeightFactor: 1.5
        })
        yPosition += sceneTextLines.length * 5 + 8
        
        // Add image if available
        if (scene.image_url) {
          try {
            // Check if we need a new page for the image
            if (yPosition > pageHeight - 120) {
              yPosition = addNewPage()
            }
            
            // Add spacing before image
            yPosition += 5
            
            // Construct image URL - handle both absolute and relative paths
            let imageUrl = scene.image_url
            if (!imageUrl.startsWith('http')) {
              imageUrl = `${apiUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
            }
            
            console.log('Loading image from URL:', imageUrl)
            
            // Try multiple methods to load the image
            let imageDataUrl: string = ''
            let img: HTMLImageElement | null = null
            let foundExistingImage = false
            
            // Method 1: Try to use image already on the page (avoids CORS)
            try {
              const pageImages = document.querySelectorAll(`img[src*="${scene.image_url}"]`)
              if (pageImages.length > 0) {
                const existingImg = pageImages[0] as HTMLImageElement
                if (existingImg.complete && existingImg.naturalWidth > 0) {
                  // Image is already loaded, use it
                  const canvas = document.createElement('canvas')
                  canvas.width = existingImg.naturalWidth
                  canvas.height = existingImg.naturalHeight
                  const ctx = canvas.getContext('2d')
                  if (ctx) {
                    ctx.drawImage(existingImg, 0, 0)
                    imageDataUrl = canvas.toDataURL('image/png')
                    img = existingImg
                    foundExistingImage = true
                    console.log('Using existing image from page')
                  }
                }
              }
            } catch (e) {
              console.warn('Could not use existing image:', e)
            }
            
            if (!foundExistingImage) {
              try {
                // Method 2: Try fetch with credentials
                const response = await fetch(imageUrl, { 
                  mode: 'cors',
                  credentials: 'include',
                  cache: 'no-cache'
                })
                
                if (!response.ok) {
                  throw new Error(`HTTP ${response.status}: ${response.statusText}`)
                }
                
                const blob = await response.blob()
                imageDataUrl = await new Promise<string>((resolve, reject) => {
                  const reader = new FileReader()
                  reader.onloadend = () => {
                    if (typeof reader.result === 'string') {
                      resolve(reader.result)
                    } else {
                      reject(new Error('Failed to convert image to data URL'))
                    }
                  }
                  reader.onerror = () => reject(new Error('FileReader error'))
                  reader.readAsDataURL(blob)
                })
                
                console.log('Image loaded successfully via fetch')
              } catch (fetchError) {
                console.warn('Fetch failed, trying direct image load:', fetchError)
                
                // Method 3: Try loading image directly with canvas
                imageDataUrl = await new Promise<string>((resolve, reject) => {
                  const tempImg = new Image()
                  tempImg.crossOrigin = 'anonymous'
                  
                  const timeout = setTimeout(() => {
                    reject(new Error('Image load timeout'))
                  }, 20000) // Increased timeout
                  
                  tempImg.onload = () => {
                    clearTimeout(timeout)
                    // Create canvas to convert to data URL
                    const canvas = document.createElement('canvas')
                    canvas.width = tempImg.width
                    canvas.height = tempImg.height
                    const ctx = canvas.getContext('2d')
                    if (!ctx) {
                      reject(new Error('Failed to get canvas context'))
                      return
                    }
                    ctx.drawImage(tempImg, 0, 0)
                    try {
                      const dataUrl = canvas.toDataURL('image/png')
                      resolve(dataUrl)
                    } catch (e) {
                      reject(new Error('Failed to convert canvas to data URL'))
                    }
                  }
                  
                  tempImg.onerror = () => {
                    clearTimeout(timeout)
                    reject(new Error('Failed to load image'))
                  }
                  
                  tempImg.src = imageUrl
                })
                
                console.log('Image loaded successfully via canvas')
              }
              
              // Create image element to get dimensions if not already loaded
              if (!img) {
                img = new Image()
                await new Promise((resolve, reject) => {
                  const timeout = setTimeout(() => {
                    reject(new Error('Image dimension load timeout'))
                  }, 10000)
                  
                  img!.onload = () => {
                    clearTimeout(timeout)
                    resolve(null)
                  }
                  
                  img!.onerror = () => {
                    clearTimeout(timeout)
                    reject(new Error('Failed to load image for dimensions'))
                  }
                  
                  img!.src = imageDataUrl
                })
              }
            }
            
            // Ensure img and imageDataUrl are set before use
            if (!img || !imageDataUrl) {
              throw new Error('Failed to load image: img or imageDataUrl is not set')
            }
            
            console.log('Image dimensions:', img.width, 'x', img.height)
            
            // Calculate image dimensions with padding
            const imagePadding = 5
            const availableWidth = contentWidth - (imagePadding * 2)
            const imgWidth = availableWidth
            const imgHeight = (img.height * imgWidth) / img.width
            
            // Limit image height to fit on page (leave space for padding)
            const maxImgHeight = pageHeight - yPosition - 30
            let finalImgHeight = imgHeight > maxImgHeight ? maxImgHeight : imgHeight
            let finalImgWidth = (img.width * finalImgHeight) / img.height
            
            // Ensure width doesn't exceed available space
            if (finalImgWidth > availableWidth) {
              finalImgWidth = availableWidth
              finalImgHeight = (img.height * finalImgWidth) / img.width
            }
            
            // Check if image fits on current page
            if (yPosition + finalImgHeight + imagePadding > pageHeight - 20) {
              yPosition = addNewPage()
            }
            
            // Add image border/background
            pdf.setFillColor(255, 255, 255)
            pdf.setDrawColor(226, 232, 240) // Light border
            pdf.setLineWidth(0.5)
            // Draw border rectangle
            pdf.rect(
              margin + imagePadding, 
              yPosition, 
              finalImgWidth, 
              finalImgHeight, 
              'FD'
            )
            
            // Determine image format from data URL
            const imageFormat = imageDataUrl.split(';')[0].split('/')[1] || 'PNG'
            
            // Add image to PDF with padding
            pdf.addImage(
              imageDataUrl, 
              imageFormat.toUpperCase(), 
              margin + imagePadding + 1, 
              yPosition + 1, 
              finalImgWidth - 2, 
              finalImgHeight - 2
            )
            
            yPosition += finalImgHeight + imagePadding + 8
            
          } catch (error: any) {
            console.error('Error adding image to PDF:', error)
            console.error('Image URL was:', scene.image_url)
            console.error('Full image URL:', `${apiUrl}${scene.image_url}`)
            console.error('Error details:', error.message || error)
            
            // Show more detailed error in console for debugging
            toast.error(`Failed to load image: ${error.message || 'Unknown error'}`, {
              duration: 3000,
            })
            
            // Continue without image if there's an error
            pdf.setFontSize(10)
            pdf.setFont('helvetica', 'italic')
            pdf.setTextColor(148, 163, 184) // Gray
            pdf.text(`[${tStory('imageNotAvailable')}]`, margin, yPosition, { 
              maxWidth: contentWidth, 
              align: isRTL ? 'right' : 'left' 
            })
            yPosition += 8
          }
        }
        
        // Add spacing between scenes
        yPosition += 15
        
        // Add subtle divider line between scenes (except last)
        if (i < story.scenes.length - 1) {
          pdf.setDrawColor(226, 232, 240)
          pdf.setLineWidth(0.3)
          pdf.line(margin, yPosition - 5, pageWidth - margin, yPosition - 5)
        }
      }
      
      // Add footer on last page
      pdf.setFontSize(8)
      pdf.setFont('helvetica', 'italic')
      pdf.setTextColor(148, 163, 184)
      const footerText = `Generated on ${new Date().toLocaleDateString()}`
      pdf.text(footerText, pageWidth / 2, pageHeight - 10, { align: 'center' })
      
      // Save PDF
      pdf.save(`${story.title.replace(/[^a-z0-9]/gi, '_')}.pdf`)
      toast.success(tStory('exportSuccess'))
    } catch (error) {
      console.error('PDF export error:', error)
      toast.error(tStory('exportError'))
    } finally {
      setExporting(false)
    }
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

  if (!story) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Fixed PDF Export Button */}
          <button
            onClick={handleExportPDF}
            disabled={exporting || !story}
            className={`fixed bottom-8 z-50 px-6 py-3 bg-primary-600 text-white rounded-full shadow-2xl hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center gap-2 ${
              locale === 'ar' ? 'left-8' : 'right-8'
            }`}
            style={{
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            }}
          >
            {exporting ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{t('loading')}</span>
              </>
            ) : (
              <>
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>{tStory('exportPDF')}</span>
              </>
            )}
          </button>
          
          {/* Modern Centered Title */}
          <div className="mb-12 text-center">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-purple-600 to-indigo-600 mb-4 leading-tight">
              {story.title}
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-primary-600 to-indigo-600 mx-auto rounded-full"></div>
          </div>

          <div className="space-y-8">
            {story.scenes.map((scene) => (
              <div
                key={scene.id}
                className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-slate-100"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex-1">
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
                      {tStory('scene')} {scene.scene_number}: {scene.title}
                    </h2>
                    <p className="text-slate-700 mb-4 leading-relaxed text-lg">{scene.text}</p>
                  </div>
                  {scene.accepted && (
                    <span className="px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-semibold ml-4">
                      ✓ {t('accepted')}
                    </span>
                  )}
                </div>

                {scene.image_url ? (
                  <div className="mb-4">
                    <div className="relative w-full min-h-[600px] h-[600px] mb-6 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shadow-inner">
                      <img
                        src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${scene.image_url}`}
                        alt={scene.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleGenerateImage(scene, true)}
                        disabled={generatingImages.has(scene.id)}
                        className="px-5 py-2.5 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                      >
                        {generatingImages.has(scene.id)
                          ? t('loading')
                          : tStory('regenerateImage')}
                      </button>
                      {!scene.accepted && (
                        <>
                          <button
                            onClick={() => handleAccept(scene.id)}
                            className="px-5 py-2.5 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-all shadow-md hover:shadow-lg font-semibold"
                          >
                            {tStory('accept')}
                          </button>
                          <button
                            onClick={() => handleReject(scene.id)}
                            className="px-5 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all shadow-md hover:shadow-lg font-semibold"
                          >
                            {tStory('reject')}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mb-4">
                    <button
                      onClick={() => handleGenerateImage(scene)}
                      disabled={generatingImages.has(scene.id)}
                      className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                    >
                      {generatingImages.has(scene.id)
                        ? t('loading')
                        : tStory('generateImage')}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

