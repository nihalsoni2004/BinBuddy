import apiClient from './apiClient';

const BASE = '/api/admin/categories';

export const categoryApi = {
  getAll:     ()          => apiClient.get(BASE),
  getById:    (id)        => apiClient.get(`${BASE}/${id}`),
  create:     (data)      => apiClient.post(BASE, data),
  update:     (id, data)  => apiClient.put(`${BASE}/${id}`, data),
  softDelete: (id)        => apiClient.delete(`${BASE}/${id}`),
};
