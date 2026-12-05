import axiosInstance from '../../api/axiosInstance';

export const getOwners = async () => {
  const { data } = await axiosInstance.get('/api/partners/owners/');
  return data;
};

export const createOwner = async (ownerData) => {
  const { data } = await axiosInstance.post('/api/partners/owners/', ownerData);
  return data;
};

export const updateOwner = async (id, ownerData) => {
  const { data } = await axiosInstance.put(`/api/partners/owners/${id}/`, ownerData);
  return data;
};

export const deleteOwner = async (id) => {
  const { data } = await axiosInstance.delete(`/api/partners/owners/${id}/`);
  return data;
};

export const getShippingCompanies = async () => {
  const { data } = await axiosInstance.get('/api/partners/shipping-companies/');
  return data;
};

export const createShippingCompany = async (companyData) => {
  const { data } = await axiosInstance.post('/api/partners/shipping-companies/', companyData);
  return data;
};

export const updateShippingCompany = async (id, companyData) => {
  const { data } = await axiosInstance.put(`/api/partners/shipping-companies/${id}/`, companyData);
  return data;
};

export const deleteShippingCompany = async (id) => {
  const { data } = await axiosInstance.delete(`/api/partners/shipping-companies/${id}/`);
  return data;
};
