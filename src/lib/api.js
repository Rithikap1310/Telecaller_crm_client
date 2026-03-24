import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

/* ✅ ADD THIS PART */
api.interceptors.request.use((config) => {

  const token = localStorage.getItem('lf_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

/* existing interceptor */
api.interceptors.response.use(
  r => r,
  err => {

    if (err.response?.status === 401) {

      localStorage.removeItem('lf_token')

      window.location.href = '/login'

    }

    return Promise.reject(err)
  }
)

export default api