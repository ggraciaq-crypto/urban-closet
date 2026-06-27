function RequestsScreen({ sentRequests, receivedRequests, onRequestStatus }) {
  return (
    <section className="requests-panel" aria-labelledby="requests-title">
      <div className="section-heading">
        <p className="eyebrow">Interacciones</p>
        <h2 id="requests-title">Solicitudes</h2>
      </div>

      <div className="requests-grid">
        <div className="requests-column">
          <h3>Recibidas</h3>
          {receivedRequests.length === 0 ? (
            <p className="muted-text">Todavia no recibes solicitudes.</p>
          ) : (
            receivedRequests.map((request) => (
              <article className="request-item" key={request.id}>
                <strong>{request.prenda_titulo}</strong>
                <span>
                  {request.interesado_nombre} - {request.tipo}
                </span>
                {request.mensaje && <p>{request.mensaje}</p>}
                <small>{request.estado}</small>
                {request.estado === 'Pendiente' && (
                  <div className="request-actions">
                    <button
                      type="button"
                      onClick={() => onRequestStatus(request.id, 'Aceptada')}
                    >
                      Aceptar
                    </button>
                    <button
                      className="danger-button"
                      type="button"
                      onClick={() => onRequestStatus(request.id, 'Rechazada')}
                    >
                      Rechazar
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </div>

        <div className="requests-column">
          <h3>Enviadas</h3>
          {sentRequests.length === 0 ? (
            <p className="muted-text">Todavia no envias solicitudes.</p>
          ) : (
            sentRequests.map((request) => (
              <article className="request-item" key={request.id}>
                <strong>{request.prenda_titulo}</strong>
                <span>
                  Para {request.propietario_nombre} - {request.tipo}
                </span>
                {request.mensaje && <p>{request.mensaje}</p>}
                <small>{request.estado}</small>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  )
}

export default RequestsScreen
