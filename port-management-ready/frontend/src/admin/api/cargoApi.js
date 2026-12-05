import axiosInstance from '../../api/axiosInstance';

export const getProducts = async () => {
  const { data } = await axiosInstance.get('/api/cargo/products/');
  return data;
};

export const createProduct = async (productData) => {
  const { data } = await axiosInstance.post('/api/cargo/products/', productData);
  return data;
};

export const updateProduct = async (id, productData) => {
  const { data } = await axiosInstance.patch(`/api/cargo/products/${id}/`, productData);
  return data;
};

export const deleteProduct = async (id) => {
  await axiosInstance.delete(`/api/cargo/products/${id}/`);
};

export const getCargos = async () => {
  const { data } = await axiosInstance.get('/api/cargo/cargos/');
  return data;
};

export const createCargo = async (cargoData) => {
  const payload = Object.fromEntries(Object.entries(cargoData).filter(([, v]) => v !== '' && v !== null && v !== undefined));
  const { data } = await axiosInstance.post('/api/cargo/cargos/', payload);
  return data;
};

export const updateCargo = async (id, cargoData) => {
  const payload = Object.fromEntries(Object.entries(cargoData).filter(([, v]) => v !== '' && v !== null && v !== undefined));
  const { data } = await axiosInstance.patch(`/api/cargo/cargos/${id}/`, payload);
  return data;
};

export const deleteCargo = async (id) => {
  await axiosInstance.delete(`/api/cargo/cargos/${id}/`);
};

export const getContainers = async () => {
  const { data } = await axiosInstance.get('/api/cargo/containers/');
  return data;
};

export const createContainer = async (containerData) => {
  const { data } = await axiosInstance.post('/api/cargo/containers/', containerData);
  return data;
};

export const updateContainer = async (id, containerData) => {
  const { data } = await axiosInstance.patch(`/api/cargo/containers/${id}/`, containerData);
  return data;
};

export const deleteContainer = async (id) => {
  await axiosInstance.delete(`/api/cargo/containers/${id}/`);
};
