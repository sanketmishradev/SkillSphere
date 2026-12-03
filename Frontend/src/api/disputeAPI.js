import axiosInstance from './axiosInstance';

export const createDispute = (data) => axiosInstance.post('/disputes', data);
export const getAllDisputes = () => axiosInstance.get('/disputes');
export const resolveDispute = (id, data) => axiosInstance.put(`/disputes/${id}/resolve`, data);