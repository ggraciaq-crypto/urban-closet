function PrendaCard({ prenda, isSelected, onSelect, onDelete }) {
  const price = new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
  }).format(prenda.precio)

  return (
    <article className={`card ${isSelected ? 'card-selected' : ''}`}>
      {prenda.imagen_url ? (
        <img className="card-image" src={prenda.imagen_url} alt={prenda.titulo} />
      ) : (
        <div className="card-image placeholder-image">{prenda.categoria}</div>
      )}

      <div className="card-content">
        <div className="card-meta">
          <span className="card-badge">{prenda.categoria}</span>
          <span className="status-pill">{prenda.estado}</span>
        </div>

        <h3 className="card-title">{prenda.titulo}</h3>
        <p className="card-price">{price}</p>
        <p className="card-desc">{prenda.descripcion}</p>

        <div className="card-details">
          <span className="detail-pill">{prenda.ubicacion}</span>
          <span className="detail-pill">Talla {prenda.talla}</span>
        </div>

        {prenda.acepta_intercambio && (
          <div className="trade-badge">Acepta intercambio</div>
        )}

        <div className="card-actions">
          <button
            className="primary-button compact-button"
            type="button"
            onClick={() => onSelect(prenda)}
          >
            Ver detalle
          </button>
          <button
            className="secondary-button compact-button"
            type="button"
            onClick={() => onDelete(prenda.id)}
          >
            Retirar
          </button>
        </div>
      </div>
    </article>
  )
}

export default PrendaCard
