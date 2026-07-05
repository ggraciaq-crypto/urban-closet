import { useEffect, useState } from 'react'
import { createMensaje, getMensajes } from '../services/api'

const formatHour = (dateText) =>
  new Date(dateText).toLocaleTimeString('es-EC', {
    hour: '2-digit',
    minute: '2-digit',
  })

const formatDay = (dateText) => {
  const date = new Date(dateText)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Hoy'
  if (date.toDateString() === yesterday.toDateString()) return 'Ayer'

  return date.toLocaleDateString('es-EC', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function MessagesScreen({
  sentRequests,
  receivedRequests,
  accessToken,
  currentUser,
}) {
  const acceptedRequests = [...receivedRequests, ...sentRequests].filter(
    (request) => request.estado === 'Aceptada',
  )

  const savedChatId = Number(localStorage.getItem('chatSolicitudId'))

  const [activeRequestId, setActiveRequestId] = useState(
    acceptedRequests.some((request) => request.id === savedChatId)
      ? savedChatId
      : acceptedRequests[0]?.id || null,
  )

  const [messages, setMessages] = useState([])
  const [messageText, setMessageText] = useState('')
  const [loadingMessages, setLoadingMessages] = useState(false)

  const activeRequest = acceptedRequests.find(
    (request) => request.id === activeRequestId,
  )

  useEffect(() => {
    if (!activeRequestId || !accessToken) return

    localStorage.setItem('chatSolicitudId', String(activeRequestId))
    setLoadingMessages(true)

    getMensajes(activeRequestId, accessToken)
      .then(setMessages)
      .catch((err) => alert(err.message))
      .finally(() => setLoadingMessages(false))
  }, [activeRequestId, accessToken])

  const handleSendMessage = async (event) => {
    event.preventDefault()

    if (!messageText.trim() || !activeRequestId) return

    try {
      const newMessage = await createMensaje(
        activeRequestId,
        messageText.trim(),
        accessToken,
      )

      setMessages((currentMessages) => [...currentMessages, newMessage])
      setMessageText('')
    } catch (err) {
      alert(err.message)
    }
  }

  let lastDay = ''

  return (
    <section className="messages-page">
      <div className="messages-header">
        <h2>Mis mensajes</h2>
        <p>Coordina compras e intercambios de solicitudes aceptadas.</p>
      </div>

      {acceptedRequests.length === 0 ? (
        <div className="empty-state">
          Todavía no tienes conversaciones. Primero debe existir una solicitud aceptada.
        </div>
      ) : (
        <div className="messages-layout">
          <aside className="conversation-list">
            {acceptedRequests.map((request) => (
              <button
                key={request.id}
                type="button"
                className={activeRequestId === request.id ? 'conversation-active' : ''}
                onClick={() => setActiveRequestId(request.id)}
              >
                <span className="material-icons-outlined">chat</span>

                <div>
                  <strong>{request.prenda_titulo}</strong>
                  <small>
                    {request.propietario_id === currentUser?.id
                      ? request.interesado_nombre
                      : request.propietario_nombre}
                  </small>
                </div>
              </button>
            ))}
          </aside>

          <div className="messages-chat">
            <div className="messages-chat-header">
              <h3>{activeRequest?.prenda_titulo}</h3>
              <p>
                Conversación con{' '}
                {activeRequest?.propietario_id === currentUser?.id
                  ? activeRequest?.interesado_nombre
                  : activeRequest?.propietario_nombre}
              </p>
            </div>

            <div className="messages-chat-body">
              {loadingMessages ? (
                <p className="muted-text">Cargando mensajes...</p>
              ) : messages.length === 0 ? (
                <p className="muted-text">Aún no hay mensajes. Escribe el primero.</p>
              ) : (
                messages.map((message) => {
                  const currentDay = formatDay(message.creado_en)
                  const showDay = currentDay !== lastDay
                  lastDay = currentDay

                  return (
                    <div key={message.id}>
                      {showDay && (
                        <div className="message-day-divider">
                          {currentDay}
                        </div>
                      )}

                      <div
  className={`message-bubble ${
    message.usuario_id === currentUser?.id ? 'message-own' : ''
  }`}
>
  {message.usuario_id !== currentUser?.id && (
    <strong className="message-author">
      {message.usuario_nombre}
    </strong>
  )}

  <p>{message.mensaje}</p>

  <small className="message-hour">
    {formatHour(message.creado_en)}

    {message.usuario_id === currentUser?.id &&
      (message.leido ? ' ✓✓' : ' ✓')}
  </small>
</div>
                    </div>
                  )
                })
              )}
            </div>

            <form className="messages-chat-form" onSubmit={handleSendMessage}>
              <input
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder="Escribe un mensaje..."
              />

              <button className="primary-button" type="submit">
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default MessagesScreen