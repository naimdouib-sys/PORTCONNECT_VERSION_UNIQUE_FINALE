import axiosInstance from '../../api/axiosInstance';

export const getBoats = async () => {
  const { data } = await axiosInstance.get('/api/fleet/boats/');
  return data;
};

export const getBoat = async (id) => {
  const { data } = await axiosInstance.get(`/api/fleet/boats/${id}/`);
  return data;
};

export const createBoat = async (boatData) => {
  const { data } = await axiosInstance.post('/api/fleet/boats/', boatData);
  return data;
};

export const updateBoat = async (id, boatData) => {
  const { data } = await axiosInstance.put(`/api/fleet/boats/${id}/`, boatData);
  return data;
};

export const deleteBoat = async (id) => {
  const { data } = await axiosInstance.delete(`/api/fleet/boats/${id}/`);
  return data;
};

export const getBoatPositions = async (id) => {
  const { data } = await axiosInstance.get(`/api/fleet/boats/${id}/positions/`);
  return data;
};

export const addBoatPosition = async (id, positionData) => {
  const { data } = await axiosInstance.post(`/api/fleet/boats/${id}/add_position/`, positionData);
  return data;
};
