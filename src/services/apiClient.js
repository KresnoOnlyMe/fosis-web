import axios from 'axios'

// Base URL points dynamically to /api in production domain or localhost in dev
const API_BASE_URL =
  typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
    ? '/api'
    : (import.meta.env.VITE_API_URL || 'http://localhost:8000/api')

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 10000
})

// Interceptor to inject Cryptographic Bearer Token on all requests
apiClient.interceptors.request.use((config) => {
  let token = localStorage.getItem('fosis_auth_token')
  if (!token) {
    try {
      const sessRaw = localStorage.getItem('fosis_web_ops_session') || sessionStorage.getItem('fosis_web_ops_session')
      if (sessRaw) {
        const sess = JSON.parse(sessRaw)
        token = sess.token
      }
    } catch (e) {}
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
    config.headers['X-Authorization'] = `Bearer ${token}`
    config.headers['X-Auth-Token'] = token
  }
  return config
}, (error) => {
  return Promise.reject(error)
})

export default apiClient

