import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    if (storedToken && storedUser) {
      try {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (username, password) => {
    const res = await api.post('/auth/login', { username, password })

    // Normalise response — bisa { data: { token } } atau { token } langsung
    const resData = res.data?.data ?? res.data
    const newToken = resData?.token

    if (!newToken) {
      throw new Error('Token tidak ditemukan dalam response login')
    }

    // Decode JWT payload — gunakan URL-safe base64 decode yang aman
    let payload = {}
    try {
      const base64 = newToken.split('.')[1]
      // Ubah URL-safe base64 → standard base64
      const padded = base64.replace(/-/g, '+').replace(/_/g, '/').padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        '='
      )
      payload = JSON.parse(atob(padded))
    } catch {
      // Jika decode gagal, ambil data user dari response langsung
      payload = resData?.user ?? resData ?? {}
    }

    const userData = {
      id: payload.id ?? payload.userId,
      nama: payload.nama ?? payload.name ?? payload.username,
      username: payload.username,
      role: payload.role,
      image: payload.image ?? null,
    }

    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(userData))
    setToken(newToken)
    setUser(userData)
    return userData
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  const isAdmin = user?.role === 'admin'
  const isStaff = user?.role === 'staff'
  const isMerchant = user?.role === 'merchant'

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAdmin, isStaff, isMerchant }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
