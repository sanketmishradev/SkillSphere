import axiosInstance from './axiosInstance';

export const submitProposal = (gigId, data) => axiosInstance.post(`/proposals/${gigId}`, data);
export const getProposalsForGig = (gigId) => axiosInstance.get(`/proposals/gig/${gigId}`);
export const getMyProposals = () => axiosInstance.get('/proposals/me');
export const acceptProposal = (id) => axiosInstance.put(`/proposals/${id}/accept`);
export const rejectProposal = (id) => axiosInstance.put(`/proposals/${id}/reject`);
export const negotiateProposal = (id, data) => axiosInstance.put(`/proposals/${id}/negotiate`, data);
export const acceptNegotiation = (id) => axiosInstance.put(`/proposals/${id}/accept-negotiation`);
export const declineNegotiation = (id) => axiosInstance.put(`/proposals/${id}/decline-negotiation`);