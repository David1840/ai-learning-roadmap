import { createContext, useContext, useState, useCallback } from 'react'

// Auth is intentionally lightweight: there is no auth webhook yet, so we just
// persist the entered "Username" (which actually holds the user's email) in
// localStorage as the user's identity. Anything using the API sends this value.

const STORAGE_KEY = 'roadmap.identity'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [identity, setIdentity] = useState(
    () => localStorage.getItem(STORAGE_KEY) || null
  )

  const login = useCallback((value) => {
    const trimmed = (value || '').trim()
    localStorage.setItem(STORAGE_KEY, trimmed)
    setIdentity(trimmed)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    // Also clear any stored roadmap so a new user doesn't inherit it.
    localStorage.removeItem('roadmap.data')
    setIdentity(null)
  }, [])

  return (
    <AuthContext.Provider value={{ identity, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
