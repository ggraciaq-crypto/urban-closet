function AccountScreen({
  authMode,
  authForm,
  authSubmitting,
  currentUser,
  onAuthModeChange,
  onAuthChange,
  onAuthSubmit,
  onLogout,
}) {
  return (
    <section className="auth-panel" aria-labelledby="auth-title">
      <div className="section-heading">
        <p className="eyebrow">Cuenta</p>
        <h2 id="auth-title">
          {currentUser ? `Sesion de ${currentUser.nombre}` : 'Acceso de usuario'}
        </h2>
      </div>

      {currentUser ? (
        <div className="user-session">
          <div>
            <strong>{currentUser.nombre}</strong>
            <span>{currentUser.email}</span>
          </div>
          <button className="secondary-button" type="button" onClick={onLogout}>
            Cerrar sesion
          </button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={onAuthSubmit}>
          <div className="auth-tabs" role="group" aria-label="Modo de acceso">
            <button
              className={authMode === 'login' ? 'tab-active' : ''}
              type="button"
              onClick={() => onAuthModeChange('login')}
            >
              Iniciar sesion
            </button>
            <button
              className={authMode === 'register' ? 'tab-active' : ''}
              type="button"
              onClick={() => onAuthModeChange('register')}
            >
              Crear cuenta
            </button>
          </div>

          {authMode === 'register' && (
            <label>
              Nombre
              <input
                name="nombre"
                value={authForm.nombre}
                onChange={onAuthChange}
                placeholder="Tu nombre"
                required
              />
            </label>
          )}

          <label>
            Email
            <input
              name="email"
              type="email"
              value={authForm.email}
              onChange={onAuthChange}
              placeholder="correo@ejemplo.com"
              required
            />
          </label>

          <label>
            Contrasena
            <input
              name="password"
              type="password"
              value={authForm.password}
              onChange={onAuthChange}
              placeholder="Minimo 6 caracteres"
              required
            />
          </label>

          <button className="primary-button" type="submit" disabled={authSubmitting}>
            {authSubmitting
              ? 'Procesando...'
              : authMode === 'login'
                ? 'Entrar'
                : 'Crear cuenta'}
          </button>
        </form>
      )}
    </section>
  )
}

export default AccountScreen
