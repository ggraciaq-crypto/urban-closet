import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [prendas, setPrendas] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://127.0.0.1:8000/prendas')
      .then(res => res.json())
      .then(data => {
        setPrendas(data)
        setLoading(false)
      })
      .catch(err => {
        console.error("Error fetching prendas:", err)
        setLoading(false)
      })
  }, [])

  return (
    <div className="app-container">
      <header className="header">
        <h1>Floormall</h1>
        <p>Ropa de segunda mano</p>
      </header>

      <main className="main-content">
        {loading ? (
          <div className="loader">Cargando prendas...</div>
        ) : (
          <div className="grid">
            {prendas.map(prenda => (
              <div key={prenda.id} className="card">
                <div className="card-badge">{prenda.categoria}</div>
                <div className="card-content">
                  <h2 className="card-title">{prenda.titulo}</h2>
                  <p className="card-price">${prenda.precio.toFixed(2)}</p>
                  <p className="card-desc">{prenda.descripcion}</p>
                  
                  <div className="card-details">
                    <span className="detail-pill">📍 {prenda.ubicacion}</span>
                    <span className="detail-pill">📏 Talla {prenda.talla}</span>
                  </div>
                  
                  {prenda.acepta_intercambio && (
                    <div className="trade-badge">
                      🔄 Acepta Intercambio
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
