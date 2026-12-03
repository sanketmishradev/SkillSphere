import axiosInstance from './axiosInstance';

export const submitReview = (data) => axiosInstance.post('/reviews', data);
export const getReviewsForUser = (userId) => axiosInstance.get(`/reviews/user/${userId}`);