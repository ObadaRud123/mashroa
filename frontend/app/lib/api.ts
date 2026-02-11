/**
 * API client: axios instance with auth interceptor and 401 handling.
 * Base URL from NEXT_PUBLIC_API_URL. Token from localStorage.
 */
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach Bearer token from localStorage to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401: clear auth and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/auth/login'
    }
    return Promise.reject(error)
  }
)

export interface User {
  id: string
  email: string
  username: string
  full_name?: string
  is_active: boolean
  created_at: string
}

export interface CharacterProfile {
  name: string
  description: string
  appearance: {
    hair?: string
    clothes?: string
    colors?: string
    [key: string]: any
  }
  personality: string
}

export interface Scene {
  id: string
  story_id: string
  scene_number: number
  title: string
  text: string
  image_url?: string
  prompt: string
  accepted: boolean
  created_at: string
}

export interface Story {
  id: string
  user_id: string
  title: string
  idea: string
  setting: string
  style: string
  language: string
  characters: CharacterProfile[]
  scenes: Scene[]
  status: string
  first_image_url?: string
  scenes_count?: number
  created_at: string
  updated_at: string
}

export interface StoryCreate {
  title: string
  idea: string
  setting: string
  style: string
  language: string
  scenes_count?: number
  characters: CharacterProfile[]
}

// Auth API
export const authAPI = {
  register: async (data: { email: string; username: string; password: string; full_name?: string }) => {
    const response = await api.post('/auth/register', data)
    return response.data
  },
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },
  getMe: async (): Promise<User> => {
    const response = await api.get('/auth/me')
    return response.data
  },
}

// Story API
export const storyAPI = {
  generate: async (data: StoryCreate): Promise<Story> => {
    const response = await api.post('/api/story/generate', data)
    return response.data
  },
  getAll: async (): Promise<Story[]> => {
    const response = await api.get('/api/story')
    return response.data
  },
  getById: async (id: string): Promise<Story> => {
    const response = await api.get(`/api/story/${id}`)
    return response.data
  },
  update: async (id: string, data: Partial<Story>): Promise<Story> => {
    const response = await api.put(`/api/story/${id}`, data)
    return response.data
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/story/${id}`)
  },
}

// Scene API
export const sceneAPI = {
  generateImage: async (sceneId: string, regenerate: boolean = false, customPrompt?: string) => {
    const response = await api.post('/api/scene/generate', {
      scene_id: sceneId,
      regenerate,
      custom_prompt: customPrompt,
    })
    return response.data
  },
  accept: async (sceneId: string) => {
    const response = await api.post(`/api/scene/${sceneId}/accept`)
    return response.data
  },
  reject: async (sceneId: string) => {
    const response = await api.post(`/api/scene/${sceneId}/reject`)
    return response.data
  },
}

export default api

