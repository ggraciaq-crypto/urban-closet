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
import useFavoritos from './hooks/useFavoritos'
import usePrendas from './hooks/usePrendas'
import useSolicitudes from './hooks/useSolicitudes'
import { getInitialPath, isKnownPath, normalizePath } from './constants/routes'

function App() {
  const [error, setError] = useState('')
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

  const handleSelectPrendaWithInterest = (prenda) => {
    handleSelectPrenda(prenda)
    prepareInterestForPrenda(prenda)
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
          uploadingImage={uploadingImage}
          onChange={handleChange}
          onImageUpload={handleImageUpload}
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
