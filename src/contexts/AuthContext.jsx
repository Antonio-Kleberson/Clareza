// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const LS_USERS   = 'clareza_users'                // lista de usuários mock
const LS_USER    = 'clareza_user'                 // usuário logado (obj)
const LS_ESTS    = 'clareza_ests'                 // legado (não usar mais direto)
const LS_CURRENT = 'clareza_current_est'          // legado (não usar mais direto)

// chaves por-usuário
const estsKey = (userId) => `clareza_ests__${userId}`
const currentKey = (userId) => `clareza_current_est__${userId}`

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [booting, setBooting] = useState(true)
  const [user, setUser] = useState(null)
  const [establishments, setEstablishments] = useState([])
  const [currentEstablishment, setCurrentEstablishment] = useState(null)

  // Carrega usuário e, se existir, carrega os estabelecimentos daquele usuário
  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem(LS_USER) || 'null')
      setUser(u)

      if (u?.id) {
        const ests = JSON.parse(localStorage.getItem(estsKey(u.id)) || '[]')
        setEstablishments(Array.isArray(ests) ? ests : [])

        const currentId = localStorage.getItem(currentKey(u.id)) || null
        if (currentId) {
          const found = (ests || []).find(e => e.id === currentId) || null
          setCurrentEstablishment(found)
        } else if ((ests || []).length > 0) {
          setCurrentEstablishment(ests[0])
          localStorage.setItem(currentKey(u.id), ests[0].id)
        }
      } else {
        // sem usuário -> não carrega nada
        setEstablishments([])
        setCurrentEstablishment(null)
      }
    } finally {
      setBooting(false)
    }
  }, [])

  // —— helpers mock de users (somente dev — sem criptografia) ——
  const readUsers = () => JSON.parse(localStorage.getItem(LS_USERS) || '[]')
  const writeUsers = (list) => localStorage.setItem(LS_USERS, JSON.stringify(list))

  const signUp = async ({ name, email, password }) => {
    const users = readUsers()
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('E-mail já cadastrado')
    }

    const newUser = { id: crypto.randomUUID(), name, email, password }
    users.push(newUser)
    writeUsers(users)

    // loga o novo usuário
    localStorage.setItem(LS_USER, JSON.stringify(newUser))
    setUser(newUser)

    // zera estabelecimentos desse usuário (ainda não fez onboarding)
    localStorage.setItem(estsKey(newUser.id), JSON.stringify([]))
    localStorage.removeItem(currentKey(newUser.id))
    setEstablishments([])
    setCurrentEstablishment(null)
  }

  const signIn = async ({ email, password }) => {
    const users = readUsers()
    const u = users.find(
      (it) => it.email.toLowerCase() === email.toLowerCase() && it.password === password
    )
    if (!u) throw new Error('E-mail ou senha inválidos')

    localStorage.setItem(LS_USER, JSON.stringify(u))
    setUser(u)

    // carrega estabelecimentos do usuário logado
    const ests = JSON.parse(localStorage.getItem(estsKey(u.id)) || '[]')
    setEstablishments(Array.isArray(ests) ? ests : [])

    const currentId = localStorage.getItem(currentKey(u.id)) || null
    if (currentId) {
      const found = (ests || []).find(e => e.id === currentId) || null
      setCurrentEstablishment(found)
    } else if ((ests || []).length > 0) {
      setCurrentEstablishment(ests[0])
      localStorage.setItem(currentKey(u.id), ests[0].id)
    } else {
      setCurrentEstablishment(null)
    }
  }

  const signOut = async () => {
    // limpa tudo relacionado à sessão atual
    localStorage.removeItem(LS_USER)
    // chaves de current antigas (legado)
    localStorage.removeItem(LS_CURRENT)
    // limpa rascunho de cadastro de usuário (para não reaparecer ao criar outra conta)
    localStorage.removeItem('draft_auth_register')

    setUser(null)
    setEstablishments([])
    setCurrentEstablishment(null)
  }

  const persistEstablishments = (list) => {
    setEstablishments(list)
    if (user?.id) {
      localStorage.setItem(estsKey(user.id), JSON.stringify(list))
    }
  }

  const addEstablishment = (est) => {
    if (!user?.id) throw new Error('Usuário não autenticado')

    const withId = { ...est, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
    const next = [withId, ...(establishments || [])]
    persistEstablishments(next)

    setCurrentEstablishment(withId)
    localStorage.setItem(currentKey(user.id), withId.id)
    return withId
  }

  const setCurrentEstablishmentById = (id) => {
    if (!user?.id) return
    const found = (establishments || []).find(e => e.id === id) || null
    setCurrentEstablishment(found)
    if (found) localStorage.setItem(currentKey(user.id), found.id)
  }

  const hasOnboarded = !!user && (establishments?.length || 0) > 0

  const value = useMemo(() => ({
    booting,
    user,
    establishments,
    currentEstablishment,
    hasOnboarded,

    signUp,
    signIn,
    signOut,

    addEstablishment,
    setCurrentEstablishmentById,
  }), [booting, user, establishments, currentEstablishment, hasOnboarded])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
