import axiosInstance from './axiosInstance';

export const getMyNotifications = () => axiosInstance.get('/notifications');
export const markNotificationRead = (id) => axiosInstance.put(`/notifications/${id}/read`);
export const markAllRead = () => axiosInstance.put('/notifications/read-all');