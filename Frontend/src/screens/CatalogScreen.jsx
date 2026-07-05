import PrendaCard from '../components/PrendaCard'

function CatalogScreen({
  prendas,
  filteredPrendas,
  loading,
  filters,
  filterOptions,
  hasActiveFilters,
  selectedPrendaId,
  currentUser,
  isFavorite,
  pendingRequestsCount = 0,
  onFilterChange,
  onClearFilters,
  onSelectPrenda,
  onDelete,
  onToggleFavorite,
  onNavigate,
}) {
  const { categorias, tallas, estados } = filterOptions
  const nombreUsuario = currentUser?.nombre?.split(' ')[0] || 'Usuario'

  return (
    <section className="catalog-section" aria-labelledby="catalog-title">
      <div className="catalog-welcome">
        <h2 id="catalog-title">¡Hola, {nombreUsuario}! 🌿</h2>
        <p>Descubre prendas únicas y sostenibles.</p>
      </div>

      <div className="catalog-top-icons">
        <button
          className="catalog-icon-button notification-button"
          type="button"
          onClick={() => onNavigate('/solicitudes')}
          title="Ver solicitudes"
        >
          <span className="material-icons-outlined">notifications_none</span>

          {pendingRequestsCount > 0 && (
            <span className="notification-badge">{pendingRequestsCount}</span>
          )}
        </button>
      </div>

      <div className="filters-panel filters-panel-inline" aria-label="Filtros de catálogo">
        <div className="filters-inline-grid">
          <label className="search-filter">
            <span className="material-icons-outlined search-icon">search</span>
            <input
              name="query"
              value={filters.query}
              onChange={onFilterChange}
              placeholder="Buscar..."
            />
          </label>

          <label>
            <select name="categoria" value={filters.categoria} onChange={onFilterChange}>
              <option value="">Categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>{categoria}</option>
              ))}
            </select>
          </label>

          <label>
            <select name="talla" value={filters.talla} onChange={onFilterChange}>
              <option value="">Talla</option>
              {tallas.map((talla) => (
                <option key={talla} value={talla}>{talla}</option>
              ))}
            </select>
          </label>

          <label>
            <select name="estado" value={filters.estado} onChange={onFilterChange}>
              <option value="">Estado</option>
              {estados.map((estado) => (
                <option key={estado} value={estado}>{estado}</option>
              ))}
            </select>
          </label>

          <label>
            <select name="precioRango" value={filters.precioRango || ''} onChange={onFilterChange}>
              <option value="">Precio</option>
              <option value="0-20">$0 - $20</option>
              <option value="20-40">$20 - $40</option>
              <option value="40-60">$40 - $60</option>
              <option value="60+">Más de $60</option>
            </select>
          </label>

          <button
            className="secondary-button clear-inline-button"
            type="button"
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
          >
            Limpiar filtros
            <span className="material-icons-outlined filter-icon">filter_alt</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loader">Cargando prendas...</div>
      ) : prendas.length === 0 ? (
        <div className="empty-state">Todavía no hay prendas publicadas.</div>
      ) : filteredPrendas.length === 0 ? (
        <div className="empty-state">No encontramos prendas con esos filtros.</div>
      ) : (
        <div className="grid">
          {filteredPrendas.map((prenda) => (
            <PrendaCard
              key={prenda.id}
              prenda={prenda}
              isSelected={selectedPrendaId === prenda.id}
              canManage={currentUser?.id === prenda.usuario_id}
              isFavorite={isFavorite(prenda.id)}
              onSelect={onSelectPrenda}
              onDelete={onDelete}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default CatalogScreen