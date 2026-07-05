import { useState } from 'react'
import { resolveApiAssetUrl, updatePassword, updateProfile, uploadProfilePhoto } from '../services/api'

function ConfigScreen({
  currentUser,
  accessToken,
  onNavigate,
  onLogout,
  onSessionUpdate,
}) {
  const [profileForm, setProfileForm] = useState({
    nombre: currentUser?.nombre || '',
    email: currentUser?.email || '',
    foto_url: currentUser?.foto_url || '',
  })

  const [passwordForm, setPasswordForm] = useState({
    password_actual: '',
    password_nueva: '',
    confirmar_password: '',
  })

  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const handleProfileChange = (event) => {
    const { name, value } = event.target
    setProfileForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const handlePasswordChange = (event) => {
    const { name, value } = event.target
    setPasswordForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const handleProfileImage = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setSaving(true)
    setMessage('')

    try {
      const data = await uploadProfilePhoto(file, accessToken)

      setProfileForm((currentForm) => ({
        ...currentForm,
        foto_url: data.imagen_url,
      }))

      setMessage('Foto cargada correctamente. Pulsa Guardar cambios.')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSaving(false)
      event.target.value = ''
    }
  }

  const handleSaveProfile = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const updatedSession = await updateProfile(profileForm, accessToken)
      onSessionUpdate(updatedSession)
      setMessage('Perfil actualizado correctamente.')

      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSavePassword = async (event) => {
    event.preventDefault()
    setMessage('')

    if (passwordForm.password_nueva !== passwordForm.confirmar_password) {
      setMessage('La nueva contraseña no coincide.')
      return
    }

    setSaving(true)

    try {
      await updatePassword(
        {
          password_actual: passwordForm.password_actual,
          password_nueva: passwordForm.password_nueva,
        },
        accessToken,
      )

      setPasswordForm({
        password_actual: '',
        password_nueva: '',
        confirmar_password: '',
      })

      setMessage('Contraseña actualizada correctamente.')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSaving(false)
    }
  }

  const photoPreview = resolveApiAssetUrl(profileForm.foto_url)

  return (
    <section className="config-page">
      <div className="profile-header">
        <h2>Configuración</h2>
        <p>Administra tu perfil y seguridad.</p>
      </div>

      {message && (
        <div
          className={
            message.toLowerCase().includes('correctamente')
              ? 'success-alert'
              : 'alert'
          }
        >
          {message}
        </div>
      )}

      <div className="config-panel">
        <form className="config-form" onSubmit={handleSaveProfile}>
          <h3>Información personal</h3>

          <div className="config-photo-preview">
            {photoPreview ? (
              <img src={photoPreview} alt="Foto de perfil" />
            ) : (
              <span className="material-icons-outlined">person</span>
            )}
          </div>

          <label>
            Foto de perfil
            <input type="file" accept="image/*" onChange={handleProfileImage} />
          </label>

          <label>
            Nombre
            <input
              name="nombre"
              value={profileForm.nombre}
              onChange={handleProfileChange}
              required
            />
          </label>

          <label>
            Correo electrónico
            <input
              type="email"
              name="email"
              value={profileForm.email}
              onChange={handleProfileChange}
              required
            />
          </label>

          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>

        <form className="config-form" onSubmit={handleSavePassword}>
          <h3>Seguridad</h3>

          <label>
            Contraseña actual
            <input
              type="password"
              name="password_actual"
              value={passwordForm.password_actual}
              onChange={handlePasswordChange}
              required
            />
          </label>

          <label>
            Nueva contraseña
            <input
              type="password"
              name="password_nueva"
              value={passwordForm.password_nueva}
              onChange={handlePasswordChange}
              required
            />
          </label>

          <label>
            Confirmar nueva contraseña
            <input
              type="password"
              name="confirmar_password"
              value={passwordForm.confirmar_password}
              onChange={handlePasswordChange}
              required
            />
          </label>

          <button className="primary-button" type="submit" disabled={saving}>
            Cambiar contraseña
          </button>
        </form>

        <button className="secondary-button" type="button" onClick={() => onNavigate('/cuenta')}>
          Volver a mi perfil
        </button>

        <button className="logout-profile-button" type="button" onClick={onLogout}>
          <span className="material-icons-outlined">logout</span>
          Cerrar sesión
        </button>
      </div>
    </section>
  )
}

export default ConfigScreen