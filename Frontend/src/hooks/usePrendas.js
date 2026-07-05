import { useEffect, useState } from 'react'
import { initialFilters, initialForm } from '../constants/forms'
import {
  createPrenda,
  deletePrenda,
  getPrendas,
  updatePrenda,
  uploadPrendaImage,
} from '../services/api'
import { toEditableForm } from '../utils/prendas'
import { normalizeText } from '../utils/text'

function usePrendas({ accessToken, currentPath, currentUser, navigate, onError }) {
  const [prendas, setPrendas] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingDetailImage, setUploadingDetailImage] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [filters, setFilters] = useState(initialFilters)
  const [detailMode, setDetailMode] = useState('view')
  const [detailForm, setDetailForm] = useState(initialForm)

  const categorias = [...new Set(prendas.map((prenda) => prenda.categoria))].sort()
  const tallas = [...new Set(prendas.map((prenda) => prenda.talla))].sort()
  const ubicaciones = [...new Set(prendas.map((prenda) => prenda.ubicacion))].sort()
  const estados = [...new Set(prendas.map((prenda) => prenda.estado))].sort()

  const selectedPrendaId = currentPath.startsWith('/prenda/')
    ? Number(currentPath.replace('/prenda/', ''))
    : null

  const selectedPrenda =
    selectedPrendaId && Number.isFinite(selectedPrendaId)
      ? prendas.find((prenda) => prenda.id === selectedPrendaId) || null
      : null

  const filteredPrendas = prendas.filter((prenda) => {
    const query = normalizeText(filters.query)

    const searchableText = normalizeText(
      [
        prenda.titulo,
        prenda.descripcion,
        prenda.categoria,
        prenda.talla,
        prenda.ubicacion,
        prenda.estado,
        prenda.usuario_nombre,
      ].join(' '),
    )

    if (query && !searchableText.includes(query)) {
      return false
    }

    if (filters.categoria && prenda.categoria !== filters.categoria) {
      return false
    }

    if (filters.talla && prenda.talla !== filters.talla) {
      return false
    }

    if (filters.ubicacion && prenda.ubicacion !== filters.ubicacion) {
      return false
    }

    if (filters.estado && prenda.estado !== filters.estado) {
      return false
    }

    if (filters.precioRango) {
      const precio = Number(prenda.precio)

      if (filters.precioRango === '0-20' && (precio < 0 || precio > 20)) {
        return false
      }

      if (filters.precioRango === '20-40' && (precio < 20 || precio > 40)) {
        return false
      }

      if (filters.precioRango === '40-60' && (precio < 40 || precio > 60)) {
        return false
      }

      if (filters.precioRango === '60+' && precio < 60) {
        return false
      }
    }

    return true
  })

  const hasActiveFilters = Object.values(filters).some(Boolean)

  useEffect(() => {
    let activo = true

    getPrendas()
      .then((data) => {
        if (activo) {
          setPrendas(data)
        }
      })
      .catch((err) => {
        if (activo) {
          onError(err.message)
        }
      })
      .finally(() => {
        if (activo) {
          setLoading(false)
        }
      })

    return () => {
      activo = false
    }
  }, [onError])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleFilterChange = (event) => {
    const { name, value } = event.target
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }))
  }

  const clearFilters = () => {
    setFilters(initialFilters)
  }

  const handleDetailChange = (event) => {
    const { name, value, type, checked } = event.target
    setDetailForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const uploadImageFile = async (file, onSuccess, setUploading) => {
    if (!file) return

    if (!currentUser) {
      onError('Debes iniciar sesión para subir una imagen')
      navigate('/cuenta')
      return
    }

    setUploading(true)
    onError('')

    try {
      const data = await uploadPrendaImage(file, accessToken)
      onSuccess(data.imagen_url)
    } catch (err) {
      onError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0]
    uploadImageFile(
      file,
      (imagenUrl) =>
        setForm((currentForm) => ({
          ...currentForm,
          imagen_url: imagenUrl,
        })),
      setUploadingImage,
    )
    event.target.value = ''
  }

  const handleDetailImageUpload = (event) => {
    const file = event.target.files?.[0]
    uploadImageFile(
      file,
      (imagenUrl) =>
        setDetailForm((currentForm) => ({
          ...currentForm,
          imagen_url: imagenUrl,
        })),
      setUploadingDetailImage,
    )
    event.target.value = ''
  }

  const handleSelectPrenda = (prenda) => {
    setDetailForm(toEditableForm(prenda))
    setDetailMode('view')
    navigate(`/prenda/${prenda.id}`)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!currentUser) {
      onError('Debes iniciar sesión para publicar una prenda')
      navigate('/cuenta')
      return
    }

    setSubmitting(true)
    onError('')

    const payload = {
      ...form,
      precio: Number(form.precio),
      imagen_url: form.imagen_url.trim() || null,
    }

    try {
      const nuevaPrenda = await createPrenda(payload, accessToken)
      setPrendas((currentPrendas) => [nuevaPrenda, ...currentPrendas])
      setDetailForm(toEditableForm(nuevaPrenda))
      setDetailMode('view')
      setForm(initialForm)
      navigate(`/prenda/${nuevaPrenda.id}`)
    } catch (err) {
      onError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (prendaId) => {
    if (!currentUser) {
      onError('Debes iniciar sesión para retirar una prenda')
      navigate('/cuenta')
      return
    }

    const confirmarRetiro = window.confirm(
      'Esta publicación se retirará del catálogo. ¿Deseas continuar?',
    )

    if (!confirmarRetiro) return

    onError('')

    try {
      await deletePrenda(prendaId, accessToken)
      setPrendas((currentPrendas) =>
        currentPrendas.filter((prenda) => prenda.id !== prendaId),
      )

      if (selectedPrendaId === prendaId) {
        setDetailMode('view')
        setDetailForm(initialForm)
        navigate('/catalogo')
      }
    } catch (err) {
      onError(err.message)
    }
  }

  const handleUpdate = async (event) => {
    event.preventDefault()

    if (!selectedPrenda) return

    if (!currentUser) {
      onError('Debes iniciar sesión para editar una prenda')
      navigate('/cuenta')
      return
    }

    setUpdating(true)
    onError('')

    const payload = {
      ...detailForm,
      precio: Number(detailForm.precio),
      imagen_url: detailForm.imagen_url.trim() || null,
    }

    try {
      const prendaActualizada = await updatePrenda(selectedPrenda.id, payload, accessToken)
      setPrendas((currentPrendas) =>
        currentPrendas.map((prenda) =>
          prenda.id === prendaActualizada.id ? prendaActualizada : prenda,
        ),
      )
      setDetailForm(toEditableForm(prendaActualizada))
      setDetailMode('view')
    } catch (err) {
      onError(err.message)
    } finally {
      setUpdating(false)
    }
  }

  const prepareDetailEdit = () => {
    if (selectedPrenda) {
      setDetailForm(toEditableForm(selectedPrenda))
    }
  }

  const resetDetail = () => {
    setDetailMode('view')
    setDetailForm(initialForm)
  }

  return {
    clearFilters,
    detailForm,
    detailMode,
    filterOptions: { categorias, tallas, ubicaciones, estados },
    filteredPrendas,
    filters,
    form,
    handleChange,
    handleDelete,
    handleDetailChange,
    handleDetailImageUpload,
    handleFilterChange,
    handleImageUpload,
    handleSelectPrenda,
    handleSubmit,
    handleUpdate,
    hasActiveFilters,
    loading,
    prepareDetailEdit,
    prendas,
    resetDetail,
    selectedPrenda,
    selectedPrendaId,
    setDetailMode,
    submitting,
    uploadingDetailImage,
    uploadingImage,
    updating,
  }
}

export default usePrendas