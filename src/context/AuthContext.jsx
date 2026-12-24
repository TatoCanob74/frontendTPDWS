import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContextBase'
import { getToken, setToken as persistToken, SESSION_EXPIRED_EVENT } from '../api/client'
import { login as loginRequest, register as registerRequest } from '../api/auth'

function decodePayload(token) {
  if (!token) return null
  try {
    return JSON.parse(atob(token.split('.')[1]))
  } catch {
    return null
  }
}

function decodeUser(token) {
  const payload = decodePayload(token)
  if (!payload) return null
  if (payload.exp && Date.now() >= payload.exp * 1000) return null
  return { idUser: payload.idUser, emailUser: payload.emailUser, typeUser: payload.typeUser }
}

function getValidToken() {
  const token = getToken()
  if (token && !decodeUser(token)) {
    persistToken(null)
    return null
  }
  return token
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getValidToken)
  const [user, setUser] = useState(() => decodeUser(token))

  const applyToken = useCallback((newToken) => {
    persistToken(newToken)
    setTokenState(newToken)
    const sessionUser = decodeUser(newToken)
    setUser(sessionUser)
    return sessionUser
  }, [])

  const login = useCallback(
    async (emailUser, passwordUser, turnstileToken) => {
      const data = await loginRequest({ emailUser, passwordUser, turnstileToken })
      const user = applyToken(data.token)
      return { ...data, user }
    },
    [applyToken]
  )

  const register = useCallback(async (formData) => registerRequest(formData), [])

  const logout = useCallback(() => applyToken(null), [applyToken])

  // El token vence a la hora: cuando el backend responde 401, el interceptor avisa y se cierra la sesión.
  // Así PrivateRoute manda al login en vez de dejar al usuario en una pantalla donde todo falla.
  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, logout)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout)
  }, [logout])

  const value = useMemo(
    () => ({ token, user, login, register, logout, isAuthenticated: Boolean(token) }),
    [token, user, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
