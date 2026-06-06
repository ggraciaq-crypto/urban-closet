import { useState, useEffect } from 'react'
import './App.css'
import PrendaCard from './components/PrendaCard'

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
              <PrendaCard key={prenda.id} prenda={prenda} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
