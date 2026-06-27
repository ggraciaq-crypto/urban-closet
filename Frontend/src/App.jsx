import { useEffect, useState } from 'react'
import './App.css'
import AppNav from './components/AppNav'
import AccountScreen from './screens/AccountScreen'
import CatalogScreen from './screens/CatalogScreen'
import FavoritesScreen from './screens/FavoritesScreen'
import PrendaDetailScreen from './screens/PrendaDetailScreen'
import PublishScreen from './screens/PublishScreen'
import RequestsScreen from './screens/RequestsScreen'

const API_URL = 'http://127.0.0.1:8000'
const appRoutes = ['/catalogo', '/publicar', '/favoritos', '/solicitudes', '/cuenta']

const initialForm = {
  titulo: '',
  descripcion: '',
  precio: '',
  talla: '',
  categoria: 'Camisetas',
  ubicacion: '',
  acepta_intercambio: false,
  estado: 'Disponible',
  imagen_url: '',
}

const initialAuthForm = {
  nombre: '',
  email: '',
  password: '',
}

const initialFilters = {
  query: '',
  categoria: '',
  talla: '',
  ubicacion: '',
  estado: '',
  precioMin: '',
  precioMax: '',
}

const initialInterestForm = {
  tipo: 'compra',
  mensaje: '',
}

const normalizeText = (value) => value.toString().trim().toLowerCase()

const toEditableForm = (prenda) => ({
  titulo: prenda.titulo,
  descripcion: prenda.descripcion,
  precio: String(prenda.precio),
  talla: prenda.talla,
  categoria: prenda.categoria,
  ubicacion: prenda.ubicacion,
  acepta_intercambio: prenda.acepta_intercambio,
  estado: prenda.estado,
  imagen_url: prenda.imagen_url || '',
})

const normalizePath = (path) => {
  if (!path || path === '/') {
    return '/catalogo'
  }

  return path
}

const isKnownPath = (path) =>
  appRoutes.includes(path) || path.startsWith('/prenda/')

const getInitialPath = () => {
  const path = normalizePath(window.location.pathname)
  return isKnownPath(path) ? path : '/catalogo'
}

function App() {
  const [prendas, setPrendas] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState(initialForm)
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState(initialAuthForm)
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [session, setSession] = useState(() => {
    const storedSession = localStorage.getItem('floormall-session')
    return storedSession ? JSON.parse(storedSession) : null
  })
  const [filters, setFilters] = useState(initialFilters)
  const [detailMode, setDetailMode] = useState('view')
  const [detailForm, setDetailForm] = useState(initialForm)
  const [interestForm, setInterestForm] = useState(initialInterestForm)
  const [interestSubmitting, setInterestSubmitting] = useState(false)
  const [sentRequests, setSentRequests] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])
  const [favorites, setFavorites] = useState([])
  const [currentPath, setCurrentPath] = useState(getInitialPath)

  const currentUser = session?.user || null
  const accessToken = session?.token || null
  const authHeaders = accessToken
    ? {
        Authorization: `Bearer ${accessToken}`,
      }
    : {}

  const categorias = [...new Set(prendas.map((prenda) => prenda.categoria))].sort()
  const tallas = [...new Set(prendas.map((prenda) => prenda.talla))].sort()
  const ubicaciones = [...new Set(prendas.map((prenda) => prenda.ubicacion))].sort()
  const estados = [...new Set(prendas.map((prenda) => prenda.estado))].sort()

  const selectedPrendaId = currentPath.startsWith('/prenda/')
    ? Number(currentPath.replace('/prenda/', ''))
    : null
  const selectedPrenda =
    selectedPrendaId && Number.isFinite(selectedPrendaId)
      ? prendas.find((prenda) => prenda.id === selectedPrendaId) || null
      : null

  const filteredPrendas = prendas.filter((prenda) => {
    const query = normalizeText(filters.query)
    const precioMin = filters.precioMin ? Number(filters.precioMin) : null
    const precioMax = filters.precioMax ? Number(filters.precioMax) : null
    const searchableText = normalizeText(
      [
        prenda.titulo,
        prenda.descripcion,
        prenda.categoria,
        prenda.talla,
        prenda.ubicacion,
        prenda.estado,
        prenda.usuario_nombre,
      ].join(' '),
    )

    if (query && !searchableText.includes(query)) {
      return false
    }

    if (filters.categoria && prenda.categoria !== filters.categoria) {
      return false
    }

    if (filters.talla && prenda.talla !== filters.talla) {
      return false
    }

    if (filters.ubicacion && prenda.ubicacion !== filters.ubicacion) {
      return false
    }

    if (filters.estado && prenda.estado !== filters.estado) {
      return false
    }

    if (precioMin !== null && prenda.precio < precioMin) {
      return false
    }

    if (precioMax !== null && prenda.precio > precioMax) {
      return false
    }

    return true
  })

  const hasActiveFilters = Object.values(filters).some(Boolean)

  const navigate = (path) => {
    const nextPath = normalizePath(path)

    if (!isKnownPath(nextPath)) {
      return
    }

    window.history.pushState({}, '', nextPath)
    setCurrentPath(nextPath)
  }

  useEffect(() => {
    const handlePopState = () => {
      const nextPath = normalizePath(window.location.pathname)
      setCurrentPath(isKnownPath(nextPath) ? nextPath : '/catalogo')
    }

    if (window.location.pathname === '/') {
      window.history.replaceState({}, '', '/catalogo')
    } else if (!isKnownPath(window.location.pathname)) {
      window.history.replaceState({}, '', '/catalogo')
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    let activo = true

    fetch(`${API_URL}/prendas`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('No se pudo cargar el catalogo')
        }

        return response.json()
      })
      .then((data) => {
        if (activo) {
          setPrendas(data)
        }
      })
      .catch((err) => {
        if (activo) {
          setError(err.message)
        }
      })
      .finally(() => {
        if (activo) {
          setLoading(false)
        }
      })

    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    if (!currentUser || !accessToken) {
      return
    }

    const headers = {
      Authorization: `Bearer ${accessToken}`,
    }

    Promise.all([
      fetch(`${API_URL}/favoritos`, { headers }),
      fetch(`${API_URL}/solicitudes/enviadas`, { headers }),
      fetch(`${API_URL}/solicitudes/recibidas`, { headers }),
    ])
      .then(([favoritesResponse, sentResponse, receivedResponse]) => {
        if (!favoritesResponse.ok || !sentResponse.ok || !receivedResponse.ok) {
          throw new Error('No pudimos cargar tus solicitudes')
        }

        return Promise.all([
          favoritesResponse.json(),
          sentResponse.json(),
          receivedResponse.json(),
        ])
      })
      .then(([favoritesData, sentData, receivedData]) => {
        setFavorites(favoritesData)
        setSentRequests(sentData)
        setReceivedRequests(receivedData)
      })
      .catch((err) => setError(err.message))
  }, [currentUser, accessToken])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleFilterChange = (event) => {
    const { name, value } = event.target
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }))
  }

  const clearFilters = () => {
    setFilters(initialFilters)
  }

  const handleAuthChange = (event) => {
    const { name, value } = event.target
    setAuthForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthSubmitting(true)
    setError('')

    const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register'
    const payload =
      authMode === 'login'
        ? {
            email: authForm.email,
            password: authForm.password,
          }
        : authForm

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(
          authMode === 'login'
            ? 'No pudimos iniciar sesion'
            : 'No pudimos crear la cuenta',
        )
      }

      const authSession = await response.json()
      localStorage.removeItem('floormall-user')
      localStorage.setItem('floormall-session', JSON.stringify(authSession))
      setSession(authSession)
      setAuthForm(initialAuthForm)
      navigate('/catalogo')
    } catch (err) {
      setError(err.message)
    } finally {
      setAuthSubmitting(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('floormall-user')
    localStorage.removeItem('floormall-session')
    setSession(null)
    setFavorites([])
    setSentRequests([])
    setReceivedRequests([])
    setDetailMode('view')
    navigate('/cuenta')
  }

  const handleDetailChange = (event) => {
    const { name, value, type, checked } = event.target
    setDetailForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleInterestChange = (event) => {
    const { name, value } = event.target
    setInterestForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const handleSelectPrenda = (prenda) => {
    setDetailForm(toEditableForm(prenda))
    setDetailMode('view')
    setInterestForm({
      ...initialInterestForm,
      tipo: prenda.acepta_intercambio ? 'intercambio' : 'compra',
    })
    navigate(`/prenda/${prenda.id}`)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!currentUser) {
      setError('Debes iniciar sesion para publicar una prenda')
      navigate('/cuenta')
      return
    }

    setSubmitting(true)
    setError('')

    const payload = {
      ...form,
      precio: Number(form.precio),
      imagen_url: form.imagen_url.trim() || null,
    }

    try {
      const response = await fetch(`${API_URL}/prendas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error('Revisa los datos de la prenda')
      }

      const nuevaPrenda = await response.json()
      setPrendas((currentPrendas) => [nuevaPrenda, ...currentPrendas])
      setDetailForm(toEditableForm(nuevaPrenda))
      setDetailMode('view')
      setForm(initialForm)
      navigate(`/prenda/${nuevaPrenda.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (prendaId) => {
    if (!currentUser) {
      setError('Debes iniciar sesion para retirar una prenda')
      navigate('/cuenta')
      return
    }

    const confirmarRetiro = window.confirm(
      'Esta publicacion se retirara del catalogo. Deseas continuar?',
    )

    if (!confirmarRetiro) {
      return
    }

    setError('')

    try {
      const response = await fetch(`${API_URL}/prendas/${prendaId}`, {
        method: 'DELETE',
        headers: authHeaders,
      })

      if (!response.ok) {
        throw new Error('No se pudo eliminar la prenda')
      }

      setPrendas((currentPrendas) =>
        currentPrendas.filter((prenda) => prenda.id !== prendaId),
      )

      if (selectedPrendaId === prendaId) {
        setDetailMode('view')
        setDetailForm(initialForm)
        navigate('/catalogo')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const handleUpdate = async (event) => {
    event.preventDefault()

    if (!selectedPrenda) {
      return
    }

    if (!currentUser) {
      setError('Debes iniciar sesion para editar una prenda')
      navigate('/cuenta')
      return
    }

    setUpdating(true)
    setError('')

    const payload = {
      ...detailForm,
      precio: Number(detailForm.precio),
      imagen_url: detailForm.imagen_url.trim() || null,
    }

    try {
      const response = await fetch(`${API_URL}/prendas/${selectedPrenda.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error('No se pudo actualizar la prenda')
      }

      const prendaActualizada = await response.json()
      setPrendas((currentPrendas) =>
        currentPrendas.map((prenda) =>
          prenda.id === prendaActualizada.id ? prendaActualizada : prenda,
        ),
      )
      setDetailForm(toEditableForm(prendaActualizada))
      setDetailMode('view')
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdating(false)
    }
  }

  const handleSendInterest = async (event) => {
    event.preventDefault()

    if (!currentUser) {
      setError('Debes iniciar sesion para enviar una solicitud')
      navigate('/cuenta')
      return
    }

    if (!selectedPrenda || currentUser.id === selectedPrenda.usuario_id) {
      return
    }

    setInterestSubmitting(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/solicitudes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          prenda_id: selectedPrenda.id,
          tipo: interestForm.tipo,
          mensaje: interestForm.mensaje.trim() || null,
        }),
      })

      if (!response.ok) {
        throw new Error('No pudimos enviar la solicitud')
      }

      const nuevaSolicitud = await response.json()
      setSentRequests((currentRequests) => [nuevaSolicitud, ...currentRequests])
      setInterestForm({
        ...initialInterestForm,
        tipo: selectedPrenda.acepta_intercambio ? 'intercambio' : 'compra',
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setInterestSubmitting(false)
    }
  }

  const handleRequestStatus = async (solicitudId, estado) => {
    if (!currentUser) {
      navigate('/cuenta')
      return
    }

    setError('')

    try {
      const response = await fetch(`${API_URL}/solicitudes/${solicitudId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ estado }),
      })

      if (!response.ok) {
        throw new Error('No pudimos actualizar la solicitud')
      }

      const solicitudActualizada = await response.json()
      setReceivedRequests((currentRequests) =>
        currentRequests.map((request) =>
          request.id === solicitudActualizada.id ? solicitudActualizada : request,
        ),
      )
    } catch (err) {
      setError(err.message)
    }
  }

  const isFavorite = (prendaId) =>
    favorites.some((favorite) => favorite.prenda_id === prendaId)

  const handleToggleFavorite = async (prenda) => {
    if (!currentUser) {
      setError('Debes iniciar sesion para guardar favoritos')
      navigate('/cuenta')
      return
    }

    if (currentUser.id === prenda.usuario_id) {
      return
    }

    setError('')
    const alreadyFavorite = isFavorite(prenda.id)

    try {
      const response = await fetch(`${API_URL}/favoritos/${prenda.id}`, {
        method: alreadyFavorite ? 'DELETE' : 'POST',
        headers: authHeaders,
      })

      if (!response.ok && response.status !== 204) {
        throw new Error('No pudimos actualizar favoritos')
      }

      if (alreadyFavorite) {
        setFavorites((currentFavorites) =>
          currentFavorites.filter((favorite) => favorite.prenda_id !== prenda.id),
        )
      } else {
        const nuevoFavorito = await response.json()
        setFavorites((currentFavorites) => [nuevoFavorito, ...currentFavorites])
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const renderPrivateScreen = (screen) => {
    if (currentUser) {
      return screen
    }

    return (
      <section className="screen-message">
        <div className="section-heading">
          <p className="eyebrow">Cuenta requerida</p>
          <h2>Inicia sesion para continuar</h2>
        </div>
        <p className="muted-text">Esta seccion guarda informacion propia de tu cuenta.</p>
        <button className="primary-button" type="button" onClick={() => navigate('/cuenta')}>
          Ir a cuenta
        </button>
      </section>
    )
  }

  const renderScreen = () => {
    if (currentPath === '/publicar') {
      return (
        <PublishScreen
          currentUser={currentUser}
          form={form}
          submitting={submitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onNavigate={navigate}
        />
      )
    }

    if (currentPath === '/favoritos') {
      return renderPrivateScreen(
        <FavoritesScreen
          favorites={favorites}
          onNavigate={navigate}
          onSelectPrenda={handleSelectPrenda}
          onToggleFavorite={handleToggleFavorite}
        />,
      )
    }

    if (currentPath === '/solicitudes') {
      return renderPrivateScreen(
        <RequestsScreen
          sentRequests={sentRequests}
          receivedRequests={receivedRequests}
          onRequestStatus={handleRequestStatus}
        />,
      )
    }

    if (currentPath === '/cuenta') {
      return (
        <AccountScreen
          authMode={authMode}
          authForm={authForm}
          authSubmitting={authSubmitting}
          currentUser={currentUser}
          onAuthModeChange={setAuthMode}
          onAuthChange={handleAuthChange}
          onAuthSubmit={handleAuthSubmit}
          onLogout={handleLogout}
        />
      )
    }

    if (currentPath.startsWith('/prenda/')) {
      return (
        <PrendaDetailScreen
          selectedPrenda={selectedPrenda}
          currentUser={currentUser}
          detailMode={detailMode}
          detailForm={detailForm}
          updating={updating}
          interestForm={interestForm}
          interestSubmitting={interestSubmitting}
          isFavorite={isFavorite}
          onNavigate={navigate}
          onDetailChange={handleDetailChange}
          onDetailModeChange={setDetailMode}
          onPrepareEdit={() => setDetailForm(toEditableForm(selectedPrenda))}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onInterestChange={handleInterestChange}
          onSendInterest={handleSendInterest}
          onToggleFavorite={handleToggleFavorite}
        />
      )
    }

    return (
      <CatalogScreen
        prendas={prendas}
        filteredPrendas={filteredPrendas}
        loading={loading}
        filters={filters}
        filterOptions={{ categorias, tallas, ubicaciones, estados }}
        hasActiveFilters={hasActiveFilters}
        selectedPrendaId={selectedPrendaId}
        currentUser={currentUser}
        isFavorite={isFavorite}
        onFilterChange={handleFilterChange}
        onClearFilters={clearFilters}
        onSelectPrenda={handleSelectPrenda}
        onDelete={handleDelete}
        onToggleFavorite={handleToggleFavorite}
      />
    )
  }

  return (
    <div className="app-container">
      <AppNav currentPath={currentPath} currentUser={currentUser} onNavigate={navigate} />

      <main className="main-content">
        {error && <div className="alert">{error}</div>}
        {renderScreen()}
      </main>
    </div>
  )
}

export default App
