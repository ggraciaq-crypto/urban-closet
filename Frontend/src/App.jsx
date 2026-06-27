import { useEffect, useState } from 'react'
import './App.css'
import AppNav from './components/AppNav'
import AccountScreen from './screens/AccountScreen'
import CatalogScreen from './screens/CatalogScreen'
import FavoritesScreen from './screens/FavoritesScreen'
import PrendaDetailScreen from './screens/PrendaDetailScreen'
import PublishScreen from './screens/PublishScreen'
import RequestsScreen from './screens/RequestsScreen'
import useAuth from './hooks/useAuth'
import usePrendas from './hooks/usePrendas'
import { initialInterestForm } from './constants/forms'
import { getInitialPath, isKnownPath, normalizePath } from './constants/routes'
import {
  addFavorito,
  createSolicitud,
  getFavoritos,
  getSolicitudesEnviadas,
  getSolicitudesRecibidas,
  removeFavorito,
  updateSolicitud,
} from './services/api'

function App() {
  const [error, setError] = useState('')
  const [interestForm, setInterestForm] = useState(initialInterestForm)
  const [interestSubmitting, setInterestSubmitting] = useState(false)
  const [sentRequests, setSentRequests] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])
  const [favorites, setFavorites] = useState([])
  const [currentPath, setCurrentPath] = useState(getInitialPath)

  const navigate = (path) => {
    const nextPath = normalizePath(path)

    if (!isKnownPath(nextPath)) {
      return
    }

    window.history.pushState({}, '', nextPath)
    setCurrentPath(nextPath)
  }

  const {
    accessToken,
    authForm,
    authMode,
    authSubmitting,
    currentUser,
    handleAuthChange,
    handleAuthSubmit,
    handleLogout,
    setAuthMode,
  } = useAuth({
    onError: setError,
    onLoginSuccess: () => navigate('/catalogo'),
    onLogoutSuccess: () => {
      setFavorites([])
      setSentRequests([])
      setReceivedRequests([])
      resetDetail()
      navigate('/cuenta')
    },
  })

  const {
    clearFilters,
    detailForm,
    detailMode,
    filterOptions,
    filteredPrendas,
    filters,
    form,
    handleChange,
    handleDelete,
    handleDetailChange,
    handleFilterChange,
    handleSelectPrenda,
    handleSubmit,
    handleUpdate,
    hasActiveFilters,
    loading,
    prepareDetailEdit,
    prendas,
    resetDetail,
    selectedPrenda,
    selectedPrendaId,
    setDetailMode,
    submitting,
    updating,
  } = usePrendas({
    accessToken,
    currentPath,
    currentUser,
    navigate,
    onError: setError,
  })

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
    if (!currentUser || !accessToken) {
      return
    }

    Promise.all([
      getFavoritos(accessToken),
      getSolicitudesEnviadas(accessToken),
      getSolicitudesRecibidas(accessToken),
    ])
      .then(([favoritesData, sentData, receivedData]) => {
        setFavorites(favoritesData)
        setSentRequests(sentData)
        setReceivedRequests(receivedData)
      })
      .catch((err) => setError(err.message))
  }, [currentUser, accessToken])

  const handleInterestChange = (event) => {
    const { name, value } = event.target
    setInterestForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const handleSelectPrendaWithInterest = (prenda) => {
    handleSelectPrenda(prenda)
    setInterestForm({
      ...initialInterestForm,
      tipo: prenda.acepta_intercambio ? 'intercambio' : 'compra',
    })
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
      const nuevaSolicitud = await createSolicitud(
        {
          prenda_id: selectedPrenda.id,
          tipo: interestForm.tipo,
          mensaje: interestForm.mensaje.trim() || null,
        },
        accessToken,
      )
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
      const solicitudActualizada = await updateSolicitud(
        solicitudId,
        estado,
        accessToken,
      )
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
      if (alreadyFavorite) {
        await removeFavorito(prenda.id, accessToken)
        setFavorites((currentFavorites) =>
          currentFavorites.filter((favorite) => favorite.prenda_id !== prenda.id),
        )
      } else {
        const nuevoFavorito = await addFavorito(prenda.id, accessToken)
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
          onSelectPrenda={handleSelectPrendaWithInterest}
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
          onPrepareEdit={prepareDetailEdit}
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
        filterOptions={filterOptions}
        hasActiveFilters={hasActiveFilters}
        selectedPrendaId={selectedPrendaId}
        currentUser={currentUser}
        isFavorite={isFavorite}
        onFilterChange={handleFilterChange}
        onClearFilters={clearFilters}
        onSelectPrenda={handleSelectPrendaWithInterest}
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
