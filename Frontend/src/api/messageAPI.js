import axiosInstance from './axiosInstance';

export const sendMessage = (data) => axiosInstance.post('/messages', data);
export const getChatHistory = (userId) => axiosInstance.get(`/messages/${userId}`);
export const markAsRead = (userId) => axiosInstance.put(`/messages/${userId}/read`);