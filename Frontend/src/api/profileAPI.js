import axiosInstance from './axiosInstance';

export const createOrUpdateProfile = (data) => axiosInstance.post('/profile', data);
export const getMyProfile = () => axiosInstance.get('/profile/me');
export const uploadFile = (formData) =>
  axiosInstance.post('/profile/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });