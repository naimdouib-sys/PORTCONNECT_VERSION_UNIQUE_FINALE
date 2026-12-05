import api from '../../api/axiosInstance'

export const getMaintenances = async (params) => {
  const res = await api.get('/api/fleet/maintenances/', { params })
  return res.data
}

export const createMaintenance = async (data) => {
  const res = await api.post('/api/fleet/maintenances/', data)
  return res.data
}

export const updateMaintenance = async (id, data) => {
  const res = await api.put(`/api/fleet/maintenances/${id}/`, data)
  return res.data
}

export const deleteMaintenance = async (id) => {
  const res = await api.delete(`/api/fleet/maintenances/${id}/`)
  return res.data
}