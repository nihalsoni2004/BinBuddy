import apiClient from './apiClient';

const BASE = '/api/admin/vendors';

export const vendorApi = {
  getAll:   ()   => apiClient.get(BASE),
  activate: (id) => apiClient.put(`${BASE}/${id}/activate`),
  suspend:  (id) => apiClient.put(`${BASE}/${id}/suspend`),
};
