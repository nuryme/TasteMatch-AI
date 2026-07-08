import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/axios.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // firebase is dynamically imported to keep it out of the main bundle (Home stays lean)
  useEffect(() => {
    let unsub = () => {}
    ;(async () => {
      const [{ auth }, { onAuthStateChanged }] = await Promise.all([
        import('../lib/firebase.js'),
        import('firebase/auth'),
      ])
      unsub = onAuthStateChanged(auth, async (fbUser) => {
        try {
          if (fbUser) {
            const idToken = await fbUser.getIdToken()
            const referralCode = sessionStorage.getItem('referralCode') || undefined
            const { data } = await api.post('/auth/jwt', { idToken, referralCode })
            sessionStorage.removeItem('referralCode')
            setUser(data)
          } else {
            setUser(null)
          }
        } catch {
          setUser(null)
        } finally {
          setLoading(false)
        }
      })
    })()
    return () => unsub()
  }, [])

  const logout = async () => {
    const [{ auth }, { signOut }] = await Promise.all([
      import('../lib/firebase.js'),
      import('firebase/auth'),
    ])
    await api.post('/auth/logout').catch(() => {})
    await signOut(auth)
  }

  return <AuthContext.Provider value={{ user, setUser, loading, logout }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
