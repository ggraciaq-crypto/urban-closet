import logoSidebar from '../assets/logo-sidebar.png'

function AppNav({ currentPath, currentUser, onNavigate, unreadMessagesCount = 0 }) {
  const links = [
    { path: '/catalogo', label: 'Catálogo', icon: 'dashboard' },
    { path: '/publicar', label: 'Publicar', icon: 'add_circle_outline' },
    { path: '/mis-publicaciones', label: 'Mis publicaciones', icon: 'storefront' },
    { path: '/favoritos', label: 'Mis favoritos', icon: 'favorite_border' },
    { path: '/solicitudes', label: 'Mis solicitudes', icon: 'chat_bubble_outline' },
    { path: '/mensajes', label: 'Mis mensajes', icon: 'forum', badge: unreadMessagesCount },
    { path: '/cuenta', label: 'Cuenta', icon: 'person_outline' },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src={logoSidebar} alt="Urban Closet" />
      </div>

      {currentUser && (
        <div className="sidebar-user">
          <div className="avatar">
            <span className="material-icons-outlined">eco</span>
          </div>

          <strong>Moda consciente</strong>

          <p className="sidebar-message">
            Dale una segunda vida a la ropa y ayuda al planeta.
          </p>
        </div>
      )}

      <nav className="sidebar-menu">
        {links.map((link) => (
          <button
            key={link.path}
            type="button"
            className={currentPath === link.path ? 'sidebar-active' : ''}
            onClick={() => onNavigate(link.path)}
          >
            <span className="material-icons-outlined nav-icon">{link.icon}</span>

            <span className="sidebar-link-text">{link.label}</span>

            {link.badge > 0 && (
              <span className="sidebar-badge">{link.badge}</span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  )
}

export default AppNav