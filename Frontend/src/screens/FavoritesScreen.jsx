function FavoritesScreen({ favorites, onNavigate, onSelectPrenda, onToggleFavorite }) {
  return (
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
                  onClick={() => {
                    onSelectPrenda(favorite.prenda)
                    onNavigate(`/prenda/${favorite.prenda.id}`)
                  }}
                >
                  Ver detalle
                </button>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => onToggleFavorite(favorite.prenda)}
                >
                  Quitar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default FavoritesScreen
