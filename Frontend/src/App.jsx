import { useEffect, useState } from 'react'
import './App.css'
import PrendaCard from './components/PrendaCard'
import heroImage from './assets/hero.png'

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
  const [selectedPrenda, setSelectedPrenda] = useState(null)
  const [detailMode, setDetailMode] = useState('view')
  const [detailForm, setDetailForm] = useState(initialForm)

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

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleDetailChange = (event) => {
    const { name, value, type, checked } = event.target
    setDetailForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSelectPrenda = (prenda) => {
    setSelectedPrenda(prenda)
    setDetailForm(toEditableForm(prenda))
    setDetailMode('view')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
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

  return (
    <div className="app-container">
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Marketplace circular</p>
          <h1>Floormall</h1>
          <p className="hero-copy">
            Publica, encuentra e intercambia ropa de segunda mano en Guayaquil.
          </p>
        </div>
        <img className="hero-image" src={heroImage} alt="" />
      </header>

      <main className="main-content">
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
            <p className="eyebrow">{prendas.length} prendas</p>
            <h2 id="catalog-title">Catalogo disponible</h2>
          </div>

          {error && <div className="alert">{error}</div>}

          {loading ? (
            <div className="loader">Cargando prendas...</div>
          ) : prendas.length === 0 ? (
            <div className="empty-state">Todavia no hay prendas publicadas.</div>
          ) : (
            <div className="grid">
              {prendas.map((prenda) => (
                <PrendaCard
                  key={prenda.id}
                  prenda={prenda}
                  isSelected={selectedPrenda?.id === prenda.id}
                  onSelect={handleSelectPrenda}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>

        {selectedPrenda && (
          <section className="detail-panel" aria-labelledby="detail-title">
            <div className="detail-media">
              {selectedPrenda.imagen_url ? (
                <img
                  src={selectedPrenda.imagen_url}
                  alt={selectedPrenda.titulo}
                />
              ) : (
                <div className="detail-placeholder">{selectedPrenda.categoria}</div>
              )}
            </div>

            <div className="detail-content">
              <div className="detail-header">
                <div>
                  <p className="eyebrow">Detalle de prenda</p>
                  <h2 id="detail-title">{selectedPrenda.titulo}</h2>
                </div>

                <div className="detail-actions">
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
                    <span>
                      Intercambio:{' '}
                      {selectedPrenda.acepta_intercambio ? 'Si' : 'No'}
                    </span>
                  </div>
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
      </main>
    </div>
  )
}

export default App
