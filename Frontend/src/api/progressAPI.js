import axiosInstance from './axiosInstance';

export const getProgress = (gigId) => axiosInstance.get(`/progress/${gigId}`);
export const updateProgress = (gigId, data) => axiosInstance.post(`/progress/${gigId}`, data);
export const addProgressLog = (gigId, data) => axiosInstance.post(`/progress/${gigId}/log`, data);