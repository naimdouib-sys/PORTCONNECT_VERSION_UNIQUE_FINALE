import api from '../../api/axiosInstance'

export const getNotifications = async () => {
  const res = await api.get('/api/fleet/notifications/') // Ajustez selon votre route
  return res.data
}

export const markAsRead = async (id) => {
  const res = await api.patch(`/api/fleet/notifications/${id}/mark_as_read/`)
  return res.data
}