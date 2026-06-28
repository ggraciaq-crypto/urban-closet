const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const isFormData = (body) => body instanceof FormData

export const resolveApiAssetUrl = (url) => {
  if (!url || !url.startsWith('/')) {
    return url
  }

  return `${API_URL}${url}`
}

const buildHeaders = ({ token, body }) => {
  const headers = {}

  if (body && !isFormData(body)) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

const request = async (
  path,
  { method = 'GET', token, body, errorMessage = 'No pudimos completar la accion' } = {},
) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: buildHeaders({ token, body }),
    body: body ? (isFormData(body) ? body : JSON.stringify(body)) : undefined,
  })

  if (!response.ok) {
    const data = await response.json().catch(() => null)
    const detail = Array.isArray(data?.detail)
      ? data.detail.map((item) => item.msg).join('. ')
      : data?.detail

    throw new Error(detail || errorMessage)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export const getPrendas = () =>
  request('/prendas', {
    errorMessage: 'No se pudo cargar el catalogo',
  })

export const loginUser = (credentials) =>
  request('/auth/login', {
    method: 'POST',
    body: credentials,
    errorMessage: 'No pudimos iniciar sesion',
  })

export const registerUser = (user) =>
  request('/auth/register', {
    method: 'POST',
    body: user,
    errorMessage: 'No pudimos crear la cuenta',
  })

export const createPrenda = (prenda, token) =>
  request('/prendas', {
    method: 'POST',
    token,
    body: prenda,
    errorMessage: 'Revisa los datos de la prenda',
  })

export const updatePrenda = (prendaId, prenda, token) =>
  request(`/prendas/${prendaId}`, {
    method: 'PATCH',
    token,
    body: prenda,
    errorMessage: 'No se pudo actualizar la prenda',
  })

export const uploadPrendaImage = (file, token) => {
  const formData = new FormData()
  formData.append('imagen', file)

  return request('/prendas/imagenes', {
    method: 'POST',
    token,
    body: formData,
    errorMessage: 'No pudimos subir la imagen',
  })
}

export const deletePrenda = (prendaId, token) =>
  request(`/prendas/${prendaId}`, {
    method: 'DELETE',
    token,
    errorMessage: 'No se pudo eliminar la prenda',
  })

export const getFavoritos = (token) =>
  request('/favoritos', {
    token,
    errorMessage: 'No pudimos cargar tus favoritos',
  })

export const addFavorito = (prendaId, token) =>
  request(`/favoritos/${prendaId}`, {
    method: 'POST',
    token,
    errorMessage: 'No pudimos actualizar favoritos',
  })

export const removeFavorito = (prendaId, token) =>
  request(`/favoritos/${prendaId}`, {
    method: 'DELETE',
    token,
    errorMessage: 'No pudimos actualizar favoritos',
  })

export const getSolicitudesEnviadas = (token) =>
  request('/solicitudes/enviadas', {
    token,
    errorMessage: 'No pudimos cargar tus solicitudes',
  })

export const getSolicitudesRecibidas = (token) =>
  request('/solicitudes/recibidas', {
    token,
    errorMessage: 'No pudimos cargar tus solicitudes',
  })

export const createSolicitud = (solicitud, token) =>
  request('/solicitudes', {
    method: 'POST',
    token,
    body: solicitud,
    errorMessage: 'No pudimos enviar la solicitud',
  })

export const updateSolicitud = (solicitudId, estado, token) =>
  request(`/solicitudes/${solicitudId}`, {
    method: 'PATCH',
    token,
    body: { estado },
    errorMessage: 'No pudimos actualizar la solicitud',
  })
