import axiosInstance from '../../api/axiosInstance';

export const getClients = async () => {
  const { data } = await axiosInstance.get('/api/clients/clients/');
  return data;
};

export const createClient = async (clientData) => {
  const { data } = await axiosInstance.post('/api/clients/clients/', clientData);
  return data;
};

export const updateClient = async (id, clientData) => {
  const { data } = await axiosInstance.put(`/api/clients/clients/${id}/`, clientData);
  return data;
};

export const deleteClient = async (id) => {
  const { data } = await axiosInstance.delete(`/api/clients/clients/${id}/`);
  return data;
};
