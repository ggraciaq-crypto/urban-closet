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
      <section className="publish-panel" aria-labelledby="publish-title">
        <div className="section-heading">
          <p className="eyebrow">Nueva publicacion</p>
          <h2 id="publish-title">Subir una prenda</h2>
        </div>
        <p className="muted-text">Debes iniciar sesion para publicar una prenda.</p>
        <button className="primary-button" type="button" onClick={() => onNavigate('/cuenta')}>
          Ir a cuenta
        </button>
      </section>
    )
  }

  return (
    <section className="publish-panel" aria-labelledby="publish-title">
      <div className="section-heading">
        <p className="eyebrow">Nueva publicacion</p>
        <h2 id="publish-title">Subir una prenda</h2>
      </div>

      <form className="publish-form" onSubmit={onSubmit}>
        <label>
          Titulo
          <input
            name="titulo"
            value={form.titulo}
            onChange={onChange}
            placeholder="Ej. Chompa oversized"
            required
          />
        </label>

        <label>
          Descripcion
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={onChange}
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
            Categoria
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
            Ubicacion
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

        <label>
          Subir imagen
          <input
            accept="image/*"
            type="file"
            onChange={onImageUpload}
            disabled={uploadingImage}
          />
        </label>

        {uploadingImage && <p className="muted-text">Subiendo imagen...</p>}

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
            onChange={onChange}
          />
          Acepta intercambio
        </label>

        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? 'Publicando...' : 'Publicar prenda'}
        </button>
      </form>
    </section>
  )
}

export default PublishScreen
