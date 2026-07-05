function FavoritesScreen({ favorites, onNavigate, onSelectPrenda, onToggleFavorite }) {
  return (
    <section className="favorites-page">
      <div className="publish-header">
        <p className="eyebrow">{favorites.length} prendas guardadas</p>
        <h2>Favoritos</h2>
        <p>Revisa las prendas que guardaste para verlas después.</p>
      </div>

      {favorites.length === 0 ? (
        <div className="empty-state favorites-empty">
          <span className="material-icons-outlined">favorite_border</span>
          <h3>Todavía no guardas prendas favoritas</h3>
          <p>Cuando marques una prenda con corazón, aparecerá aquí.</p>
          <button className="primary-button" type="button" onClick={() => onNavigate('/catalogo')}>
            Ir al catálogo
          </button>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((favorite) => {
            const price = new Intl.NumberFormat('es-EC', {
              style: 'currency',
              currency: 'USD',
            }).format(favorite.prenda.precio)

            return (
              <article className="favorite-card" key={favorite.id}>
                <div className="favorite-card-icon">
                  <span className="material-icons-outlined">favorite</span>
                </div>

                <div>
                  <span className="card-badge">{favorite.prenda.categoria}</span>
                  <h3>{favorite.prenda.titulo}</h3>
                  <strong>{price}</strong>
                  <p>Publicado por {favorite.prenda.usuario_nombre}</p>
                </div>

                <div className="favorite-actions">
                  <button
                    className="primary-button"
                    type="button"
                    onClick={() => {
                      onSelectPrenda(favorite.prenda)
                      onNavigate(`/prenda/${favorite.prenda.id}`)
                    }}
                  >
                    Ver detalles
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
            )
          })}
        </div>
      )}
    </section>
  )
}

export default FavoritesScreen