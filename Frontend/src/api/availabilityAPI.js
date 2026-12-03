import axiosInstance from './axiosInstance';

export const setAvailability = (data) => axiosInstance.post('/availability', data);
export const getAvailability = (freelancerId) => axiosInstance.get(`/availability/${freelancerId}`);
export const bookSlot = (availabilityId, slotId) =>
  axiosInstance.put(`/availability/${availabilityId}/book/${slotId}`);