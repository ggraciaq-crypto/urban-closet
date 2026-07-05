import PrendaImage from '../components/PrendaImage'

function MyPublicationsScreen({
  prendas,
  loading,
  currentUser,
  onNavigate,
  onEditPrenda,
  onDelete,
}) {
  return (
    <section className="my-publications-page">
      <div className="my-publications-header">
        <div>
          <h2>Mis publicaciones 🌿</h2>
          <p>Aquí puedes ver y administrar las prendas que has publicado.</p>

          <span className="publications-count">
            <span className="material-icons-outlined">checkroom</span>
            {prendas.length} prendas publicadas
          </span>
        </div>

        <button
          className="primary-button publish-new-button"
          type="button"
          onClick={() => onNavigate('/publicar')}
        >
          <span className="material-icons-outlined">add</span>
          Publicar nueva prenda
        </button>
      </div>

      {loading ? (
        <div className="loader">Cargando tus publicaciones...</div>
      ) : prendas.length === 0 ? (
        <div className="empty-state">
          Todavía no has publicado prendas.
        </div>
      ) : (
        <div className="my-publications-grid">
          {prendas.map((prenda) => (
            <article className="my-publication-card" key={prenda.id}>
              <div className="my-publication-image">
                <PrendaImage
                  className="card-image"
                  placeholderClassName="placeholder-image"
                  src={prenda.imagen_url}
                  alt={prenda.titulo}
                  label={prenda.categoria}
                />

                <span className="publication-status">
                  {prenda.estado}
                </span>
              </div>

              <div className="my-publication-content">
                <div className="publication-title-row">
                  <h3>{prenda.titulo}</h3>
                  <strong>
                    {new Intl.NumberFormat('es-EC', {
                      style: 'currency',
                      currency: 'USD',
                    }).format(prenda.precio)}
                  </strong>
                </div>

                <p>
                  Talla {prenda.talla} · {prenda.categoria}
                </p>

                <div className="publication-actions">
                  <button
                    className="edit-publication-button"
                    type="button"
                    onClick={() => onEditPrenda(prenda)}
                  >
                    <span className="material-icons-outlined">edit</span>
                    Editar
                  </button>

                  <button
                    className="remove-publication-button"
                    type="button"
                    onClick={() => onDelete(prenda.id)}
                  >
                    <span className="material-icons-outlined">delete</span>
                    Retirar
                  </button>
                </div>

                <small>Publicada por {currentUser?.nombre || currentUser?.email}</small>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="publication-reminder">
        <div>
          <span className="material-icons-outlined">eco</span>
        </div>

        <p>
          <strong>¿Ya vendiste o intercambiaste una prenda?</strong>
          <br />
          Retírala para que ya no aparezca en el catálogo.
        </p>
      </div>
    </section>
  )
}

export default MyPublicationsScreen