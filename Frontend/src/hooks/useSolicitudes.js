import { useEffect, useState } from 'react'
import { initialInterestForm } from '../constants/forms'
import {
  createSolicitud,
  getSolicitudesEnviadas,
  getSolicitudesRecibidas,
  updateSolicitud,
} from '../services/api'

function useSolicitudes({
  accessToken,
  currentUser,
  navigate,
  onError,
  selectedPrenda,
}) {
  const [interestForm, setInterestForm] = useState(initialInterestForm)
  const [interestSubmitting, setInterestSubmitting] = useState(false)
  const [sentRequests, setSentRequests] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])

  useEffect(() => {
    if (!currentUser || !accessToken) {
      return
    }

    Promise.all([
      getSolicitudesEnviadas(accessToken),
      getSolicitudesRecibidas(accessToken),
    ])
      .then(([sentData, receivedData]) => {
        setSentRequests(sentData)
        setReceivedRequests(receivedData)
      })
      .catch((err) => onError(err.message))
  }, [accessToken, currentUser, onError])

  const handleInterestChange = (event) => {
    const { name, value } = event.target
    setInterestForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const prepareInterestForPrenda = (prenda) => {
    setInterestForm({
      ...initialInterestForm,
      tipo: prenda.acepta_intercambio ? 'intercambio' : 'compra',
    })
  }

  const handleSendInterest = async (event) => {
    event.preventDefault()

    if (!currentUser) {
      onError('Debes iniciar sesion para enviar una solicitud')
      navigate('/cuenta')
      return
    }

    if (!selectedPrenda || currentUser.id === selectedPrenda.usuario_id) {
      return
    }

    setInterestSubmitting(true)
    onError('')

    try {
      const nuevaSolicitud = await createSolicitud(
        {
          prenda_id: selectedPrenda.id,
          tipo: interestForm.tipo,
          mensaje: interestForm.mensaje.trim() || null,
        },
        accessToken,
      )
      setSentRequests((currentRequests) => [nuevaSolicitud, ...currentRequests])
      setInterestForm({
        ...initialInterestForm,
        tipo: selectedPrenda.acepta_intercambio ? 'intercambio' : 'compra',
      })
    } catch (err) {
      onError(err.message)
    } finally {
      setInterestSubmitting(false)
    }
  }

  const handleRequestStatus = async (solicitudId, estado) => {
    if (!currentUser) {
      navigate('/cuenta')
      return
    }

    onError('')

    try {
      const solicitudActualizada = await updateSolicitud(
        solicitudId,
        estado,
        accessToken,
      )
      setReceivedRequests((currentRequests) =>
        currentRequests.map((request) =>
          request.id === solicitudActualizada.id ? solicitudActualizada : request,
        ),
      )
    } catch (err) {
      onError(err.message)
    }
  }

  const resetSolicitudes = () => {
    setInterestForm(initialInterestForm)
    setSentRequests([])
    setReceivedRequests([])
  }

  return {
    handleInterestChange,
    handleRequestStatus,
    handleSendInterest,
    interestForm,
    interestSubmitting,
    prepareInterestForPrenda,
    receivedRequests,
    resetSolicitudes,
    sentRequests,
  }
}

export default useSolicitudes
