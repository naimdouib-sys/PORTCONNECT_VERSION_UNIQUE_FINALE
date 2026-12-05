import axiosInstance from '../../api/axiosInstance'

/** API-issued one-use tickets keep JWTs out of WebSocket query strings. */
export const connectTrackingSocket = (onMessage, onStatusChange = () => {}) => {
  let socket = null
  let reconnectTimer = null
  let closed = false

  const open = async () => {
    if (closed) return
    try {
      const { data } = await axiosInstance.post('/api/fleet/boats/tracking-ticket/')
      if (closed) return
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      socket = new WebSocket(`${protocol}//${window.location.host}/ws/tracking/?ticket=${encodeURIComponent(data.ticket)}`)
      socket.onopen = () => onStatusChange(true)
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          if (typeof onMessage === 'function') onMessage(message)
        } catch { /* Invalid events are ignored. */ }
      }
      socket.onerror = () => onStatusChange(false)
      socket.onclose = () => {
        onStatusChange(false)
        if (!closed) reconnectTimer = setTimeout(open, 5000)
      }
    } catch {
      onStatusChange(false)
      if (!closed) reconnectTimer = setTimeout(open, 5000)
    }
  }

  open()
  return {
    close() {
      closed = true
      clearTimeout(reconnectTimer)
      if (socket) socket.close()
      onStatusChange(false)
    },
  }
}

export const disconnectTrackingSocket = (connection) => connection?.close()
