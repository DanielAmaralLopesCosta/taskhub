import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import { connectSocket, disconnectSocket } from '../api/socket'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('th_token')
    if (!token) { setLoading(false); return }
    api.get('/auth/me')
      .then(res => { setUser(res.data.user); connectSocket() })
      .catch(() => localStorage.removeItem('th_token'))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('th_token', res.data.token)
    setUser(res.data.user); connectSocket()
  }, [])

  const register = useCallback(async (data) => {
    const res = await api.post('/auth/register', data)
    localStorage.setItem('th_token', res.data.token)
    setUser(res.data.user); connectSocket()
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('th_token')
    setUser(null); disconnectSocket()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
