import axiosInstance from './axiosInstance';

export const createOrder = (data) => axiosInstance.post('/payments/create-order', data);
export const verifyPayment = (data) => axiosInstance.post('/payments/verify', data);
export const getTransactionHistory = () => axiosInstance.get('/payments/history');