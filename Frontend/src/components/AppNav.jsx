const navItems = [
  { path: '/catalogo', label: 'Catalogo' },
  { path: '/publicar', label: 'Publicar' },
  { path: '/favoritos', label: 'Favoritos' },
  { path: '/solicitudes', label: 'Solicitudes' },
  { path: '/cuenta', label: 'Cuenta' },
]

function AppNav({ currentPath, currentUser, onNavigate }) {
  return (
    <header className="app-header">
      <h1>Floormall</h1>
      <nav className="app-nav" aria-label="Navegacion principal">
        {navItems.map((item) => (
          <button
            className={currentPath === item.path ? 'nav-active' : ''}
            key={item.path}
            type="button"
            onClick={() => onNavigate(item.path)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {currentUser && (
        <p className="session-note">Sesion activa: {currentUser.nombre}</p>
      )}
    </header>
  )
}

export default AppNav
