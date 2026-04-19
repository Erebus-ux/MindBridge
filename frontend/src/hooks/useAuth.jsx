import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('mb_token'))
  const [loading, setLoading] = useState(false)

  // attach token to every axios request and handle 401s
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const stored = localStorage.getItem('mb_user')
      if (stored) setUser(JSON.parse(stored))
    } else {
      delete axios.defaults.headers.common['Authorization']
    }

    // Interceptor to handle unauthorized access
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          logout()
          window.location.href = '/auth'
        }
        return Promise.reject(error)
      }
    )

    return () => axios.interceptors.response.eject(interceptor)
  }, [token])

  const login = async (email, password) => {
    setLoading(true)
    try {
      const { data } = await axios.post('/api/auth/login', { email, password })
      setToken(data.token)
      setUser(data.user)
      localStorage.setItem('mb_token', data.token)
      localStorage.setItem('mb_user',  JSON.stringify(data.user))
      return { success: true }
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Login failed' }
    } finally {
      setLoading(false)
    }
  }

  const register = async (username, email, password) => {
    setLoading(true)
    try {
      const { data } = await axios.post('/api/auth/register', { username, email, password })
      setToken(data.token)
      setUser(data.user)
      localStorage.setItem('mb_token', data.token)
      localStorage.setItem('mb_user',  JSON.stringify(data.user))
      return { success: true }
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Registration failed' }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('mb_token')
    localStorage.removeItem('mb_user')
    delete axios.defaults.headers.common['Authorization']
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
