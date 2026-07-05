import logoUrban from '../assets/logo-urban-closet.png'
import { resolveApiAssetUrl } from '../services/api'

function AccountScreen({
  authMode,
  authForm,
  authSubmitting,
  currentUser,
  onAuthModeChange,
  onAuthChange,
  onAuthSubmit,
  onLogout,
  onNavigate,
}) {
  const isLogin = authMode === 'login'
  const nombreUsuario = currentUser?.nombre || currentUser?.email || 'Usuario'
  const profileImage = resolveApiAssetUrl(currentUser?.foto_url)

  const iniciales = nombreUsuario
    .split(' ')
    .map((parte) => parte[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (currentUser) {
    return (
      <section className="profile-page">
        <div className="profile-header">
          <h2>Mi perfil</h2>
          <p>Administra tu información personal.</p>
        </div>

        <div className="profile-panel">
          <div className="profile-main">
            <div className="profile-photo profile-initials">
              {profileImage ? (
                <img src={profileImage} alt={nombreUsuario} />
              ) : (
                <span>{iniciales}</span>
              )}
            </div>

            <div>
              <h3>{nombreUsuario}</h3>

              <p>
                <span className="material-icons-outlined">mail</span>
                {currentUser.email}
              </p>

              <small>
                <span className="material-icons-outlined">calendar_month</span>
                Miembro desde 2026
              </small>
            </div>
          </div>

          <div className="profile-options">
            <button className="profile-option" type="button" onClick={() => onNavigate('/mis-publicaciones')}>
              <span className="material-icons-outlined">grid_view</span>
              <strong>Mis publicaciones</strong>
              <b>Ver</b>
              <span className="material-icons-outlined profile-arrow">chevron_right</span>
            </button>

            <button className="profile-option" type="button" onClick={() => onNavigate('/favoritos')}>
              <span className="material-icons-outlined">favorite_border</span>
              <strong>Mis favoritos</strong>
              <b>Ver</b>
              <span className="material-icons-outlined profile-arrow">chevron_right</span>
            </button>

            <button className="profile-option" type="button" onClick={() => onNavigate('/solicitudes')}>
              <span className="material-icons-outlined">chat_bubble_outline</span>
              <strong>Mis solicitudes</strong>
              <b>Ver</b>
              <span className="material-icons-outlined profile-arrow">chevron_right</span>
            </button>

            <button className="profile-option" type="button" onClick={() => onNavigate('/configuracion')}>
              <span className="material-icons-outlined">settings</span>
              <strong>Configuración</strong>
              <b>Ver</b>
              <span className="material-icons-outlined profile-arrow">chevron_right</span>
            </button>
          </div>

          <button className="logout-profile-button" type="button" onClick={onLogout}>
            <span className="material-icons-outlined">logout</span>
            Cerrar sesión
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="login-page">
      <div className="login-shell">
        <div className="login-brand">
          <img src={logoUrban} alt="Urban Closet" className="login-logo" />
        </div>

        <div className="login-content">
          <div className="login-heading">
            <h1>Bienvenido a Urban Closet</h1>
            <p>Compra, vende e intercambia ropa de segunda mano.</p>
          </div>

          <div className="login-tabs">
            <button type="button" className={isLogin ? 'active' : ''} onClick={() => onAuthModeChange('login')}>
              Iniciar sesión
            </button>

            <button type="button" className={!isLogin ? 'active' : ''} onClick={() => onAuthModeChange('register')}>
              Crear cuenta
            </button>
          </div>

          <form className="login-form" onSubmit={onAuthSubmit}>
            {!isLogin && (
              <label>
                Nombre completo
                <input name="nombre" value={authForm.nombre || ''} onChange={onAuthChange} placeholder="Ingresa tu nombre" />
              </label>
            )}

            <label>
              Correo electrónico
              <input type="email" name="email" value={authForm.email || ''} onChange={onAuthChange} placeholder="Ingresa tu correo electrónico" required />
            </label>

            <label>
              Contraseña
              <input type="password" name="password" value={authForm.password || ''} onChange={onAuthChange} placeholder="Ingresa tu contraseña" required />
            </label>

            <button className="login-button" type="submit" disabled={authSubmitting}>
              {authSubmitting ? 'Procesando...' : isLogin ? 'Iniciar sesión' : 'Crear cuenta'}
            </button>
          </form>

          <p className="switch-account">
            {isLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
            <button type="button" onClick={() => onAuthModeChange(isLogin ? 'register' : 'login')}>
              {isLogin ? 'Crear cuenta' : 'Iniciar sesión'}
            </button>
          </p>
        </div>
      </div>
    </section>
  )
}

export default AccountScreen