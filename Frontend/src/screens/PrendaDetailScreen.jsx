import PrendaImage from '../components/PrendaImage'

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
      <section className="detail-panel detail-empty" aria-labelledby="detail-title">
        <div className="section-heading">
          <p className="eyebrow">Detalle de prenda</p>
          <h2 id="detail-title">No encontramos esta publicacion</h2>
        </div>
        <p className="muted-text">Puede que haya sido retirada del catalogo.</p>
        <button className="primary-button" type="button" onClick={() => onNavigate('/catalogo')}>
          Volver al catalogo
        </button>
      </section>
    )
  }

  return (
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
                    if (detailMode !== 'edit') {
                      onPrepareEdit()
                    }
                    onDetailModeChange(detailMode === 'edit' ? 'view' : 'edit')
                  }}
                >
                  {detailMode === 'edit' ? 'Cancelar' : 'Editar'}
                </button>
                <button
                  className="danger-button"
                  type="button"
                  onClick={() => onDelete(selectedPrenda.id)}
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
                Intercambio: {selectedPrenda.acepta_intercambio ? 'Si' : 'No'}
              </span>
            </div>

            {currentUser && currentUser.id !== selectedPrenda.usuario_id && (
              <form className="interest-form" onSubmit={onSendInterest}>
                <h3>Enviar solicitud</h3>
                <label>
                  Tipo
                  <select name="tipo" value={interestForm.tipo} onChange={onInterestChange}>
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
                    onChange={onInterestChange}
                    placeholder="Escribe un mensaje corto para coordinar."
                  />
                </label>
                <button className="primary-button" type="submit" disabled={interestSubmitting}>
                  {interestSubmitting ? 'Enviando...' : 'Enviar solicitud'}
                </button>
              </form>
            )}

            {currentUser && currentUser.id !== selectedPrenda.usuario_id && (
              <button
                className="secondary-button"
                type="button"
                onClick={() => onToggleFavorite(selectedPrenda)}
              >
                {isFavorite(selectedPrenda.id) ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              </button>
            )}
          </div>
        ) : (
          <form className="publish-form" onSubmit={onUpdate}>
            <label>
              Titulo
              <input name="titulo" value={detailForm.titulo} onChange={onDetailChange} required />
            </label>

            <label>
              Descripcion
              <textarea
                name="descripcion"
                value={detailForm.descripcion}
                onChange={onDetailChange}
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
                  onChange={onDetailChange}
                  required
                />
              </label>

              <label>
                Talla
                <input name="talla" value={detailForm.talla} onChange={onDetailChange} required />
              </label>

              <label>
                Categoria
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
              Ubicacion
              <input
                name="ubicacion"
                value={detailForm.ubicacion}
                onChange={onDetailChange}
                required
              />
            </label>

            <label>
              URL de imagen
              <input
                name="imagen_url"
                value={detailForm.imagen_url}
                onChange={onDetailChange}
                placeholder="https://..."
              />
            </label>

            <label>
              Subir imagen
              <input
                accept="image/*"
                type="file"
                onChange={onDetailImageUpload}
                disabled={uploadingDetailImage}
              />
            </label>

            {uploadingDetailImage && <p className="muted-text">Subiendo imagen...</p>}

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
                onChange={onDetailChange}
              />
              Acepta intercambio
            </label>

            <button className="primary-button" type="submit" disabled={updating}>
              {updating ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

export default PrendaDetailScreen
