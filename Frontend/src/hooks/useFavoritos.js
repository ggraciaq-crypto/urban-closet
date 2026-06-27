import { useEffect, useState } from 'react'
import { addFavorito, getFavoritos, removeFavorito } from '../services/api'

function useFavoritos({ accessToken, currentUser, navigate, onError }) {
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    if (!currentUser || !accessToken) {
      return
    }

    getFavoritos(accessToken)
      .then((favoritesData) => setFavorites(favoritesData))
      .catch((err) => onError(err.message))
  }, [accessToken, currentUser, onError])

  const isFavorite = (prendaId) =>
    favorites.some((favorite) => favorite.prenda_id === prendaId)

  const handleToggleFavorite = async (prenda) => {
    if (!currentUser) {
      onError('Debes iniciar sesion para guardar favoritos')
      navigate('/cuenta')
      return
    }

    if (currentUser.id === prenda.usuario_id) {
      return
    }

    onError('')
    const alreadyFavorite = isFavorite(prenda.id)

    try {
      if (alreadyFavorite) {
        await removeFavorito(prenda.id, accessToken)
        setFavorites((currentFavorites) =>
          currentFavorites.filter((favorite) => favorite.prenda_id !== prenda.id),
        )
      } else {
        const nuevoFavorito = await addFavorito(prenda.id, accessToken)
        setFavorites((currentFavorites) => [nuevoFavorito, ...currentFavorites])
      }
    } catch (err) {
      onError(err.message)
    }
  }

  const resetFavorites = () => {
    setFavorites([])
  }

  return {
    favorites,
    handleToggleFavorite,
    isFavorite,
    resetFavorites,
  }
}

export default useFavoritos
