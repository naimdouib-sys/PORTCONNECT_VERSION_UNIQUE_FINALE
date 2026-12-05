import axiosInstance from './axiosInstance';

export const getCompanies = async () => {
  const { data } = await axiosInstance.get('/api/companies/companies/');
  return data;
};
