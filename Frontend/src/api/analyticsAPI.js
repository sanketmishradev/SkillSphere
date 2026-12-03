import axiosInstance from './axiosInstance';

export const getFreelancerAnalytics = () => axiosInstance.get('/analytics/freelancer');