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
  onFilterChange,
  onClearFilters,
  onSelectPrenda,
  onDelete,
  onToggleFavorite,
}) {
  const { categorias, tallas, ubicaciones, estados } = filterOptions

  return (
    <section className="catalog-section" aria-labelledby="catalog-title">
      <div className="section-heading">
        <p className="eyebrow">
          {filteredPrendas.length} de {prendas.length} prendas
        </p>
        <h2 id="catalog-title">Catalogo disponible</h2>
      </div>

      <div className="filters-panel" aria-label="Filtros de catalogo">
        <label className="search-field">
          Buscar
          <input
            name="query"
            value={filters.query}
            onChange={onFilterChange}
            placeholder="Titulo, descripcion, talla o ubicacion"
          />
        </label>

        <div className="filters-grid">
          <label>
            Categoria
            <select name="categoria" value={filters.categoria} onChange={onFilterChange}>
              <option value="">Todas</option>
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
          </label>

          <label>
            Talla
            <select name="talla" value={filters.talla} onChange={onFilterChange}>
              <option value="">Todas</option>
              {tallas.map((talla) => (
                <option key={talla} value={talla}>
                  {talla}
                </option>
              ))}
            </select>
          </label>

          <label>
            Ubicacion
            <select name="ubicacion" value={filters.ubicacion} onChange={onFilterChange}>
              <option value="">Todas</option>
              {ubicaciones.map((ubicacion) => (
                <option key={ubicacion} value={ubicacion}>
                  {ubicacion}
                </option>
              ))}
            </select>
          </label>

          <label>
            Estado
            <select name="estado" value={filters.estado} onChange={onFilterChange}>
              <option value="">Todos</option>
              {estados.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </label>

          <label>
            Precio minimo
            <input
              name="precioMin"
              type="number"
              min="0"
              step="0.01"
              value={filters.precioMin}
              onChange={onFilterChange}
              placeholder="0.00"
            />
          </label>

          <label>
            Precio maximo
            <input
              name="precioMax"
              type="number"
              min="0"
              step="0.01"
              value={filters.precioMax}
              onChange={onFilterChange}
              placeholder="50.00"
            />
          </label>
        </div>

        <div className="filters-actions">
          <span>
            {hasActiveFilters ? 'Filtros activos' : 'Mostrando todo el catalogo'}
          </span>
          <button
            className="secondary-button"
            type="button"
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loader">Cargando prendas...</div>
      ) : prendas.length === 0 ? (
        <div className="empty-state">Todavia no hay prendas publicadas.</div>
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
