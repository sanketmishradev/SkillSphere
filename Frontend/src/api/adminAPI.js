import axiosInstance from './axiosInstance';

export const getAllUsers = () => axiosInstance.get('/admin/users');
export const toggleSuspendUser = (id) => axiosInstance.put(`/admin/users/${id}/suspend`);
export const verifyFreelancer = (id) => axiosInstance.put(`/admin/users/${id}/verify`);
export const getAllGigsAdmin = () => axiosInstance.get('/admin/gigs');
export const toggleApproveGig = (id) => axiosInstance.put(`/admin/gigs/${id}/approve`);
export const getAnalytics = () => axiosInstance.get('/admin/analytics');