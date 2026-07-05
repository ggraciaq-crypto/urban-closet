import PrendaImage from './PrendaImage'

const imagenesPorCategoria = {
  Camisetas:
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
  Chaquetas:
    'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=800&q=80',
  Pantalones:
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
  Vestidos:
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  Zapatos:
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
  Accesorios:
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
}

function PrendaCard({
  prenda,
  isSelected,
  canManage,
  isFavorite,
  onSelect,
  onDelete,
  onToggleFavorite,
}) {
  const price = new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
  }).format(prenda.precio)

  const imageSrc = prenda.imagen_url || imagenesPorCategoria[prenda.categoria]

  return (
    <article className={`card ${isSelected ? 'card-selected' : ''}`}>
      <div className="card-image-wrapper">
        <PrendaImage
          className="card-image"
          placeholderClassName="placeholder-image"
          src={imageSrc}
          alt={prenda.titulo}
          label={prenda.categoria}
        />

        {!canManage && (
          <button
            className="favorite-button"
            type="button"
            onClick={() => onToggleFavorite(prenda)}
          >
            <span className="material-icons-outlined">
              {isFavorite ? 'favorite' : 'favorite_border'}
            </span>
          </button>
        )}
      </div>

      <div className="card-content">
        <div className="card-meta">
          <span className="card-badge">{prenda.categoria}</span>
          <span className="status-pill">{prenda.estado}</span>
        </div>

        <h3 className="card-title">{prenda.titulo}</h3>
        <p className="card-price">{price}</p>
        <p className="card-desc">{prenda.descripcion}</p>

        <div className="card-details">
          <span className="detail-pill">
            <span className="material-icons-outlined detail-icon">location_on</span>
            {prenda.ubicacion}
          </span>

          <span className="detail-pill">
            <span className="material-icons-outlined detail-icon">checkroom</span>
            {prenda.talla}
          </span>

          <span className="detail-pill">
            <span className="material-icons-outlined detail-icon">person</span>
            {prenda.usuario_nombre}
          </span>
        </div>

        {prenda.acepta_intercambio && (
  <div className="card-details">
    <span className="detail-pill trade-pill">
      <span className="material-icons-outlined detail-icon">
        sync_alt
      </span>
      Acepta intercambio
    </span>
  </div>
)}

        <div className="card-actions single-action">
          <button
              className="primary-button compact-button"
               type="button"
                onClick={() => onSelect(prenda)}
            >
               Ver detalle
       </button>

          {canManage && (
            <button
              className="secondary-button compact-button"
              type="button"
              onClick={() => onDelete(prenda.id)}
            >
              Retirar
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default PrendaCard