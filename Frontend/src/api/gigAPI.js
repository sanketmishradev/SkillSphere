import axiosInstance from './axiosInstance';

export const getAllGigs = (params) => axiosInstance.get('/gigs', { params });
export const getGigById = (id) => axiosInstance.get(`/gigs/${id}`);
export const createGig = (data) => axiosInstance.post('/gigs', data);
export const applyToGig = (id) => axiosInstance.post(`/gigs/${id}/apply`);
export const getRecommendedGigs = () => axiosInstance.get('/gigs/recommended');
export const updateGig = (id, data) => axiosInstance.put(`/gigs/${id}`, data);