import PrendaImage from '../components/PrendaImage'

const imagenesPorCategoria = {
  Camisetas:
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
  Chaquetas:
    'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80',
  Pantalones:
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
  Vestidos:
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
  Zapatos:
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
  Accesorios:
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
}

function PrendaDetailScreen({
  selectedPrenda,
  currentUser,
  detailMode,
  detailForm,
  updating,
  interestForm,
  interestSubmitting,
  uploadingDetailImage,
  isFavorite,
  onNavigate,
  onDetailChange,
  onDetailImageUpload,
  onDetailModeChange,
  onPrepareEdit,
  onUpdate,
  onDelete,
  onInterestChange,
  onSendInterest,
  onToggleFavorite,
}) {
  if (!selectedPrenda) {
    return (
      <section className="detail-empty">
        <h2>No encontramos esta publicación</h2>
        <p>Puede que haya sido retirada del catálogo.</p>
        <button className="primary-button" type="button" onClick={() => onNavigate('/catalogo')}>
          Volver al catálogo
        </button>
      </section>
    )
  }

  const price = new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
  }).format(selectedPrenda.precio)

  const isOwner = currentUser?.id === selectedPrenda.usuario_id

  const viewImage =
    selectedPrenda.imagen_url ||
    imagenesPorCategoria[selectedPrenda.categoria]

  const editImage =
    detailForm.imagen_url ||
    imagenesPorCategoria[detailForm.categoria] ||
    imagenesPorCategoria[selectedPrenda.categoria]

  if (detailMode === 'edit') {
    return (
      <section className="market-detail-page">
        <div className="breadcrumb">
          <button type="button" onClick={() => onDetailModeChange('view')}>
            Cancelar edición
          </button>
          <span>›</span>
          <strong>Editar prenda</strong>
        </div>

        <div className="market-detail-layout">
          <div className="market-detail-gallery">
            <div className="market-detail-image-wrap">
              <PrendaImage
                className="market-detail-image"
                placeholderClassName="detail-placeholder"
                src={editImage}
                alt={detailForm.titulo}
                label="Vista previa"
              />
            </div>
          </div>

          <form className="market-detail-info edit-detail-form" onSubmit={onUpdate}>
            <h2>Editar publicación</h2>

            <label>
              Título
              <input name="titulo" value={detailForm.titulo} onChange={onDetailChange} required />
            </label>

            <label>
              Descripción
              <textarea name="descripcion" value={detailForm.descripcion} onChange={onDetailChange} required />
            </label>

            <div className="edit-form-grid">
              <label>
                Precio
                <input name="precio" type="number" min="0.01" step="0.01" value={detailForm.precio} onChange={onDetailChange} required />
              </label>

              <label>
                Talla
                <input name="talla" value={detailForm.talla} onChange={onDetailChange} required />
              </label>

              <label>
                Categoría
                <select name="categoria" value={detailForm.categoria} onChange={onDetailChange}>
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
                <select name="estado" value={detailForm.estado} onChange={onDetailChange}>
                  <option>Disponible</option>
                  <option>Reservada</option>
                  <option>Vendida</option>
                </select>
              </label>
            </div>

            <label>
              Ubicación
              <input name="ubicacion" value={detailForm.ubicacion} onChange={onDetailChange} required />
            </label>

            <label>
              URL de imagen
              <input name="imagen_url" value={detailForm.imagen_url} onChange={onDetailChange} />
            </label>

            <label>
              Subir nueva imagen
              <input type="file" accept="image/*" onChange={onDetailImageUpload} disabled={uploadingDetailImage} />
            </label>

            {uploadingDetailImage && <p className="muted-text">Subiendo imagen...</p>}

            <label className="checkbox-row">
              <input
                name="acepta_intercambio"
                type="checkbox"
                checked={detailForm.acepta_intercambio}
                onChange={onDetailChange}
              />
              Acepta intercambio
            </label>

            <button className="primary-button" type="submit" disabled={updating}>
              {updating ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </form>
        </div>
      </section>
    )
  }

  return (
    <section className="market-detail-page">
      <div className="breadcrumb">
        <button type="button" onClick={() => onNavigate('/catalogo')}>
          Catálogo
        </button>
        <span>›</span>
        <span>{selectedPrenda.categoria}</span>
        <span>›</span>
        <strong>{selectedPrenda.titulo}</strong>
      </div>

      <div className="market-detail-layout">
        <div className="market-detail-gallery">
          <div className="market-detail-image-wrap">
            <PrendaImage
              className="market-detail-image"
              placeholderClassName="detail-placeholder"
              src={viewImage}
              alt={selectedPrenda.titulo}
              label={selectedPrenda.categoria}
            />
          </div>
        </div>

        <div className="market-detail-info">
          <span className="detail-category-pill">{selectedPrenda.categoria}</span>

          <h2>{selectedPrenda.titulo}</h2>
          <p className="market-detail-price">{price}</p>

          <div className="seller-row">
            <span className="seller-avatar material-icons-outlined">person</span>
            <strong>{selectedPrenda.usuario_nombre}</strong>
          </div>

          <div className="detail-line-list">
            <p><span className="material-icons-outlined">checkroom</span>Talla: {selectedPrenda.talla}</p>
            <p><span className="material-icons-outlined">verified</span>Estado: {selectedPrenda.estado}</p>
            <p><span className="material-icons-outlined">location_on</span>Ubicación: {selectedPrenda.ubicacion}</p>
            <p><span className="material-icons-outlined">sync_alt</span>Acepta intercambio: {selectedPrenda.acepta_intercambio ? 'Sí' : 'No'}</p>
          </div>

          <div className="detail-description-box">
            <h3>Descripción</h3>
            <p>{selectedPrenda.descripcion}</p>
          </div>

          {isOwner && (
            <div className="market-detail-actions">
              <button
                className="primary-button"
                type="button"
                onClick={() => {
                  onPrepareEdit()
                  onDetailModeChange('edit')
                }}
              >
                Editar
              </button>

              <button className="danger-button" type="button" onClick={() => onDelete(selectedPrenda.id)}>
                Retirar
              </button>
            </div>
          )}

          {currentUser && !isOwner && (
            <form className="market-detail-actions" onSubmit={onSendInterest}>
              <select name="tipo" value={interestForm.tipo} onChange={onInterestChange}>
                <option value="compra">Comprar</option>
                {selectedPrenda.acepta_intercambio && <option value="intercambio">Intercambio</option>}
              </select>

              <textarea name="mensaje" value={interestForm.mensaje} onChange={onInterestChange} placeholder="Escribe un mensaje corto." />

              <button className="primary-button" type="submit" disabled={interestSubmitting}>
                {interestSubmitting ? 'Enviando...' : 'Enviar solicitud'}
              </button>

              <button className="secondary-button" type="button" onClick={() => onToggleFavorite(selectedPrenda)}>
                Guardar
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export default PrendaDetailScreen