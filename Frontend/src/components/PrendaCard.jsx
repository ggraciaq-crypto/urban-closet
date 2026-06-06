function PrendaCard({ prenda }) {
  return (
    <div className="card">
      <div className="card-badge">{prenda.categoria}</div>
      <div className="card-content">
        <h2 className="card-title">{prenda.titulo}</h2>
        <p className="card-price">${prenda.precio.toFixed(2)}</p>
        <p className="card-desc">{prenda.descripcion}</p>
        
        <div className="card-details">
          <span className="detail-pill"> {prenda.ubicacion}</span>
          <span className="detail-pill"> Talla {prenda.talla}</span>
        </div>
        
        {prenda.acepta_intercambio && (
          <div className="trade-badge">
            Acepta Intercambio
          </div>
        )}
      </div>
    </div>
  );
}

export default PrendaCard;
