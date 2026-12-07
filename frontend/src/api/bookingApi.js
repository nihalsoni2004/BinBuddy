import apiClient from './apiClient';

const BASE = '/api/admin/bookings';

export const bookingApi = {
  getAll: ()                    => apiClient.get(BASE),
  assign: (bookingId, vendorId) => apiClient.put(`${BASE}/${bookingId}/assign/${vendorId}`),
};
