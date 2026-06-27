import { useEffect, useState } from 'react'
import './App.css'
import PrendaCard from './components/PrendaCard'
import PrendaImage from './components/PrendaImage'

const API_URL = 'http://127.0.0.1:8000'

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
  const [selectedPrenda, setSelectedPrenda] = useState(null)
  const [detailMode, setDetailMode] = useState('view')
  const [detailForm, setDetailForm] = useState(initialForm)
  const [interestForm, setInterestForm] = useState(initialInterestForm)
  const [interestSubmitting, setInterestSubmitting] = useState(false)
  const [sentRequests, setSentRequests] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])
  const [favorites, setFavorites] = useState([])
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
    if (!currentUser) {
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
    setSelectedPrenda(prenda)
    setDetailForm(toEditableForm(prenda))
    setDetailMode('view')
    setInterestForm({
      ...initialInterestForm,
      tipo: prenda.acepta_intercambio ? 'intercambio' : 'compra',
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!currentUser) {
      setError('Debes iniciar sesion para publicar una prenda')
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
      setSelectedPrenda(nuevaPrenda)
      setDetailForm(toEditableForm(nuevaPrenda))
      setDetailMode('view')
      setForm(initialForm)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (prendaId) => {
    if (!currentUser) {
      setError('Debes iniciar sesion para retirar una prenda')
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

      if (selectedPrenda?.id === prendaId) {
        setSelectedPrenda(null)
        setDetailMode('view')
        setDetailForm(initialForm)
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
      setSelectedPrenda(prendaActualizada)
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

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Floormall</h1>
      </header>

      <main className="main-content">
        <section className="auth-panel" aria-labelledby="auth-title">
          <div className="section-heading">
            <p className="eyebrow">Cuenta</p>
            <h2 id="auth-title">
              {currentUser ? `Sesion de ${currentUser.nombre}` : 'Acceso de usuario'}
            </h2>
          </div>

          {currentUser ? (
            <div className="user-session">
              <div>
                <strong>{currentUser.nombre}</strong>
                <span>{currentUser.email}</span>
              </div>
              <button className="secondary-button" type="button" onClick={handleLogout}>
                Cerrar sesion
              </button>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleAuthSubmit}>
              <div className="auth-tabs" role="group" aria-label="Modo de acceso">
                <button
                  className={authMode === 'login' ? 'tab-active' : ''}
                  type="button"
                  onClick={() => setAuthMode('login')}
                >
                  Iniciar sesion
                </button>
                <button
                  className={authMode === 'register' ? 'tab-active' : ''}
                  type="button"
                  onClick={() => setAuthMode('register')}
                >
                  Crear cuenta
                </button>
              </div>

              {authMode === 'register' && (
                <label>
                  Nombre
                  <input
                    name="nombre"
                    value={authForm.nombre}
                    onChange={handleAuthChange}
                    placeholder="Tu nombre"
                    required
                  />
                </label>
              )}

              <label>
                Email
                <input
                  name="email"
                  type="email"
                  value={authForm.email}
                  onChange={handleAuthChange}
                  placeholder="correo@ejemplo.com"
                  required
                />
              </label>

              <label>
                Contrasena
                <input
                  name="password"
                  type="password"
                  value={authForm.password}
                  onChange={handleAuthChange}
                  placeholder="Minimo 6 caracteres"
                  required
                />
              </label>

              <button
                className="primary-button"
                type="submit"
                disabled={authSubmitting}
              >
                {authSubmitting
                  ? 'Procesando...'
                  : authMode === 'login'
                    ? 'Entrar'
                    : 'Crear cuenta'}
              </button>
            </form>
          )}
        </section>

        <section className="publish-panel" aria-labelledby="publish-title">
          <div className="section-heading">
            <p className="eyebrow">Nueva publicacion</p>
            <h2 id="publish-title">Subir una prenda</h2>
          </div>

          <form className="publish-form" onSubmit={handleSubmit}>
            <label>
              Titulo
              <input
                name="titulo"
                value={form.titulo}
                onChange={handleChange}
                placeholder="Ej. Chompa oversized"
                required
              />
            </label>

            <label>
              Descripcion
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                placeholder="Cuenta el estado, material o detalle importante."
                required
              />
            </label>

            <div className="form-grid">
              <label>
                Precio
                <input
                  name="precio"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.precio}
                  onChange={handleChange}
                  placeholder="18.00"
                  required
                />
              </label>

              <label>
                Talla
                <input
                  name="talla"
                  value={form.talla}
                  onChange={handleChange}
                  placeholder="M"
                  required
                />
              </label>

              <label>
                Categoria
                <select
                  name="categoria"
                  value={form.categoria}
                  onChange={handleChange}
                >
                  <option>Camisetas</option>
                  <option>Chaquetas</option>
                  <option>Pantalones</option>
                  <option>Vestidos</option>
                  <option>Zapatos</option>
                  <option>Accesorios</option>
                </select>
              </label>

              <label>
                Ubicacion
                <input
                  name="ubicacion"
                  value={form.ubicacion}
                  onChange={handleChange}
                  placeholder="Urdesa"
                  required
                />
              </label>
            </div>

            <label>
              URL de imagen
              <input
                name="imagen_url"
                value={form.imagen_url}
                onChange={handleChange}
                placeholder="https://..."
              />
            </label>

            <PrendaImage
              className="form-image-preview"
              placeholderClassName="preview-placeholder"
              src={form.imagen_url}
              alt="Vista previa de la prenda"
              label="Vista previa de imagen"
            />

            <label className="checkbox-row">
              <input
                name="acepta_intercambio"
                type="checkbox"
                checked={form.acepta_intercambio}
                onChange={handleChange}
              />
              Acepta intercambio
            </label>

            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? 'Publicando...' : 'Publicar prenda'}
            </button>
          </form>
        </section>

        <section className="catalog-section" aria-labelledby="catalog-title">
          <div className="section-heading">
            <p className="eyebrow">
              {filteredPrendas.length} de {prendas.length} prendas
            </p>
            <h2 id="catalog-title">Catalogo disponible</h2>
          </div>

          {error && <div className="alert">{error}</div>}

          <div className="filters-panel" aria-label="Filtros de catalogo">
            <label className="search-field">
              Buscar
              <input
                name="query"
                value={filters.query}
                onChange={handleFilterChange}
                placeholder="Titulo, descripcion, talla o ubicacion"
              />
            </label>

            <div className="filters-grid">
              <label>
                Categoria
                <select
                  name="categoria"
                  value={filters.categoria}
                  onChange={handleFilterChange}
                >
                  <option value="">Todas</option>
                  {categorias.map((categoria) => (
                    <option key={categoria} value={categoria}>
                      {categoria}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Talla
                <select
                  name="talla"
                  value={filters.talla}
                  onChange={handleFilterChange}
                >
                  <option value="">Todas</option>
                  {tallas.map((talla) => (
                    <option key={talla} value={talla}>
                      {talla}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Ubicacion
                <select
                  name="ubicacion"
                  value={filters.ubicacion}
                  onChange={handleFilterChange}
                >
                  <option value="">Todas</option>
                  {ubicaciones.map((ubicacion) => (
                    <option key={ubicacion} value={ubicacion}>
                      {ubicacion}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Estado
                <select
                  name="estado"
                  value={filters.estado}
                  onChange={handleFilterChange}
                >
                  <option value="">Todos</option>
                  {estados.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Precio minimo
                <input
                  name="precioMin"
                  type="number"
                  min="0"
                  step="0.01"
                  value={filters.precioMin}
                  onChange={handleFilterChange}
                  placeholder="0.00"
                />
              </label>

              <label>
                Precio maximo
                <input
                  name="precioMax"
                  type="number"
                  min="0"
                  step="0.01"
                  value={filters.precioMax}
                  onChange={handleFilterChange}
                  placeholder="50.00"
                />
              </label>
            </div>

            <div className="filters-actions">
              <span>
                {hasActiveFilters
                  ? 'Filtros activos'
                  : 'Mostrando todo el catalogo'}
              </span>
              <button
                className="secondary-button"
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                Limpiar filtros
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loader">Cargando prendas...</div>
          ) : prendas.length === 0 ? (
            <div className="empty-state">Todavia no hay prendas publicadas.</div>
          ) : filteredPrendas.length === 0 ? (
            <div className="empty-state">
              No encontramos prendas con esos filtros.
            </div>
          ) : (
            <div className="grid">
              {filteredPrendas.map((prenda) => (
                <PrendaCard
                  key={prenda.id}
                  prenda={prenda}
                  isSelected={selectedPrenda?.id === prenda.id}
                  canManage={currentUser?.id === prenda.usuario_id}
                  isFavorite={isFavorite(prenda.id)}
                  onSelect={handleSelectPrenda}
                  onDelete={handleDelete}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}
        </section>

        {selectedPrenda && (
          <section className="detail-panel" aria-labelledby="detail-title">
            <div className="detail-media">
              <PrendaImage
                className="detail-image"
                placeholderClassName="detail-placeholder"
                src={selectedPrenda.imagen_url}
                alt={selectedPrenda.titulo}
                label={selectedPrenda.categoria}
              />
            </div>

            <div className="detail-content">
              <div className="detail-header">
                <div>
                  <p className="eyebrow">Detalle de prenda</p>
                  <h2 id="detail-title">{selectedPrenda.titulo}</h2>
                </div>

                <div className="detail-actions">
                  {currentUser?.id === selectedPrenda.usuario_id && (
                    <>
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => {
                          setDetailForm(toEditableForm(selectedPrenda))
                          setDetailMode(detailMode === 'edit' ? 'view' : 'edit')
                        }}
                      >
                        {detailMode === 'edit' ? 'Cancelar' : 'Editar'}
                      </button>
                      <button
                        className="danger-button"
                        type="button"
                        onClick={() => handleDelete(selectedPrenda.id)}
                      >
                        Retirar
                      </button>
                    </>
                  )}
                </div>
              </div>

              {detailMode === 'view' ? (
                <div className="detail-summary">
                  <p className="detail-price">
                    {new Intl.NumberFormat('es-EC', {
                      style: 'currency',
                      currency: 'USD',
                    }).format(selectedPrenda.precio)}
                  </p>
                  <p>{selectedPrenda.descripcion}</p>

                  <div className="detail-grid">
                    <span>Categoria: {selectedPrenda.categoria}</span>
                    <span>Talla: {selectedPrenda.talla}</span>
                    <span>Ubicacion: {selectedPrenda.ubicacion}</span>
                    <span>Estado: {selectedPrenda.estado}</span>
                    <span>Publicado por: {selectedPrenda.usuario_nombre}</span>
                    <span>
                      Intercambio:{' '}
                      {selectedPrenda.acepta_intercambio ? 'Si' : 'No'}
                    </span>
                  </div>

                  {currentUser && currentUser.id !== selectedPrenda.usuario_id && (
                    <form className="interest-form" onSubmit={handleSendInterest}>
                      <h3>Enviar solicitud</h3>
                      <label>
                        Tipo
                        <select
                          name="tipo"
                          value={interestForm.tipo}
                          onChange={handleInterestChange}
                        >
                          <option value="compra">Me interesa comprar</option>
                          {selectedPrenda.acepta_intercambio && (
                            <option value="intercambio">Proponer intercambio</option>
                          )}
                        </select>
                      </label>
                      <label>
                        Mensaje
                        <textarea
                          name="mensaje"
                          value={interestForm.mensaje}
                          onChange={handleInterestChange}
                          placeholder="Escribe un mensaje corto para coordinar."
                        />
                      </label>
                      <button
                        className="primary-button"
                        type="submit"
                        disabled={interestSubmitting}
                      >
                        {interestSubmitting ? 'Enviando...' : 'Enviar solicitud'}
                      </button>
                    </form>
                  )}

                  {currentUser && currentUser.id !== selectedPrenda.usuario_id && (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => handleToggleFavorite(selectedPrenda)}
                    >
                      {isFavorite(selectedPrenda.id)
                        ? 'Quitar de favoritos'
                        : 'Guardar en favoritos'}
                    </button>
                  )}
                </div>
              ) : (
                <form className="publish-form" onSubmit={handleUpdate}>
                  <label>
                    Titulo
                    <input
                      name="titulo"
                      value={detailForm.titulo}
                      onChange={handleDetailChange}
                      required
                    />
                  </label>

                  <label>
                    Descripcion
                    <textarea
                      name="descripcion"
                      value={detailForm.descripcion}
                      onChange={handleDetailChange}
                      required
                    />
                  </label>

                  <div className="form-grid detail-form-grid">
                    <label>
                      Precio
                      <input
                        name="precio"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={detailForm.precio}
                        onChange={handleDetailChange}
                        required
                      />
                    </label>

                    <label>
                      Talla
                      <input
                        name="talla"
                        value={detailForm.talla}
                        onChange={handleDetailChange}
                        required
                      />
                    </label>

                    <label>
                      Categoria
                      <select
                        name="categoria"
                        value={detailForm.categoria}
                        onChange={handleDetailChange}
                      >
                        <option>Camisetas</option>
                        <option>Chaquetas</option>
                        <option>Pantalones</option>
                        <option>Vestidos</option>
                        <option>Zapatos</option>
                        <option>Accesorios</option>
                      </select>
                    </label>

                    <label>
                      Estado
                      <select
                        name="estado"
                        value={detailForm.estado}
                        onChange={handleDetailChange}
                      >
                        <option>Disponible</option>
                        <option>Reservada</option>
                        <option>Vendida</option>
                      </select>
                    </label>
                  </div>

                  <label>
                    Ubicacion
                    <input
                      name="ubicacion"
                      value={detailForm.ubicacion}
                      onChange={handleDetailChange}
                      required
                    />
                  </label>

                  <label>
                    URL de imagen
                    <input
                      name="imagen_url"
                      value={detailForm.imagen_url}
                      onChange={handleDetailChange}
                      placeholder="https://..."
                    />
                  </label>

                  <PrendaImage
                    className="form-image-preview"
                    placeholderClassName="preview-placeholder"
                    src={detailForm.imagen_url}
                    alt="Vista previa de la prenda"
                    label="Vista previa de imagen"
                  />

                  <label className="checkbox-row">
                    <input
                      name="acepta_intercambio"
                      type="checkbox"
                      checked={detailForm.acepta_intercambio}
                      onChange={handleDetailChange}
                    />
                    Acepta intercambio
                  </label>

                  <button
                    className="primary-button"
                    type="submit"
                    disabled={updating}
                  >
                    {updating ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {currentUser && (
          <section className="favorites-panel" aria-labelledby="favorites-title">
            <div className="section-heading">
              <p className="eyebrow">{favorites.length} prendas guardadas</p>
              <h2 id="favorites-title">Favoritos</h2>
            </div>

            {favorites.length === 0 ? (
              <p className="muted-text">Todavia no guardas prendas favoritas.</p>
            ) : (
              <div className="favorites-list">
                {favorites.map((favorite) => (
                  <article className="favorite-item" key={favorite.id}>
                    <strong>{favorite.prenda.titulo}</strong>
                    <span>
                      {new Intl.NumberFormat('es-EC', {
                        style: 'currency',
                        currency: 'USD',
                      }).format(favorite.prenda.precio)}
                      {' '}por {favorite.prenda.usuario_nombre}
                    </span>
                    <div className="request-actions">
                      <button
                        type="button"
                        onClick={() => handleSelectPrenda(favorite.prenda)}
                      >
                        Ver detalle
                      </button>
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => handleToggleFavorite(favorite.prenda)}
                      >
                        Quitar
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {currentUser && (
          <section className="requests-panel" aria-labelledby="requests-title">
            <div className="section-heading">
              <p className="eyebrow">Interacciones</p>
              <h2 id="requests-title">Solicitudes</h2>
            </div>

            <div className="requests-grid">
              <div className="requests-column">
                <h3>Recibidas</h3>
                {receivedRequests.length === 0 ? (
                  <p className="muted-text">Todavia no recibes solicitudes.</p>
                ) : (
                  receivedRequests.map((request) => (
                    <article className="request-item" key={request.id}>
                      <strong>{request.prenda_titulo}</strong>
                      <span>
                        {request.interesado_nombre} - {request.tipo}
                      </span>
                      {request.mensaje && <p>{request.mensaje}</p>}
                      <small>{request.estado}</small>
                      {request.estado === 'Pendiente' && (
                        <div className="request-actions">
                          <button
                            type="button"
                            onClick={() => handleRequestStatus(request.id, 'Aceptada')}
                          >
                            Aceptar
                          </button>
                          <button
                            className="danger-button"
                            type="button"
                            onClick={() => handleRequestStatus(request.id, 'Rechazada')}
                          >
                            Rechazar
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>

              <div className="requests-column">
                <h3>Enviadas</h3>
                {sentRequests.length === 0 ? (
                  <p className="muted-text">Todavia no envias solicitudes.</p>
                ) : (
                  sentRequests.map((request) => (
                    <article className="request-item" key={request.id}>
                      <strong>{request.prenda_titulo}</strong>
                      <span>
                        Para {request.propietario_nombre} - {request.tipo}
                      </span>
                      {request.mensaje && <p>{request.mensaje}</p>}
                      <small>{request.estado}</small>
                    </article>
                  ))
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
