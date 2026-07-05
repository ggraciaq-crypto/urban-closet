import { useState } from 'react'
import { initialAuthForm } from '../constants/forms'
import { loginUser, registerUser } from '../services/api'

const loadStoredSession = () => {
  const storedSession = localStorage.getItem('urbancloset-session')
  return storedSession ? JSON.parse(storedSession) : null
}

function useAuth({ onError, onLoginSuccess, onLogoutSuccess }) {
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState(initialAuthForm)
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [session, setSession] = useState(loadStoredSession)

  const currentUser = session?.user || null
  const accessToken = session?.token || null

  const handleAuthChange = (event) => {
    const { name, value } = event.target
    setAuthForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const saveSession = (newSession) => {
    localStorage.setItem('urbancloset-session', JSON.stringify(newSession))
    setSession(newSession)
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthSubmitting(true)
    onError('')

    const payload =
      authMode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm

    try {
      const authSession =
        authMode === 'login' ? await loginUser(payload) : await registerUser(payload)

      localStorage.removeItem('urbancloset-user')
      saveSession(authSession)
      setAuthForm(initialAuthForm)
      onLoginSuccess()
    } catch (err) {
      onError(err.message)
    } finally {
      setAuthSubmitting(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('floormall-user')
    localStorage.removeItem('floormall-session')
    setSession(null)
    onLogoutSuccess()
  }

  return {
    accessToken,
    authForm,
    authMode,
    authSubmitting,
    currentUser,
    handleAuthChange,
    handleAuthSubmit,
    handleLogout,
    saveSession,
    setAuthMode,
  }
}

export default useAuth