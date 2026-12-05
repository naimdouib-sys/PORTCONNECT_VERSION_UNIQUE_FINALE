import axiosInstance from './axiosInstance';

export const loginApi = async (credentials) => {
  const { data } = await axiosInstance.post('/api/auth/login/', credentials);
  return data;
};

export const registerApi = async (userData) => {
  const { data } = await axiosInstance.post('/api/auth/register/', userData);
  return data;
};

export const requestPasswordResetApi = async (emailData) => {
  const { data } = await axiosInstance.post('/api/auth/password-reset/', emailData);
  return data;
};

export const confirmPasswordResetApi = async (resetData) => {
  const { data } = await axiosInstance.post('/api/auth/password-reset-confirm/', resetData);
  return data;
};

export const fetchUserProfileApi = async () => {
  const { data } = await axiosInstance.get('/api/accounts/users/me/');
  return data;
};
