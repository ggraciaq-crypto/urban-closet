import { useEffect, useState } from 'react'
import './App.css'
import AppNav from './components/AppNav'
import AccountScreen from './screens/AccountScreen'
import CatalogScreen from './screens/CatalogScreen'
import FavoritesScreen from './screens/FavoritesScreen'
import PrendaDetailScreen from './screens/PrendaDetailScreen'
import PublishScreen from './screens/PublishScreen'
import RequestsScreen from './screens/RequestsScreen'
import ConfigScreen from './screens/ConfigScreen'
import useAuth from './hooks/useAuth'
import useFavoritos from './hooks/useFavoritos'
import usePrendas from './hooks/usePrendas'
import useSolicitudes from './hooks/useSolicitudes'
import { getInitialPath, isKnownPath, normalizePath } from './constants/routes'
import MyPublicationsScreen from './screens/MyPublicationsScreen'
import MessagesScreen from './screens/MessagesScreen'
import { getMensajesNoLeidos } from './services/api'




function App() {
  const [error, setError] = useState('')
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0)
  const [currentPath, setCurrentPath] = useState(() =>
    window.location.pathname === '/' ? '/cuenta' : getInitialPath()
  )

  const navigate = (path) => {
    const nextPath = normalizePath(path)
    if (!isKnownPath(nextPath)) return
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
    saveSession,
    setAuthMode,
  } = useAuth({
    onError: setError,
    onLoginSuccess: () => navigate('/catalogo'),
    onLogoutSuccess: () => {
      resetFavorites()
      resetSolicitudes()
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
    handleDetailImageUpload,
    handleFilterChange,
    handleImageUpload,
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
    uploadingDetailImage,
    uploadingImage,
    updating,
  } = usePrendas({
    accessToken,
    currentPath,
    currentUser,
    navigate,
    onError: setError,
  })

  const {
    favorites,
    handleToggleFavorite,
    isFavorite,
    resetFavorites,
  } = useFavoritos({
    accessToken,
    currentUser,
    navigate,
    onError: setError,
  })

  const {
    handleInterestChange,
    handleRequestStatus,
    handleSendInterest,
    interestForm,
    interestSubmitting,
    prepareInterestForPrenda,
    receivedRequests,
    resetSolicitudes,
    sentRequests,
  } = useSolicitudes({
    accessToken,
    currentUser,
    navigate,
    onError: setError,
    selectedPrenda,
  })
  useEffect(() => {
  if (!currentUser || !accessToken) {
    setUnreadMessagesCount(0)
    return
  }

  const cargarNoLeidos = () => {
    getMensajesNoLeidos(accessToken)
      .then((data) => setUnreadMessagesCount(data.total))
      .catch(() => setUnreadMessagesCount(0))
  }

  cargarNoLeidos()

  const intervalId = setInterval(cargarNoLeidos, 5000)

  return () => clearInterval(intervalId)
}, [currentUser, accessToken, currentPath])
  useEffect(() => {
    const handlePopState = () => {
      const nextPath = normalizePath(window.location.pathname)
      setCurrentPath(isKnownPath(nextPath) ? nextPath : '/cuenta')
    }

    if (window.location.pathname === '/') {
      window.history.replaceState({}, '', '/cuenta')
    } else if (!isKnownPath(window.location.pathname)) {
      window.history.replaceState({}, '', '/cuenta')
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const handleSelectPrendaWithInterest = (prenda) => {
    handleSelectPrenda(prenda)
    prepareInterestForPrenda(prenda)
  }

  const handleEditPrenda = (prenda) => {
  handleSelectPrenda(prenda)
  setDetailMode('edit')
}

  const renderPrivateScreen = (screen) => {
    if (currentUser) return screen

    return (
      <section className="screen-message">
        <div className="section-heading">
          <p className="eyebrow">Cuenta requerida</p>
          <h2>Inicia sesión para continuar</h2>
        </div>
        <p className="muted-text">Esta sección guarda información propia de tu cuenta.</p>
        <button className="primary-button" type="button" onClick={() => navigate('/cuenta')}>
          Ir a cuenta
        </button>
      </section>
    )
  }

  const pendingRequestsCount = receivedRequests.filter(
    (request) => request.estado === 'Pendiente'
  ).length

  const misPrendas = currentUser
    ? prendas.filter((prenda) => prenda.usuario_id === currentUser.id)
    : []

  const misPrendasFiltradas = currentUser
    ? filteredPrendas.filter((prenda) => prenda.usuario_id === currentUser.id)
    : []

  const renderCatalog = ({ onlyMine = false } = {}) => (
    <CatalogScreen
      prendas={onlyMine ? misPrendas : prendas}
      filteredPrendas={onlyMine ? misPrendasFiltradas : filteredPrendas}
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
      pendingRequestsCount={pendingRequestsCount}
      onNavigate={navigate}
    />
  )

  const renderScreen = () => {
    if (currentPath === '/publicar') {
      return (
        <PublishScreen
          currentUser={currentUser}
          form={form}
          submitting={submitting}
          uploadingImage={uploadingImage}
          onChange={handleChange}
          onImageUpload={handleImageUpload}
          onSubmit={handleSubmit}
          onNavigate={navigate}
        />
      )
    }

    if (currentPath === '/mis-publicaciones') {
  return renderPrivateScreen(
    <MyPublicationsScreen
      prendas={misPrendas}
      loading={loading}
      currentUser={currentUser}
      onNavigate={navigate}
      onEditPrenda={handleEditPrenda}
      onDelete={handleDelete}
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
        />
      )
    }

    if (currentPath === '/solicitudes') {
      return renderPrivateScreen(
        <RequestsScreen
          sentRequests={sentRequests}
          receivedRequests={receivedRequests}
          onRequestStatus={handleRequestStatus}
          accessToken={accessToken}
          currentUser={currentUser}
          onNavigate={navigate}
        />
      )
    }

    if (currentPath === '/mensajes') {
  return renderPrivateScreen(
    <MessagesScreen
      sentRequests={sentRequests}
      receivedRequests={receivedRequests}
      accessToken={accessToken}
      currentUser={currentUser}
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
          onNavigate={navigate}
        />
      )
    }

    if (currentPath === '/configuracion') {
      return renderPrivateScreen(
        <ConfigScreen
          currentUser={currentUser}
          accessToken={accessToken}
          onNavigate={navigate}
          onLogout={handleLogout}
          onSessionUpdate={saveSession}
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
          uploadingDetailImage={uploadingDetailImage}
          isFavorite={isFavorite}
          onNavigate={navigate}
          onDetailChange={handleDetailChange}
          onDetailImageUpload={handleDetailImageUpload}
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

    return renderCatalog()
  }

  const isLoginView = currentPath === '/cuenta' && !currentUser

  return (
    <div className={isLoginView ? 'app-container' : 'dashboard-layout'}>
      {!isLoginView && (
        <AppNav
  currentPath={currentPath}
  currentUser={currentUser}
  onNavigate={navigate}
  unreadMessagesCount={unreadMessagesCount}
/>
      )}

      <main className={isLoginView ? 'login-main-content' : 'dashboard-content'}>
        {error && <div className="alert">{error}</div>}
        {renderScreen()}
      </main>
    </div>
  )
}

export default App