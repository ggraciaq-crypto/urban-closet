import { useState } from 'react'
import { createMensaje, getMensajes } from '../services/api'

function RequestsScreen({
  sentRequests,
  receivedRequests,
  onRequestStatus,
  accessToken,
  currentUser,
  onNavigate,
}) {
  const [activeTab, setActiveTab] = useState('received')
  const [activeChatId, setActiveChatId] = useState(null)
  const [messages, setMessages] = useState([])
  const [messageText, setMessageText] = useState('')
  const [loadingChat, setLoadingChat] = useState(false)

  const activeRequests = activeTab === 'received' ? receivedRequests : sentRequests
  const activeRequest = activeRequests.find((request) => request.id === activeChatId)

  const renderStatus = (estado) => (
    <span className={`request-status ${estado.toLowerCase()}`}>
      {estado}
    </span>
  )

  const openChat = async (solicitudId) => {
    setActiveChatId(solicitudId)
    setLoadingChat(true)

    try {
      const data = await getMensajes(solicitudId, accessToken)
      setMessages(data)
    } catch (err) {
      alert(err.message)
    } finally {
      setLoadingChat(false)
    }
  }

  const sendMessage = async (event) => {
    event.preventDefault()

    if (!messageText.trim() || activeChatId === null) return

    try {
      const nuevoMensaje = await createMensaje(
        activeChatId,
        messageText.trim(),
        accessToken,
      )

      setMessages((currentMessages) => [...currentMessages, nuevoMensaje])
      setMessageText('')
    } catch (err) {
      alert(err.message)
    }
  }

  const closeChat = () => {
    setActiveChatId(null)
    setMessages([])
    setMessageText('')
  }

  const renderRequestCard = (request) => (
    <article className="request-list-card" key={request.id}>
      <div className="request-thumb">
        <span className="material-icons-outlined">checkroom</span>
      </div>

      <div className="request-body">
        <div className="request-title-row">
          <h3>{request.prenda_titulo}</h3>
          {renderStatus(request.estado)}
        </div>

        {activeTab === 'received' ? (
          <p><strong>De:</strong> {request.interesado_nombre}</p>
        ) : (
          <p><strong>Para:</strong> {request.propietario_nombre}</p>
        )}

        <p><strong>Tipo:</strong> {request.tipo}</p>

        {request.mensaje && (
          <p className="request-text">
            <strong>Mensaje:</strong> "{request.mensaje}"
          </p>
        )}

        {activeTab === 'received' && request.estado === 'Pendiente' && (
          <div className="request-card-actions">
            <button
              type="button"
              onClick={() => onRequestStatus(request.id, 'Aceptada')}
            >
              Aceptar
            </button>

            <button
              className="reject-button"
              type="button"
              onClick={() => onRequestStatus(request.id, 'Rechazada')}
            >
              Rechazar
            </button>
          </div>
        )}

        {request.estado === 'Aceptada' && (
  <button
    className="chat-open-button"
    type="button"
    onClick={() => {
      localStorage.setItem('chatSolicitudId', request.id)
      onNavigate('/mensajes')
    }}
  >
    <span className="material-icons-outlined">chat</span>
    Abrir chat
  </button>
)}
      </div>
    </article>
  )

  return (
    <section className="requests-clean-page">
      <div className="requests-clean-header">
        <h2>Solicitudes</h2>
        <p>Gestiona tus solicitudes de compra e intercambio.</p>
      </div>

      <div className="requests-tabs">
        <button
          className={`request-tab ${activeTab === 'received' ? 'active' : ''}`}
          type="button"
          onClick={() => {
            setActiveTab('received')
            closeChat()
          }}
        >
          Recibidas
          <span>{receivedRequests.length}</span>
        </button>

        <button
          className={`request-tab ${activeTab === 'sent' ? 'active' : ''}`}
          type="button"
          onClick={() => {
            setActiveTab('sent')
            closeChat()
          }}
        >
          Enviadas
          <span>{sentRequests.length}</span>
        </button>
      </div>

      {activeChatId !== null && (
        <div className="chat-panel">
          <div className="chat-header">
            <div>
              <h3>Chat de coordinación</h3>
              <p>{activeRequest?.prenda_titulo}</p>
            </div>

            <button type="button" onClick={closeChat}>
              <span className="material-icons-outlined">close</span>
            </button>
          </div>

          <div className="chat-messages">
            {loadingChat ? (
              <p className="muted-text">Cargando chat...</p>
            ) : messages.length === 0 ? (
              <p className="muted-text">Todavía no hay mensajes. Escribe el primero.</p>
            ) : (
              messages.map((message) => (
                <div
                  className={`chat-message ${
                    message.usuario_id === currentUser?.id ? 'own-message' : ''
                  }`}
                  key={message.id}
                >
                  <strong>{message.usuario_nombre}</strong>
                  <p>{message.mensaje}</p>
                </div>
              ))
            )}
          </div>

          <form className="chat-form" onSubmit={sendMessage}>
            <input
              value={messageText}
              onChange={(event) => setMessageText(event.target.value)}
              placeholder="Escribe un mensaje para coordinar..."
            />

            <button className="primary-button" type="submit">
              Enviar
            </button>
          </form>
        </div>
      )}

      <div className="requests-clean-grid single-column">
        {activeRequests.length === 0 ? (
          <div className="empty-request">
            {activeTab === 'received'
              ? 'Todavía no recibes solicitudes.'
              : 'Todavía no envías solicitudes.'}
          </div>
        ) : (
          activeRequests.map(renderRequestCard)
        )}
      </div>
    </section>
  )
}

export default RequestsScreen