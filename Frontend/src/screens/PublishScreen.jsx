import PrendaImage from '../components/PrendaImage'

function PublishScreen({
  currentUser,
  form,
  submitting,
  uploadingImage,
  onChange,
  onImageUpload,
  onSubmit,
  onNavigate,
}) {
  if (!currentUser) {
    return (
      <section className="publish-empty">
        <p className="eyebrow">Nueva publicación</p>
        <h2>Subir una prenda</h2>
        <p className="muted-text">Debes iniciar sesión para publicar una prenda.</p>
        <button className="primary-button" type="button" onClick={() => onNavigate('/cuenta')}>
          Ir a cuenta
        </button>
      </section>
    )
  }

  return (
    <section className="publish-page">
      <div className="publish-header">
        <p className="eyebrow">Nueva publicación</p>
        <h2>Subir una prenda</h2>
        <p>Comparte ropa en buen estado y dale una segunda vida.</p>
      </div>

      <form className="publish-layout" onSubmit={onSubmit}>
        <div className="publish-preview">
          <div className="preview-card">
            <PrendaImage
              className="publish-image-preview"
              placeholderClassName="publish-placeholder"
              src={form.imagen_url}
              alt="Vista previa de la prenda"
              label="Vista previa"
            />
          </div>

          <label className="upload-box">
            <span className="material-icons-outlined">cloud_upload</span>
            <strong>Subir imagen</strong>
            <small>{uploadingImage ? 'Subiendo imagen...' : 'Selecciona una foto de la prenda'}</small>
            <input
              accept="image/*"
              type="file"
              onChange={onImageUpload}
              disabled={uploadingImage}
            />
          </label>
        </div>

        <div className="publish-form-card">
          <label>
            Título
            <input
              name="titulo"
              value={form.titulo}
              onChange={onChange}
              placeholder="Ej. Chompa oversized"
              required
            />
          </label>

          <label>
            Descripción
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={onChange}
              placeholder="Cuenta el estado, material o detalle importante."
              required
            />
          </label>

          <div className="publish-form-grid">
            <label>
              Precio
              <input
                name="precio"
                type="number"
                min="0.01"
                step="0.01"
                value={form.precio}
                onChange={onChange}
                placeholder="18.00"
                required
              />
            </label>

            <label>
              Talla
              <input
                name="talla"
                value={form.talla}
                onChange={onChange}
                placeholder="M"
                required
              />
            </label>

            <label>
              Categoría
              <select name="categoria" value={form.categoria} onChange={onChange}>
                <option>Camisetas</option>
                <option>Chaquetas</option>
                <option>Pantalones</option>
                <option>Vestidos</option>
                <option>Zapatos</option>
                <option>Accesorios</option>
              </select>
            </label>

            <label>
              Ubicación
              <input
                name="ubicacion"
                value={form.ubicacion}
                onChange={onChange}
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
              onChange={onChange}
              placeholder="https://..."
            />
          </label>

          <label className="publish-checkbox">
            <input
              name="acepta_intercambio"
              type="checkbox"
              checked={form.acepta_intercambio}
              onChange={onChange}
            />
            <span>Acepta intercambio</span>
          </label>

          <button className="primary-button publish-submit" type="submit" disabled={submitting}>
            {submitting ? 'Publicando...' : 'Publicar prenda'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default PublishScreen