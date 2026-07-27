import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

export const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // ── On app start, restore user from localStorage ──
  useEffect(function () {
    async function restoreSession() {
      const token = localStorage.getItem('ek_token')
      const savedUser = localStorage.getItem('ek_user')

      if (!token || !savedUser) {
        setIsLoading(false)
        return
      }

      // First set user from localStorage immediately
      // so the UI doesn't flash to login
      try {
        setUser(JSON.parse(savedUser))
      } catch (e) {
        // ignore parse error
      }

      // Then verify token is still valid with backend
      try {
        const res = await authAPI.getMe()
        setUser(res.data.data)
        localStorage.setItem('ek_user', JSON.stringify(res.data.data))
      } catch (err) {
        // Token is invalid or expired — clear everything
        localStorage.removeItem('ek_token')
        localStorage.removeItem('ek_user')
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    restoreSession()
  }, [])

  async function login(email, password) {
    const res = await authAPI.login({ email, password })
    const { token, data } = res.data
    localStorage.setItem('ek_token', token)
    localStorage.setItem('ek_user', JSON.stringify(data))
    setUser(data)
    return data
  }

  function logout() {
    localStorage.removeItem('ek_token')
    localStorage.removeItem('ek_user')
    setUser(null)
  }

  function can(resource, action) {
    if (!user) return false
    if (user.role === 'superadmin') return true

    const permissions = {
      admin: {
        orders: ['read', 'update_status', 'delete'],
        shop: ['read', 'create', 'update', 'delete'],
        portfolio: ['read', 'create', 'update', 'delete'],
        crm: ['read', 'reply', 'update'],
        tracker: ['read', 'create', 'update'],
        estimator: ['read', 'create', 'update', 'delete'],
        promos: ['read', 'create', 'update', 'delete'],
        subscriptions: ['read', 'create', 'update'],
        testimonials: ['read', 'approve', 'delete'],
        invoices: ['read', 'generate', 'delete'],
        media: ['read', 'upload', 'delete'],
        content: ['read', 'create', 'update', 'delete'],
        users: ['read', 'create', 'deactivate'],
        audit_log: ['read'],
        settings: ['read', 'update'],
      },
      staff: {
        orders: ['read', 'update_status'],
        shop: ['read'],
        portfolio: ['read'],
        crm: ['read', 'reply', 'update'],
        tracker: ['read', 'update'],
        estimator: ['read'],
        promos: ['read'],
        subscriptions: ['read'],
        testimonials: ['read'],
        invoices: ['read'],
        media: ['read', 'upload'],
        content: ['read'],
        users: ['read'],
        audit_log: ['read'],
        settings: ['read'],
      },
    }

    const rolePerms = permissions[user.role]
    if (!rolePerms) return false
    const resourcePerms = rolePerms[resource]
    if (!resourcePerms) return false
    return resourcePerms.includes(action)
  }

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    isSuperAdmin: user?.role === 'superadmin',
    isAdmin: user?.role === 'admin' || user?.role === 'superadmin',
    isStaff: !!user,
    login,
    logout,
    can,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}