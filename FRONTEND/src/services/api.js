import axios from 'axios'

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, '')
const apiBaseUrl = configuredBaseUrl || '/api'

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000,
  withCredentials: true,
  withXSRFToken: true,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

const csrfBaseUrl = configuredBaseUrl?.replace(/\/api\/?$/, '') || ''
const csrfClient = axios.create({
  baseURL: csrfBaseUrl,
  withCredentials: true,
  withXSRFToken: true,
  headers: { Accept: 'application/json' },
})

export const getCsrfCookie = () => csrfClient.get('/sanctum/csrf-cookie')

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 419 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        await getCsrfCookie()
        return await api(originalRequest)
      } catch {
        // Keep the original 419 response below when refreshing CSRF fails.
      }
    }

    return Promise.reject(error)
  },
)

export default api
