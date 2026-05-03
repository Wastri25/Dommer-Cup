import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  const refreshProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null)
      return
    }
    const { data, error } = await supabase
      .from('referees')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    if (error) {
      console.warn('Klarte ikke laste profil:', error.message)
      setProfile(null)
    } else {
      setProfile(data ?? null)
    }
  }, [])

  const refreshAdmin = useCallback(async (userId) => {
    if (!userId) {
      setIsAdmin(false)
      return
    }
    const { data, error } = await supabase.rpc('is_admin')
    if (error) {
      console.warn('is_admin sjekk feilet:', error.message)
      setIsAdmin(false)
    } else {
      setIsAdmin(Boolean(data))
    }
  }, [])

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      const s = data.session
      setSession(s)
      if (s?.user?.id) {
        await Promise.all([refreshProfile(s.user.id), refreshAdmin(s.user.id)])
      }
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, s) => {
      setSession(s)
      if (s?.user?.id) {
        setLoading(true)
        await Promise.all([refreshProfile(s.user.id), refreshAdmin(s.user.id)])
        setLoading(false)
      } else {
        setProfile(null)
        setIsAdmin(false)
      }
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [refreshProfile, refreshAdmin])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    isAdmin,
    loading,
    signOut,
    refreshProfile: () => refreshProfile(session?.user?.id),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth må brukes innenfor AuthProvider')
  return ctx
}
