export const appRoutes = [
  '/catalogo',
  '/publicar',
  '/mis-publicaciones',
  '/favoritos',
  '/solicitudes',
  '/mensajes',
  '/cuenta',
  '/configuracion',
]

export const normalizePath = (path) => {
  if (!path || path === '/') {
    return '/catalogo'
  }

  return path
}

export const isKnownPath = (path) =>
  appRoutes.includes(path) || path.startsWith('/prenda/')

export const getInitialPath = () => {
  const path = normalizePath(window.location.pathname)
  return isKnownPath(path) ? path : '/catalogo'
}